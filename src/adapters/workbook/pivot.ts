import { XMLParser, XMLValidator } from "fast-xml-parser";
import path from "node:path";
import { columnIndex, columnLetters } from "../../core/grading/formula.ts";
import { readCacheSource, readConnections } from "./external.ts";
import type {
  CellReading,
  PivotCellReading,
  PivotChartReading,
  PivotDataFieldReading,
  PivotFilterReading,
  PivotSubtotal,
  PivotTableReading,
  PivotWorkbookReading,
  SlicerReading,
} from "@/core/grading/workbook-reading";

/**
 * PivotTables, PivotCharts and Slicers in a saved workbook (spike 6.1,
 * `pivot-grading.md`), as Excel 2021 saves them:
 *
 * - a sheet's relationships link its PivotTables (`xl/pivotTables/pivotTableN.xml`):
 *   `location@ref` (the body; Filters sit above it), `pivotFields` (per
 *   source field: its items, in display order, each `x` an index into the
 *   cache's shared items; `h="1"` hidden), `rowFields`/`colFields`/`pageFields`
 *   (field indices; `-2` is the Values pseudo-field), `dataFields` (`fld`,
 *   `subtotal`, default sum), and `rowItems`/`colItems` (one per body row and
 *   column, in order: `x@v` indices into the field's items, `r` the leading
 *   labels repeated from the item before, `t` a Grand Total or subtotal, `i`
 *   the data field);
 * - the PivotTable's relationships link its cache definition
 *   (`xl/pivotCache/pivotCacheDefinitionN.xml`): `cacheField@name` and the
 *   shared items (`s`, `n`, `b`, `d`, `e`, `m`) the labels come from;
 * - charts made from a PivotTable (`xl/charts/chartN.xml`) carry
 *   `c:pivotSource/c:name` (`[file.xlsm]Sheet!PivotTable1`) and their plot
 *   (`c:barChart` with `c:barDir` col/bar and `c:grouping`);
 * - Slicer caches (`xl/slicerCaches/slicerCacheN.xml`): `sourceName` (the
 *   field), `pivotTables/pivotTable` (`tabId` = the sheet's `sheetId`,
 *   `name`) and `data/tabular/items/i` (`x` a shared item index, `s="1"`
 *   selected).
 *
 * The value cells are read from the sheet at the positions the row and column
 * items give (`location@firstDataRow`/`firstDataCol` from the body's top-left
 * cell), so labels come from the PivotTable's items, not from the sheet's
 * (language-dependent) text, and Grand Totals and subtotals are left out by
 * their item type. Everything is parsed defensively: a part that is missing,
 * not well-formed or malformed is left out, never a reason to refuse the
 * workbook (the caller's part reader still throws on a spent inflate budget).
 */

/** Reads one package part's text; `null` when it is missing or unreadable (a spent budget throws). */
export type PartText = (name: string) => Promise<string | null>;

/** One worksheet of the workbook: its name, part and `sheetId` (`tabId` of a Slicer). */
export interface PivotSheet {
  name: string;
  part: string;
  sheetId: string | null;
}

/** Most charts and Slicer caches looked at. */
export const MAX_PIVOT_PARTS = 64;

type XmlNode = { [key: string]: unknown };

const ARRAY_TAGS = new Set(["Relationship", "pivotField", "item", "field", "pageField", "dataField", "i", "x", "cacheField", "s", "n", "b", "d", "e", "m", "pivotTable", "sheet"]);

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

/** Parsed XML, or `null` when it is not well-formed. */
export function parsePivotXml(xml: string | null): XmlNode | null {
  if (xml === null || XMLValidator.validate(xml) !== true) return null;
  try {
    return parser.parse(xml) as XmlNode;
  } catch {
    return null;
  }
}

function child(node: XmlNode | undefined, name: string): XmlNode | undefined {
  const value = node?.[name];
  if (Array.isArray(value)) return value[0] as XmlNode | undefined;
  return typeof value === "object" && value !== null ? (value as XmlNode) : undefined;
}

function children(node: XmlNode | undefined, name: string): XmlNode[] {
  const value = node?.[name];
  if (Array.isArray(value)) return value as XmlNode[];
  return typeof value === "object" && value !== null ? [value as XmlNode] : [];
}

function attr(node: XmlNode | undefined, name: string): string | null {
  const value = node?.[`@_${name}`];
  return typeof value === "string" ? decodeXml(value) : null;
}

