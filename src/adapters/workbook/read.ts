import { XMLParser, XMLValidator } from "fast-xml-parser";
import path from "node:path";
import JSZip from "jszip";
import { columnIndex, columnLetters, normalizeFormula, shiftFormula } from "../../core/grading/formula.ts";
import { readCharts, readConditionalFormats } from "./chart.ts";
import { readExternalLinks } from "./external.ts";
import { readPivots, sheetIds } from "./pivot.ts";
import { decodeXmlText, isDataMashup, readMashupSection } from "./power-query.ts";
import { readSheetParts, resolvePartName } from "./template-patch.ts";
import type { CellReading, ConditionalFormatReading, TableReading, WorkbookReading } from "@/core/grading/workbook-reading";
import { readVbaModuleHashes, type VbaModuleHashes } from "./vba.ts";

/**
 * Workbook reading for WorkbookIO (AD-4): what a saved `.xlsm`/`.xlsx` holds per
 * cell (normalized formula text with shared formulas expanded, cached value and
 * its type), its custom document properties and the VBA fingerprint (per
 * module, the SHA-256 of its normalized source; see `vba.ts`). Only the cells' own XML is trusted: `<dimension>` and
 * row `spans` can be stale (S1) and are ignored.
 *
 * The package is checked first: `[Content_Types].xml` and the main part named
 * by `_rels/.rels` must make it a spreadsheet (else `NotAWorkbookError`), and a
 * spreadsheet that is not a macro-enabled `.xlsm` (`.xlsx`, `.xlsb`, `.xltm`,
 * `.xlam`, …) throws `NotMacroEnabledError` before any sheet is read. Inflation
 * is bounded (`MAX_ZIP_ENTRIES`, `MAX_INFLATED_BYTES`): sizes the zip declares
 * are not trusted, each part is inflated as a stream and reading stops once the
 * budget is spent (zip bomb → `NotAWorkbookError`).
 *
 * Excel Tables are read per sheet (sheet rels → `<tableParts>` →
 * `xl/tables/tableN.xml`: name, range, header row, column names). A Table part
 * that is missing, not well-formed or malformed is left out, never a reason to
 * refuse the workbook; a spent inflate budget still is.
 *
 * PivotTables, PivotCharts and Slicers are read by `pivot.ts` (per sheet
 * through its relationships; charts and Slicer caches by part name), with
 * the same tolerance: an unreadable part is left out. Charts drawn on a sheet
 * and its conditional formatting are read by `chart.ts` (Level 9), likewise.
 *
 * `WorkbookReading` and its cell types live in `src/core/grading/workbook-reading.ts`.
 */

// The reading's types live in core (grading reads them, AD-3); re-exported for existing callers.
export type { CellReading, CellType, TableReading, WorkbookReading } from "@/core/grading/workbook-reading";

/** The bytes are not an OOXML workbook (AD-6 `NOT_EXCEL`); the message says why. */
export class NotAWorkbookError extends Error {
  constructor(reason: string) {
    super(`Not an Excel workbook: ${reason}`);
    this.name = "NotAWorkbookError";
  }
}

/**
 * A spreadsheet that is not a macro-enabled `.xlsm` (AD-6 step 2,
 * `IDENTITY_ALTERED`): `contentType` is its main part's content type.
 */
export class NotMacroEnabledError extends Error {
  readonly contentType: string;

  constructor(contentType: string) {
    super(`Not a macro-enabled workbook: main part is ${contentType}`);
    this.name = "NotMacroEnabledError";
    this.contentType = contentType;
  }
}

/** The inflate budget of one package is spent (a zip bomb): never tolerated, even in optional parts. */
class InflateBudgetError extends NotAWorkbookError {}

/** Most zip entries a submitted package may hold. */
export const MAX_ZIP_ENTRIES = 1_000;
/** Most bytes the reader inflates from one package, all parts together (32 MiB). */
export const MAX_INFLATED_BYTES = 32 * 1024 * 1024;

