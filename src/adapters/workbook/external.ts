import path from "node:path";
import type { ExternalLinkReading, PivotSourceReading } from "@/core/grading/workbook-reading";
import { parsePivotXml, type PartText } from "./pivot.ts";

/**
 * Links to other workbooks in a saved workbook (spike 6.1, Level 8), as
 * Excel 2021 saves them:
 *
 * - `xl/workbook.xml` `externalReferences/externalReference@r:id` (in order:
 *   formulas write the n-th as `[n]`, `=SUM([1]Sumber!$E:$E)`) → the
 *   workbook's relationship → `xl/externalLinks/externalLinkN.xml`, whose
 *   `externalBook@r:id` names an `externalLinkPath` relationship (target
 *   `sumber.xlsx` relative to the saved file, or an absolute `file:///C:\…`)
 *   and whose `sheetNames` lists the linked sheets (the cached values sit in
 *   `sheetDataSet`; the formulas' own cells keep their cached results);
 * - a PivotTable from another workbook: its cache definition's
 *   `cacheSource type="external" connectionId` → `xl/connections.xml`
 *   (`connection@sourceFile`, or `Data Source=` in `dbPr@connection`), or
 *   `cacheSource type="worksheet"` with `worksheetSource@r:id` → an external
 *   path relationship of the cache definition.
 *
 * Only the file name (basename) is kept: the folder is the learner's own PC
 * (`C:\Users\…\Downloads\`) and changes when the file is moved, so it is never
 * graded. Everything is parsed defensively: a missing or malformed part gives
 * nothing, never a throw.
 */

type XmlNode = { [key: string]: unknown };

const EXTERNAL_REFERENCES_RE = /<(?:[A-Za-z_][\w.-]*:)?externalReference\b([^>]*?)\/?>/g;
const RID_RE = /\br:id="([^"]*)"/;

/** The file name of a link target or path: after the last `/` or `\`, `%xx` decoded; `null` when empty. */
export function fileNameOf(target: string | null | undefined): string | null {
  if (target === null || target === undefined) return null;
  // A URL's query or fragment (`sumber.xlsx?web=1`, OneDrive/SharePoint) is not part of the name.
  const trimmed = target.trim().replace(/^"(.*)"$/, "$1").replace(/[?#].*$/, "");
  const last = trimmed.split(/[\\/]/).pop() ?? "";
  let name = last;
  try {
    name = decodeURIComponent(last);
  } catch {
    // Not URL-encoded: keep it as written.
  }
  name = name.trim();
  return name === "" ? null : name;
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

interface Relationship {
  id: string;
  type: string;
  target: string;
  external: boolean;
}

/** A part's relationships (`_rels/<name>.rels`); none when missing or malformed. */
async function relationshipsOf(read: PartText, part: string): Promise<Relationship[]> {
  const rels = parsePivotXml(await read(path.posix.join(path.posix.dirname(part), "_rels", `${path.posix.basename(part)}.rels`)));
  return children(child(rels ?? undefined, "Relationships"), "Relationship").flatMap((rel) => {
    const id = attr(rel, "Id");
    const target = attr(rel, "Target");
    if (id === null || target === null) return [];
    return [{ id, type: attr(rel, "Type") ?? "", target, external: (attr(rel, "TargetMode") ?? "").toLowerCase() === "external" }];
  });
}

/** An internal relationship's target as a part name. */
function partName(from: string, target: string): string {
  return target.startsWith("/") ? path.posix.normalize(target).slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(from), target));
}

/**
 * The external links of the workbook in `[n]` order: per link its file name
 * (the external path relationship `externalBook@r:id` names) and sheet names.
 * A link whose part is missing keeps its index with `file: null`.
 */
export async function readExternalLinks(read: PartText, workbookPart: string, workbookXml: string | null): Promise<ExternalLinkReading[]> {
  if (workbookXml === null) return [];
  const block = /<(?:[A-Za-z_][\w.-]*:)?externalReferences\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z_][\w.-]*:)?externalReferences>/.exec(workbookXml);
  if (block === null) return [];
  const ids = Array.from(block[1].matchAll(EXTERNAL_REFERENCES_RE), (match) => RID_RE.exec(match[1])?.[1] ?? null);
  const rels = await relationshipsOf(read, workbookPart);
  const out: ExternalLinkReading[] = [];
  for (const [i, id] of ids.entries()) {
    const rel = rels.find((r) => r.id === id && !r.external);
    const part = rel === undefined ? null : partName(workbookPart, rel.target);
    const doc = part === null ? null : parsePivotXml(await read(part));
    const book = child(child(doc ?? undefined, "externalLink"), "externalBook");
    if (part === null || book === undefined) {
      out.push({ index: i + 1, file: null, sheets: [] });
      continue;
    }
    // `removeNSPrefix` turns `r:id` into `id`.
    const bookId = attr(book, "id");
    const linkRels = await relationshipsOf(read, part);
    const target = linkRels.find((r) => r.id === bookId)?.target ?? null;
    const sheets = children(child(book, "sheetNames"), "sheetName")
      .map((sheet) => attr(sheet, "val"))
      .filter((name): name is string => name !== null);
    out.push({ index: i + 1, file: fileNameOf(target), sheets });
  }
  return out;
}