function text(node: XmlNode | undefined): string {
  const value = node?.["#text"];
  return typeof value === "string" ? decodeXml(value) : "";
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
        return String.fromCodePoint(entity[1] === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
    }
  });
}

/** An integer attribute, or `fallback` when absent or not an integer. */
function intAttr(node: XmlNode | undefined, name: string, fallback: number): number {
  const value = attr(node, name);
  if (value === null) return fallback;
  const number = Number(value.trim());
  return Number.isInteger(number) ? number : fallback;
}

/** The targets of a part's relationships of a type ending in `typeSuffix`, as part names. */
export async function relatedParts(read: PartText, part: string, typeSuffix: string): Promise<string[]> {
  const directory = path.posix.dirname(part);
  const rels = parsePivotXml(await read(path.posix.join(directory, "_rels", `${path.posix.basename(part)}.rels`)));
  return children(child(rels ?? undefined, "Relationships"), "Relationship")
    .filter((rel) => (attr(rel, "Type") ?? "").endsWith(typeSuffix) && (attr(rel, "TargetMode") ?? "").toLowerCase() !== "external")
    .map((rel) => attr(rel, "Target"))
    .filter((target): target is string => target !== null)
    .map((target) => (target.startsWith("/") ? path.posix.normalize(target).slice(1) : path.posix.normalize(path.posix.join(directory, target))));
}

// ---------------------------------------------------------------------------
// Cache definition

interface CacheField {
  name: string;
  /** Shared items as label text (`m` → `(blank)`). */
  items: string[];
}

const CACHE_FIELD_RE = /<(?:[A-Za-z_][\w.-]*:)?cacheField\b[^>]*?(?:\/>|>[\s\S]*?<\/(?:[A-Za-z_][\w.-]*:)?cacheField>)/g;
/** One shared item (`<s v="Lini 1"/>`, `<n v="3"/>`, `<m/>`, …) with its attributes. */
const SHARED_ITEM_RE = /<(?:[A-Za-z_][\w.-]*:)?(s|n|b|d|e|m)\b([^>]*?)\/?>/g;
const V_ATTR_RE = /\bv="([^"]*)"/;

/**
 * The cache's fields with their shared items in document order (a field may
 * mix kinds, `<s>` and `<n>`, and items are indexed by position), or `null`
 * when the part is not a well-formed cache definition.
 */
export function readCacheFields(xml: string | null): CacheField[] | null {
  const definition = child(parsePivotXml(xml) ?? undefined, "pivotCacheDefinition");
  if (definition === undefined || xml === null) return null;
  const names = children(child(definition, "cacheFields"), "cacheField").map((field) => attr(field, "name") ?? "");
  const blocks = Array.from(xml.matchAll(CACHE_FIELD_RE), (match) => match[0]);
  return names.map((name, i) => {
    const block = blocks[i] ?? "";
    const shared = /<(?:[A-Za-z_][\w.-]*:)?sharedItems\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z_][\w.-]*:)?sharedItems>/.exec(block);
    const items = shared === null ? [] : Array.from(shared[1].matchAll(SHARED_ITEM_RE), (m) => (m[1] === "m" ? "(blank)" : decodeXml(V_ATTR_RE.exec(m[2])?.[1] ?? "")));
    return { name, items };
  });
}

// ---------------------------------------------------------------------------
// PivotTable definition

const SUBTOTALS = new Set<PivotSubtotal>(["sum", "count", "average", "max", "min", "product", "countNums", "stdDev", "stdDevp", "var", "varp"]);
const RANGE_RE = /^\$?([A-Z]{1,3})\$?([1-9][0-9]*)(?::\$?([A-Z]{1,3})\$?([1-9][0-9]*))?$/i;
/** The Values pseudo-field in `rowFields`/`colFields`. */
const VALUES_FIELD = -2;

interface AxisItem {
  /** Per axis field (in `rowFields`/`colFields` order): the item index (`x@v`); for the Values field, the data field. */
  path: number[];
  /** `i@t`: absent for an ordinary row or column. */
  type: string | null;
  /** `i@i`: the data field. */
  data: number;
}