const CONTENT_TYPES_PART = "[Content_Types].xml";
const PACKAGE_RELS_PART = "_rels/.rels";
const OFFICE_DOCUMENT_TYPE_SUFFIX = "/relationships/officeDocument";
/** Main part of a macro-enabled workbook (`.xlsm`). */
const XLSM_MAIN_CONTENT_TYPE = "application/vnd.ms-excel.sheet.macroEnabled.main+xml";
/** Main parts of the other spreadsheet packages: `.xlsx`, `.xltx`, `.xltm`, `.xlam`, `.xlsb`. */
const OTHER_SPREADSHEET_MAIN_CONTENT_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml",
  "application/vnd.ms-excel.template.macroEnabled.main+xml",
  "application/vnd.ms-excel.addin.macroEnabled.main+xml",
  "application/vnd.ms-excel.sheet.binary.macroEnabled.main",
]);
const WORKBOOK_PART = "xl/workbook.xml";
const WORKBOOK_RELS_PART = "xl/_rels/workbook.xml.rels";
const CUSTOM_PROPERTIES_PART = "docProps/custom.xml";
const VBA_PROJECT_PART = "xl/vbaProject.bin";
const SHARED_STRINGS_TYPE_SUFFIX = "/sharedStrings";

export async function readWorkbook(bytes: Uint8Array): Promise<WorkbookReading> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch (error) {
    throw new NotAWorkbookError(`the file is not a zip archive (${(error as Error).message})`);
  }
  const entries = Object.keys(zip.files).length;
  if (entries > MAX_ZIP_ENTRIES) throw new NotAWorkbookError(`the zip has ${entries} entries (most ${MAX_ZIP_ENTRIES})`);
  const parts = new PartReader(zip, MAX_INFLATED_BYTES);

  await checkMainPart(parts);
  for (const part of [WORKBOOK_PART, WORKBOOK_RELS_PART]) {
    if (zip.file(part) === null) throw new NotAWorkbookError(`${part} is missing`);
  }

  let sheetParts: Map<string, string>;
  try {
    sheetParts = await readSheetParts(zip, (name) => parts.text(name));
  } catch (error) {
    if (error instanceof NotAWorkbookError) throw error;
    throw new NotAWorkbookError(`the sheets cannot be found (${(error as Error).message})`);
  }
  const sharedStrings = await readSharedStrings(parts);
  const sheets = new Map<string, Record<string, CellReading>>();
  const tables = new Map<string, TableReading[]>();
  const conditionalFormats = new Map<string, ConditionalFormatReading[]>();
  for (const [name, part] of sheetParts) {
    const xml = await parts.text(part);
    if (xml === null) throw new NotAWorkbookError(`sheet "${name}" points to missing part ${part}`);
    const doc = parseXml(xml, part);
    sheets.set(name, readSheet(name, doc, sharedStrings));
    tables.set(name, await readTables(parts, part, doc));
    conditionalFormats.set(name, readConditionalFormats(xml));
  }

  const ids = sheetIds(await optionalText(parts, WORKBOOK_PART));
  const sheetList = [...sheetParts].map(([name, part]) => ({ name, part, sheetId: ids.get(name) ?? null }));
  const pivots = await readPivots(
    (name) => optionalText(parts, name),
    Object.keys(zip.files),
    sheetList,
    (name) => sheets.get(name) ?? {},
  );

  return {
    sheets: Object.fromEntries(sheets),
    tables: Object.fromEntries(tables),
    properties: await readCustomProperties(parts),
    vbaModuleHashes: await readVbaFingerprint(parts),
    powerQuery: await readPowerQuery(zip, parts),
    pivots,
    externalLinks: await readExternalLinks((name) => optionalText(parts, name), WORKBOOK_PART, await optionalText(parts, WORKBOOK_PART)),
    charts: await readCharts((name) => optionalText(parts, name), sheetList),
    conditionalFormats: Object.fromEntries(conditionalFormats),
  };
}

/** An optional part's text; `null` when it is missing or unreadable. A spent budget still throws. */
async function optionalText(parts: PartReader, name: string): Promise<string | null> {
  try {
    return await parts.text(name);
  } catch (error) {
    if (error instanceof InflateBudgetError) throw error;
    return null;
  }
}

/** Most custom XML parts looked at for a DataMashup. */
const MAX_CUSTOM_XML_PARTS = 32;

/**
 * The workbook's Power Query M document (`power-query.ts`): the first
 * `customXml/itemN.xml` that is a DataMashup, read against the package's
 * inflate budget. `null` when there is none or it cannot be read; a spent
 * budget still throws.
 */