/** `Data Source=…;` of an OLE DB connection string. */
const DATA_SOURCE_RE = /(?:^|;)\s*Data Source\s*=\s*("[^"]*"|[^;]*)/i;
/** `DBQ=…;` of an ODBC connection string (Microsoft Excel Driver). */
const DBQ_RE = /(?:^|;)\s*DBQ\s*=\s*("[^"]*"|[^;]*)/i;

/** The value `readConnections` gives a Power Query connection (`Data Source=$Workbook$`): this workbook's own query, not a file. */
export const QUERY_CONNECTION = "$Workbook$";

/**
 * Per connection id (`connection@id`), the file it reads (`sourceFile`, else
 * the OLE DB `Data Source` or the ODBC `DBQ` of `dbPr@connection`), as a file
 * name; `QUERY_CONNECTION` for a Power Query connection; `null` otherwise.
 */
export function readConnections(xml: string | null): Map<string, string | null> {
  const out = new Map<string, string | null>();
  const root = child(parsePivotXml(xml) ?? undefined, "connections");
  for (const connection of children(root, "connection")) {
    const id = attr(connection, "id");
    if (id === null) continue;
    const sourceFile = attr(connection, "sourceFile");
    const text = attr(child(connection, "dbPr"), "connection") ?? "";
    const dataSource = DATA_SOURCE_RE.exec(text)?.[1] ?? DBQ_RE.exec(text)?.[1] ?? null;
    if (sourceFile === null && dataSource !== null && dataSource.includes(QUERY_CONNECTION)) {
      out.set(id, QUERY_CONNECTION);
      continue;
    }
    const file = fileNameOf(sourceFile ?? dataSource);
    out.set(id, file !== null && /\.(xlsx|xlsm|xlsb|xls)$/i.test(file) ? file : null);
  }
  return out;
}

/** `[sumber.xlsx]Sumber` or `'[sumber.xlsx]My Sheet'` in a worksheet source's `sheet`/`ref`: the bracketed file name. */
const BRACKETED_FILE_RE = /\[([^\]]+\.(?:xlsx|xlsm|xlsb|xls))\]/i;

/**
 * Where a PivotTable cache gets its data: `external` with the connection's
 * file, `worksheet` with the other workbook's file when it names one (a path
 * relationship, or a bracketed file name), else `worksheet` of this workbook
 * (`file: null`), or `other`.
 */
export async function readCacheSource(read: PartText, cachePart: string, xml: string | null, connections: ReadonlyMap<string, string | null>): Promise<PivotSourceReading> {
  const source = child(child(parsePivotXml(xml) ?? undefined, "pivotCacheDefinition"), "cacheSource");
  if (source === undefined) return { kind: "other", file: null };
  const type = attr(source, "type");
  if (type === "external") {
    const id = attr(source, "connectionId");
    const file = id === null ? null : (connections.get(id) ?? null);
    return file === QUERY_CONNECTION ? { kind: "query", file: null } : { kind: "external", file };
  }
  if (type !== "worksheet") return { kind: "other", file: null };
  const worksheet = child(source, "worksheetSource");
  const id = attr(worksheet, "id");
  if (id !== null) {
    const rel = (await relationshipsOf(read, cachePart)).find((r) => r.id === id && r.external);
    if (rel !== undefined) return { kind: "worksheet", file: fileNameOf(rel.target) };
  }
  for (const text of [attr(worksheet, "sheet"), attr(worksheet, "ref"), attr(worksheet, "name")]) {
    const match = text === null ? null : BRACKETED_FILE_RE.exec(text);
    if (match !== null) return { kind: "worksheet", file: fileNameOf(match[1]) };
  }
  return { kind: "worksheet", file: null };
}