/** `rowItems`/`colItems`: each item's full path (leading `r` labels repeated from the item before). */
function axisItems(node: XmlNode | undefined): AxisItem[] {
  const out: AxisItem[] = [];
  let previous: number[] = [];
  for (const item of children(node, "i")) {
    const repeat = Math.max(0, intAttr(item, "r", 0));
    const own = children(item, "x").map((x) => intAttr(x, "v", 0));
    const path = [...previous.slice(0, repeat), ...own];
    previous = path;
    out.push({ path, type: attr(item, "t"), data: intAttr(item, "i", 0) });
  }
  return out;
}

/** What a PivotTable definition holds before its cells are read. */
export interface PivotDefinition {
  name: string;
  /** Body range (`location@ref`), A1 without `$`. */
  ref: string;
  top: number;
  left: number;
  firstDataRow: number;
  firstDataCol: number;
  rows: string[];
  columns: string[];
  filters: PivotFilterReading[];
  values: PivotDataFieldReading[];
  /** Per body row and column: its label (or `null` for a total) and data field. */
  rowLabels: ({ label: string; data: number | null } | null)[];
  columnLabels: ({ label: string | null; data: number | null } | null)[];
  /** The cache fields (Slicer items resolve through them). */
  cacheFields: CacheField[];
}

/**
 * A PivotTable definition read against its cache's fields; `null` when the
 * part is not a `pivotTableDefinition` with a body range.
 */
export function readPivotDefinition(doc: XmlNode | null, cacheFields: readonly CacheField[]): PivotDefinition | null {
  const definition = child(doc ?? undefined, "pivotTableDefinition");
  if (definition === undefined) return null;
  const location = child(definition, "location");
  const match = RANGE_RE.exec((attr(location, "ref") ?? "").trim());
  if (match === null) return null;
  const [, firstColumn, firstRow, lastColumn = firstColumn, lastRow = firstRow] = match;
  const fieldName = (index: number) => cacheFields[index]?.name ?? "";
  const pivotFields = children(child(definition, "pivotFields"), "pivotField");
  /** The label of item `itemIndex` (display order) of field `fieldIndex`, `null` when it has none (a subtotal item). */
  const itemLabel = (fieldIndex: number, itemIndex: number): string | null => {
    const item = children(child(pivotFields[fieldIndex], "items"), "item")[itemIndex];
    if (item === undefined) return null;
    const x = attr(item, "x");
    if (x === null) return null;
    return cacheFields[fieldIndex]?.items[Number(x)] ?? null;
  };
  const fieldList = (name: string) => children(child(definition, name), "field").map((field) => intAttr(field, "x", -1));
  const rowFields = fieldList("rowFields");
  const colFields = fieldList("colFields");
  const values: PivotDataFieldReading[] = children(child(definition, "dataFields"), "dataField").map((field) => {
    const subtotal = (attr(field, "subtotal") ?? "sum") as PivotSubtotal;
    return { field: fieldName(intAttr(field, "fld", -1)), aggregation: SUBTOTALS.has(subtotal) ? subtotal : "sum" };
  });
  const filters: PivotFilterReading[] = children(child(definition, "pageFields"), "pageField").map((page) => {
    const fieldIndex = intAttr(page, "fld", -1);
    const item = attr(page, "item");
    if (item !== null) {
      const label = itemLabel(fieldIndex, Number(item));
      return { field: fieldName(fieldIndex), selected: label === null ? null : [label] };
    }
    // No single item: (All), or a multi-select written as hidden items.
    const items = children(child(pivotFields[fieldIndex], "items"), "item").filter((it) => attr(it, "x") !== null);
    const visible = items.filter((it) => attr(it, "h") !== "1");
    const selected = visible.length === items.length ? null : visible.map((it) => cacheFields[fieldIndex]?.items[Number(attr(it, "x"))] ?? "");
    return { field: fieldName(fieldIndex), selected };
  });

  /**
   * One body row or column: its label path (Values field left out) and data
   * field, or `null` for a total/subtotal (not a value cell). `data` comes only
   * from the axis that holds the Values pseudo-field (-2); on the other axis it
   * is `null`, so `pivotCells` takes the non-null side (else 0). `label` is
   * `null` when the axis has no field besides Values.
   */
  const labelOf = (item: AxisItem, fields: readonly number[]): { label: string | null; data: number | null } | null => {
    if (item.type !== null && item.type !== "data") return null;
    const labels: string[] = [];
    let data: number | null = null;
    const axisFields = fields.filter((field) => field !== VALUES_FIELD);
    // An outline parent row (fewer labels than fields) shows a subtotal: not a value cell.
    if (item.path.length < fields.length) return null;
    for (let p = 0; p < fields.length; p++) {
      if (fields[p] === VALUES_FIELD) {
        data = item.path[p];
        continue;
      }
      const label = itemLabel(fields[p], item.path[p]);
      if (label === null) return null;
      labels.push(label);
    }
    const hasValues = fields.includes(VALUES_FIELD);
    return { label: axisFields.length === 0 ? null : labels.join(" / "), data: hasValues ? (data ?? item.data) : null };
  };
  const rowLabels = axisItems(child(definition, "rowItems")).map((item) => {
    const label = labelOf(item, rowFields);
    return label === null ? null : { label: label.label ?? "", data: label.data };
  });
  const columnLabels = axisItems(child(definition, "colItems")).map((item) => labelOf(item, colFields));

  return {
    name: attr(definition, "name") ?? "",
    ref: `${firstColumn.toUpperCase()}${firstRow}:${lastColumn.toUpperCase()}${lastRow}`,
    top: Number(firstRow),
    left: columnIndex(firstColumn.toUpperCase()),
    firstDataRow: intAttr(location, "firstDataRow", 1),
    firstDataCol: intAttr(location, "firstDataCol", 1),
    rows: rowFields.filter((field) => field !== VALUES_FIELD).map(fieldName),
    columns: colFields.filter((field) => field !== VALUES_FIELD).map(fieldName),
    filters,
    values,
    rowLabels,
    columnLabels,
    cacheFields: [...cacheFields],
  };
}