async function readPowerQuery(zip: JSZip, parts: PartReader): Promise<string | null> {
  const names = Object.keys(zip.files)
    .filter((name) => /^customXml\/item\d+\.xml$/i.test(name))
    .slice(0, MAX_CUSTOM_XML_PARTS);
  for (const name of names) {
    let bytes: Uint8Array | null;
    try {
      bytes = await parts.bytes(name);
    } catch (error) {
      if (error instanceof InflateBudgetError) throw error;
      continue;
    }
    if (bytes === null) continue;
    const xml = decodeXmlText(bytes);
    if (!isDataMashup(xml)) continue;
    const section = await readMashupSection(xml);
    if (section !== null) return section;
  }
  return null;
}

/**
 * The package's main part (`_rels/.rels` officeDocument relationship) and its
 * content type (`[Content_Types].xml` Override, else Default by extension):
 * a macro-enabled workbook at `xl/workbook.xml` passes; another spreadsheet
 * type throws `NotMacroEnabledError`; anything else `NotAWorkbookError`.
 */
async function checkMainPart(parts: PartReader): Promise<void> {
  const typesXml = await parts.text(CONTENT_TYPES_PART);
  const relsXml = await parts.text(PACKAGE_RELS_PART);
  if (typesXml === null || relsXml === null) {
    throw new NotAWorkbookError(`not an OOXML package (${typesXml === null ? CONTENT_TYPES_PART : PACKAGE_RELS_PART} is missing)`);
  }
  const rels = children(child(parseXml(relsXml, PACKAGE_RELS_PART), "Relationships"), "Relationship");
  const main = rels.find((rel) => (attr(rel, "Type") ?? "").endsWith(OFFICE_DOCUMENT_TYPE_SUFFIX));
  const target = main === undefined ? null : attr(main, "Target");
  if (target === null) throw new NotAWorkbookError(`${PACKAGE_RELS_PART} names no main part`);
  const mainPart = path.posix.normalize(target.replace(/^\/+/, ""));

  const types = child(parseXml(typesXml, CONTENT_TYPES_PART), "Types");
  const override = children(types, "Override").find(
    (node) => (attr(node, "PartName") ?? "").replace(/^\/+/, "").toLowerCase() === mainPart.toLowerCase(),
  );
  const extension = path.posix.extname(mainPart).slice(1).toLowerCase();
  const byDefault = children(types, "Default").find((node) => (attr(node, "Extension") ?? "").toLowerCase() === extension);
  const contentType = ((override ? attr(override, "ContentType") : byDefault ? attr(byDefault, "ContentType") : null) ?? "").trim();
  const mediaType = contentType.toLowerCase();

  if (mediaType === XLSM_MAIN_CONTENT_TYPE.toLowerCase()) {
    // The reader reads the workbook part where Excel writes it.
    if (mainPart !== WORKBOOK_PART) throw new NotAWorkbookError(`main part ${mainPart} is not ${WORKBOOK_PART}`);
    return;
  }
  if ([...OTHER_SPREADSHEET_MAIN_CONTENT_TYPES].some((type) => type.toLowerCase() === mediaType)) {
    throw new NotMacroEnabledError(contentType);
  }
  throw new NotAWorkbookError(`main part ${mainPart} is not a spreadsheet (${contentType || "no content type"})`);
}

/**
 * A missing or unreadable VBA project is not a reason to refuse the workbook here: it never matches a template (AD-6).
 * A spent inflate budget still is (`NotAWorkbookError`).
 */
async function readVbaFingerprint(parts: PartReader): Promise<VbaModuleHashes | null> {
  let bytes: Uint8Array | null;
  try {
    bytes = await parts.bytes(VBA_PROJECT_PART);
  } catch (error) {
    if (error instanceof NotAWorkbookError) throw error;
    return null;
  }
  return bytes === null ? null : readVbaModuleHashes(bytes);
}

// ---------------------------------------------------------------------------
// Bounded inflation

/** JSZip's chunked inflate stream (`ZipObject#internalStream`, the source of its public `nodeStream`); untyped in its .d.ts. */
interface InternalStreamSource {
  internalStream(type: "uint8array"): {
    on(event: "data", listener: (chunk: Uint8Array) => void): unknown;
    on(event: "error", listener: (error: Error) => void): unknown;
    on(event: "end", listener: () => void): unknown;
    pause(): unknown;
    resume(): unknown;
  };
}

/**
 * Reads parts of one package against one inflate budget. Each part is
 * inflated as a stream and counted chunk by chunk, so a size the zip declares
 * is never trusted; once the budget is spent the stream is paused and the read
 * fails with `NotAWorkbookError`.
 */
class PartReader {
  private readonly zip: JSZip;
  private remaining: number;

  constructor(zip: JSZip, budget: number) {
    this.zip = zip;
    this.remaining = budget;
  }

  async text(name: string): Promise<string | null> {
    const bytes = await this.bytes(name);
    return bytes === null ? null : new TextDecoder("utf-8").decode(bytes);
  }

  bytes(name: string): Promise<Uint8Array | null> {
    const file = this.zip.file(name);
    if (file === null) return Promise.resolve(null);
    return new Promise<Uint8Array>((resolve, reject) => {
      const chunks: Uint8Array[] = [];
      let total = 0;
      let settled = false;
      const stream = (file as unknown as InternalStreamSource).internalStream("uint8array");
      stream.on("data", (chunk: Uint8Array) => {
        if (settled) return;
        total += chunk.length;
        if (total > this.remaining) {
          settled = true;
          stream.pause();
          this.remaining = 0;
          reject(new InflateBudgetError(`inflating ${name} exceeds ${MAX_INFLATED_BYTES} bytes for the package`));
          return;
        }
        chunks.push(chunk);
      });
      stream.on("error", (error: Error) => {
        if (settled) return;
        settled = true;
        reject(error);
      });
      stream.on("end", () => {
        if (settled) return;
        settled = true;
        this.remaining -= total;
        const out = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) {
          out.set(chunk, offset);
          offset += chunk.length;
        }
        resolve(out);
      });
      stream.resume();
    });
  }
}

// ---------------------------------------------------------------------------
// Sheet cells

interface RawCell {
  ref: string;
  row: number;
  column: number;
  node: XmlNode;
}

interface SharedMaster {
  text: string;
  row: number;
  column: number;
}

const REF_RE = /^([A-Z]{1,3})([1-9][0-9]*)$/i;
const MAX_ROW = 1_048_576;
const MAX_COLUMN = 16_384;

function readSheet(
  sheetName: string,
  doc: XmlNode,
  sharedStrings: readonly string[],
): Record<string, CellReading> {
  // A chartsheet or dialogsheet has no <sheetData>: no cells.
  const sheetData = child(child(doc, "worksheet"), "sheetData");
  const cells: RawCell[] = [];
  let rowNumber = 0;
  for (const row of children(sheetData, "row")) {
    const r = attr(row, "r");
    rowNumber = r === null ? rowNumber + 1 : Number(r);
    if (!Number.isInteger(rowNumber) || rowNumber < 1) {
      throw new Error(`Sheet "${sheetName}": <row r="${r}"> is not a row number`);
    }
    let column = 0;
    for (const cell of children(row, "c")) {
      const ref = attr(cell, "r");
      let cellRow = rowNumber;
      if (ref === null) {
        column += 1;
      } else {
        const match = REF_RE.exec(ref);
        column = match === null ? 0 : columnIndex(match[1]);
        cellRow = match === null ? 0 : Number(match[2]);
        if (column < 1 || column > MAX_COLUMN || cellRow > MAX_ROW) {
          throw new Error(`Sheet "${sheetName}": <c r="${ref}"> is not a cell reference`);
        }
      }
      cells.push({ ref: `${columnLetters(column)}${cellRow}`, row: cellRow, column, node: cell });
    }
  }

  // Masters sit at the top-left of their range, so they come first in row
  // order; collecting them in a pass of their own does not rely on it.
  const masters = new Map<string, SharedMaster>();
  for (const cell of cells) {
    const f = child(cell.node, "f");
    if (f !== undefined && attr(f, "t") === "shared" && text(f) !== "") {
      const si = attr(f, "si") ?? "";
      if (masters.has(si)) {
        throw new Error(`Cell ${sheetName}!${cell.ref}: shared formula si="${si}" has a second master cell`);
      }
      masters.set(si, { text: text(f), row: cell.row, column: cell.column });
    }
  }

  const arrays = arrayRanges(cells);
  const anchors = new Map(arrays.map((range) => [range.anchor, range.ref]));
  const out = new Map<string, CellReading>();
  for (const cell of cells) {
    const where = `${sheetName}!${cell.ref}`;
    const formula = cellFormula(cell, masters, where);
    const { value, type } = cellValue(cell.node, sharedStrings, where);
    if (formula === null && type === "empty") continue;
    const inArray = arrays.some(
      (range) => cell.row >= range.top && cell.row <= range.bottom && cell.column >= range.left && cell.column <= range.right,
    );
    const arrayRef = anchors.get(cell.ref);
    if (arrayRef !== undefined) out.set(cell.ref, { formula, value, type, array: true, arrayRef });
    else out.set(cell.ref, inArray ? { formula, value, type, array: true } : { formula, value, type });
  }
  return Object.fromEntries(out);
}