/** The value cells of a PivotTable, read from its sheet's cells (Grand Totals and subtotals left out). */
export function pivotCells(definition: PivotDefinition, cells: Readonly<Record<string, CellReading>>): PivotCellReading[] {
  const out: PivotCellReading[] = [];
  const columns = definition.columnLabels.length > 0 ? definition.columnLabels : [{ label: null, data: null }];
  definition.rowLabels.forEach((row, r) => {
    if (row === null) return;
    columns.forEach((column, c) => {
      if (column === null) return;
      const ref = `${columnLetters(definition.left + definition.firstDataCol + c)}${definition.top + definition.firstDataRow + r}`;
      const reading = Object.hasOwn(cells, ref) ? cells[ref] : undefined;
      const value = reading === undefined || reading.type === "empty" ? null : reading.value;
      out.push({ row: row.label, column: column.label, data: column.data ?? row.data ?? 0, value });
    });
  });
  return out;
}

// ---------------------------------------------------------------------------
// Charts and Slicers

/** The PivotTable a chart is made from and its first plot, or `null` when it is no PivotChart. */
export function readPivotChart(doc: XmlNode | null): PivotChartReading | null {
  const space = child(doc ?? undefined, "chartSpace");
  const source = text(child(child(space, "pivotSource"), "name")).trim();
  if (source === "") return null;
  // `[file.xlsm]Sheet!PivotTable1`, `'My Sheet'!PivotTable1`, or the bare name.
  const withoutFile = source.replace(/^\[[^\]]*\]/, "");
  const bang = withoutFile.lastIndexOf("!");
  const sheet = bang === -1 ? null : withoutFile.slice(0, bang).replace(/^'(.*)'$/, "$1").replace(/''/g, "'");
  const pivot = bang === -1 ? withoutFile : withoutFile.slice(bang + 1);
  const plotArea = child(child(space, "chart"), "plotArea");
  const plotName = Object.keys(plotArea ?? {}).find((key) => /Chart$/.test(key));
  const plot = plotName === undefined ? undefined : child(plotArea, plotName);
  // 3D plots keep their own type (`bar3D`, `line3D`): a 3-D column is not a Clustered Column.
  let type = plotName === undefined ? "" : plotName.replace(/Chart$/, "");
  if (type === "bar" || type === "bar3D") {
    const direction = attr(child(plot, "barDir"), "val") === "bar" ? "bar" : "column";
    type = type === "bar3D" ? `${direction}3D` : direction;
  }
  return { sheet: sheet === "" ? null : sheet, pivot, type, grouping: attr(child(plot, "grouping"), "val") };
}