interface CellRange {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

/** An array formula's range: where it lies, its anchor cell and its range as A1 text (`I2:I13`). */
interface ArrayRange extends CellRange {
  anchor: string;
  ref: string;
}

/**
 * The ranges of array formulas over more than one cell (`<f t="array"
 * ref="H2:H13">`, a legacy Ctrl+Shift+Enter array or a dynamic array that
 * spilled): only the anchor holds the formula, the other cells only values.
 * A one-cell `ref` is not one: Excel 2021 saves many ordinary formulas that
 * way (`cm="1"`), so their cell reads like any other formula.
 */
function arrayRanges(cells: readonly RawCell[]): ArrayRange[] {
  const ranges: ArrayRange[] = [];
  for (const cell of cells) {
    const f = child(cell.node, "f");
    if (f === undefined || attr(f, "t") !== "array") continue;
    const [first, last = first] = (attr(f, "ref") ?? "").split(":");
    const start = REF_RE.exec(first);
    const end = REF_RE.exec(last);
    if (start === null || end === null) continue;
    const range = {
      top: Math.min(Number(start[2]), Number(end[2])),
      bottom: Math.max(Number(start[2]), Number(end[2])),
      left: Math.min(columnIndex(start[1]), columnIndex(end[1])),
      right: Math.max(columnIndex(start[1]), columnIndex(end[1])),
    };
    if (range.top !== range.bottom || range.left !== range.right) {
      const ref = `${columnLetters(range.left)}${range.top}:${columnLetters(range.right)}${range.bottom}`;
      ranges.push({ ...range, anchor: cell.ref, ref });
    }
  }
  return ranges;
}

function cellFormula(cell: RawCell, masters: Map<string, SharedMaster>, where: string): string | null {
  const f = child(cell.node, "f");
  if (f === undefined) return null;
  let formula = text(f);
  if (attr(f, "t") === "shared" && formula === "") {
    const si = attr(f, "si");
    const master = si === null ? undefined : masters.get(si);
    if (master === undefined) throw new Error(`Cell ${where}: shared formula si="${si}" has no master cell`);
    formula = shiftFormula(master.text, cell.row - master.row, cell.column - master.column);
  }
  // A data table (`t="dataTable"`) has no formula text of its own.
  return formula.trim() === "" ? null : normalizeFormula(formula);
}

const NUMBER_RE = /^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;

function cellValue(
  node: XmlNode,
  sharedStrings: readonly string[],
  where: string,
): Pick<CellReading, "value" | "type"> {
  const t = attr(node, "t") ?? "n";
  if (t === "inlineStr") {
    const is = child(node, "is");
    return is === undefined ? EMPTY : { value: richText(is), type: "string" };
  }
  const v = child(node, "v");
  // A text formula saved without a value: as an empty text cache (`value_equals_key` decides).
  if (v === undefined) return t === "str" ? { value: null, type: "string" } : EMPTY;
  const raw = text(v);
  switch (t) {
    case "n": {
      const trimmed = raw.trim();
      if (trimmed === "") return EMPTY;
      if (!NUMBER_RE.test(trimmed)) throw new Error(`Cell ${where}: value "${raw}" is not a number`);
      return { value: Number(trimmed), type: "number" };
    }
    case "s": {
      if (raw.trim() === "") throw new Error(`Cell ${where}: shared string index is empty`);
      const index = Number(raw.trim());
      const value = Number.isInteger(index) ? sharedStrings[index] : undefined;
      if (value === undefined) throw new Error(`Cell ${where}: shared string ${raw} does not exist`);
      return { value, type: "string" };
    }
    case "str":
      // A formula's text result with an empty cache (`<v></v>`): Excel's own "" result.
      // `value_equals_key` accepts it only where the key is "" (otherwise `wrong_value`).
      return raw === "" ? { value: null, type: "string" } : { value: decodeEscapes(raw), type: "string" };
    case "b":
      if (raw.trim() !== "0" && raw.trim() !== "1") throw new Error(`Cell ${where}: boolean "${raw}" is not 0 or 1`);
      return { value: raw.trim() === "1", type: "boolean" };
    case "e":
      return { value: raw, type: "error" };
    case "d":
      // ISO 8601 date text; Excel itself stores dates as serial numbers.
      return { value: raw, type: "string" };
    default:
      throw new Error(`Cell ${where}: unknown cell type t="${t}"`);
  }
}

const EMPTY = { value: null, type: "empty" } as const;

// ---------------------------------------------------------------------------
// Excel Tables

const TABLE_REF_RE = /^\$?([A-Z]{1,3})\$?([1-9][0-9]*)(?::\$?([A-Z]{1,3})\$?([1-9][0-9]*))?$/i;

/**
 * The Tables a sheet links in `<tableParts>`, in that order, each through the
 * sheet's own relationships part. Anything missing or unreadable on the way
 * (rels part, relationship, table part, its XML or its range) leaves that
 * Table out; only a spent inflate budget throws.
 */
async function readTables(parts: PartReader, sheetPart: string, doc: XmlNode): Promise<TableReading[]> {
  const ids = children(child(child(doc, "worksheet"), "tableParts"), "tablePart")
    .map((node) => attr(node, "id"))
    .filter((id): id is string => id !== null);
  if (ids.length === 0) return [];
  const directory = path.posix.dirname(sheetPart);
  const relsPart = path.posix.join(directory, "_rels", `${path.posix.basename(sheetPart)}.rels`);
  const rels = await optionalXml(parts, relsPart);
  if (rels === null) return [];
  const targets = new Map<string, string>();
  for (const rel of children(child(rels, "Relationships"), "Relationship")) {
    const id = attr(rel, "Id");
    const target = attr(rel, "Target");
    if (id === null || target === null || (attr(rel, "TargetMode") ?? "").toLowerCase() === "external") continue;
    targets.set(id, target.startsWith("/") ? path.posix.normalize(target).slice(1) : path.posix.normalize(path.posix.join(directory, target)));
  }
  const tables: TableReading[] = [];
  for (const id of ids) {
    const part = targets.get(id);
    const table = part === undefined ? null : readTable(await optionalXml(parts, part));
    if (table !== null) tables.push(table);
  }
  return tables;
}

/** A Table part's structure, or `null` when it is not a `<table>` with a cell range. */
function readTable(doc: XmlNode | null): TableReading | null {
  const table = child(doc ?? undefined, "table");
  if (table === undefined) return null;
  const match = TABLE_REF_RE.exec((attr(table, "ref") ?? "").trim());
  if (match === null) return null;
  const [, firstColumn, firstRow, lastColumn = firstColumn, lastRow = firstRow] = match;
  // A Total Row (`totalsRowCount`) is part of the Table's `ref` but not of its data: it is left out of `ref` here.
  const totals = Number((attr(table, "totalsRowCount") ?? "0").trim());
  const totalsRows = Number.isInteger(totals) && totals > 0 ? totals : 0;
  const bottom = Math.max(Number(firstRow), Number(lastRow) - totalsRows);
  const ref = `${firstColumn.toUpperCase()}${firstRow}:${lastColumn.toUpperCase()}${bottom}`;
  const headerRowCount = attr(table, "headerRowCount");
  return {
    name: attr(table, "displayName") ?? attr(table, "name") ?? "",
    ref,
    // ECMA-376 default: one header row.
    headerRow: headerRowCount === null || Number(headerRowCount.trim()) !== 0,
    totalsRow: totalsRows > 0,
    columns: children(child(table, "tableColumns"), "tableColumn").map((column) => decodeEscapes(attr(column, "name") ?? "")),
  };
}

/** An optional part's parsed XML; `null` when it is missing, unreadable or not well-formed. A spent budget still throws. */
async function optionalXml(parts: PartReader, name: string): Promise<XmlNode | null> {
  try {
    const xml = await parts.text(name);
    return xml === null ? null : parseXml(xml, name);
  } catch (error) {
    if (error instanceof InflateBudgetError) throw error;
    return null;
  }
}

// ---------------------------------------------------------------------------
// Shared strings, custom properties

async function readSharedStrings(parts: PartReader): Promise<string[]> {
  const rels = parseXml((await parts.text(WORKBOOK_RELS_PART))!, WORKBOOK_RELS_PART);
  const relationship = children(child(rels, "Relationships"), "Relationship").find((rel) =>
    (attr(rel, "Type") ?? "").endsWith(SHARED_STRINGS_TYPE_SUFFIX),
  );
  const target = relationship === undefined ? null : attr(relationship, "Target");
  if (target === null) return [];
  const part = resolvePartName(target);
  const xml = await parts.text(part);
  if (xml === null) throw new NotAWorkbookError(`${part} is missing`);
  return children(child(parseXml(xml, part), "sst"), "si").map(richText);
}

/** Text of an `<si>` or `<is>`: its `<t>`, or its rich text runs `<r><t>` joined; phonetic `<rPh>` is not text. */
function richText(node: XmlNode): string {
  const runs = children(node, "r").map((run) => decodeEscapes(text(child(run, "t"))));
  return decodeEscapes(text(child(node, "t"))) + runs.join("");
}

/** `_xHHHH_` stands for the character U+HHHH in cell text (ECMA-376 ST_Xstring); `_x005F_` escapes the underscore. */
function decodeEscapes(value: string): string {
  return value.replace(/_x([0-9A-Fa-f]{4})_/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
}

async function readCustomProperties(parts: PartReader): Promise<Record<string, string>> {
  const xml = await parts.text(CUSTOM_PROPERTIES_PART);
  if (xml === null) return {};
  const properties = new Map<string, string>();
  for (const property of children(child(parseXml(xml, CUSTOM_PROPERTIES_PART), "Properties"), "property")) {
    const name = attr(property, "name");
    // The value is the one child element (`vt:lpwstr`, `vt:i4`, `vt:bool`, …).
    const valueKey = Object.keys(property).find((key) => !key.startsWith("@_") && key !== "#text");
    if (name !== null && valueKey !== undefined) properties.set(name, text(property[valueKey] as XmlNode));
  }
  return Object.fromEntries(properties);
}

// ---------------------------------------------------------------------------
// XML

type XmlNode = { [key: string]: unknown };

const ARRAY_TAGS = new Set(["row", "c", "si", "r", "property", "Relationship", "Override", "Default", "tablePart", "tableColumn"]);

// Entities are decoded by `text`/`attr` below, so numeric references (`&#10;`)
// are handled too and no DOCTYPE entity is ever expanded.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: false,
  alwaysCreateTextNode: true,
  removeNSPrefix: true,
  processEntities: false,
  isArray: (name, _path, _leaf, isAttribute) => !isAttribute && ARRAY_TAGS.has(name),
});