/** A Slicer cache's field, linked PivotTables (by `tabId`) and selected item indices; `null` when it is not one. */
export function readSlicerCache(doc: XmlNode | null): { field: string; pivots: { tabId: string | null; name: string }[]; selected: number[] } | null {
  const cache = child(doc ?? undefined, "slicerCacheDefinition");
  if (cache === undefined) return null;
  const field = attr(cache, "sourceName");
  if (field === null) return null;
  const pivots = children(child(cache, "pivotTables"), "pivotTable").map((p) => ({ tabId: attr(p, "tabId"), name: attr(p, "name") ?? "" }));
  const items = children(child(child(child(cache, "data"), "tabular"), "items"), "i");
  const selected = items.filter((item) => attr(item, "s") === "1").map((item) => intAttr(item, "x", -1));
  return { field, pivots, selected };
}

// ---------------------------------------------------------------------------
// The workbook

/** `sheetId` per sheet name, from `xl/workbook.xml`. */
export function sheetIds(workbookXml: string | null): Map<string, string> {
  const ids = new Map<string, string>();
  const sheets = children(child(child(parsePivotXml(workbookXml) ?? undefined, "workbook"), "sheets"), "sheet");
  for (const sheet of sheets) {
    const name = attr(sheet, "name");
    const id = attr(sheet, "sheetId");
    if (name !== null && id !== null) ids.set(name, id);
  }
  return ids;
}

/**
 * Every PivotTable (per sheet, through the sheet's relationships), PivotChart
 * and Slicer of the workbook. `names` are the package's part names (charts
 * and Slicer caches are found by name, at most `MAX_PIVOT_PARTS` each).
 */
export async function readPivots(
  read: PartText,
  names: readonly string[],
  sheets: readonly PivotSheet[],
  cellsOf: (sheet: string) => Readonly<Record<string, CellReading>>,
): Promise<PivotWorkbookReading> {
  const tables: PivotTableReading[] = [];
  const connectionsPart = names.find((n) => /^xl\/connections\.xml$/i.test(n));
  const connections = readConnections(connectionsPart === undefined ? null : await read(connectionsPart));
  const definitions: { sheet: PivotSheet; definition: PivotDefinition }[] = [];
  for (const sheet of sheets) {
    for (const part of await relatedParts(read, sheet.part, "/pivotTable")) {
      const [cachePart] = await relatedParts(read, part, "/pivotCacheDefinition");
      const cacheXml = cachePart === undefined ? null : await read(cachePart);
      const cacheFields = readCacheFields(cacheXml);
      if (cacheFields === null || cachePart === undefined) continue;
      const definition = readPivotDefinition(parsePivotXml(await read(part)), cacheFields);
      if (definition === null) continue;
      definitions.push({ sheet, definition });
      tables.push({
        name: definition.name,
        sheet: sheet.name,
        ref: definition.ref,
        rows: definition.rows,
        columns: definition.columns,
        filters: definition.filters,
        values: definition.values,
        cells: pivotCells(definition, cellsOf(sheet.name)),
        source: await readCacheSource(read, cachePart, cacheXml, connections),
      });
    }
  }

  const charts: PivotChartReading[] = [];
  for (const name of names.filter((n) => /^xl\/charts\/chart\d+\.xml$/i.test(n)).slice(0, MAX_PIVOT_PARTS)) {
    const chart = readPivotChart(parsePivotXml(await read(name)));
    if (chart !== null) charts.push(chart);
  }

  const slicers: SlicerReading[] = [];
  for (const name of names.filter((n) => /^xl\/slicerCaches\/[^/]+\.xml$/i.test(n)).slice(0, MAX_PIVOT_PARTS)) {
    const cache = readSlicerCache(parsePivotXml(await read(name)));
    if (cache === null) continue;
    const pivots = cache.pivots.map((p) => ({ sheet: sheets.find((sheet) => sheet.sheetId !== null && sheet.sheetId === p.tabId)?.name ?? null, name: p.name }));
    // Items index the field's shared items in the cache of a linked PivotTable.
    const linked = definitions.find(({ sheet, definition }) => pivots.some((p) => p.name.toUpperCase() === definition.name.toUpperCase() && (p.sheet === null || p.sheet === sheet.name)));
    const field = linked?.definition.cacheFields.find((f) => f.name.trim().toUpperCase() === cache.field.trim().toUpperCase());
    const selected = cache.selected.map((x) => field?.items[x]).filter((label): label is string => label !== undefined);
    slicers.push({ field: cache.field, pivots, selected });
  }

  return { tables, charts, slicers };
}