function parseXml(xml: string, part: string): XmlNode {
  // The parser itself accepts truncated or non-XML text and returns what it got.
  const valid = XMLValidator.validate(xml);
  if (valid !== true) {
    throw new NotAWorkbookError(`${part} is not well-formed XML (${valid.err.msg}, line ${valid.err.line})`);
  }
  try {
    return parser.parse(xml) as XmlNode;
  } catch (error) {
    throw new NotAWorkbookError(`${part} is not well-formed XML (${(error as Error).message})`);
  }
}

function child(node: XmlNode | undefined, name: string): XmlNode | undefined {
  const value = node?.[name];
  if (Array.isArray(value)) return value[0] as XmlNode | undefined;
  return typeof value === "object" && value !== null ? (value as XmlNode) : undefined;
}

function children(node: XmlNode | undefined, name: string): XmlNode[] {
  const value = node?.[name];
  return Array.isArray(value) ? (value as XmlNode[]) : [];
}

function text(node: XmlNode | undefined): string {
  const value = node?.["#text"];
  return typeof value === "string" ? decodeXml(value) : "";
}

function attr(node: XmlNode, name: string): string | null {
  const value = node[`@_${name}`];
  return typeof value === "string" ? decodeXml(value) : null;
}

function decodeXml(value: string): string {
  return value.replace(/&(lt|gt|amp|quot|apos|#x[0-9A-Fa-f]+|#[0-9]+);/g, (_, entity: string) => {
    switch (entity) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        return String.fromCodePoint(
          entity[1] === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10),
        );
    }
  });
}
