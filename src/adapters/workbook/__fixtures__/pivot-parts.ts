import JSZip from "jszip";
import path from "node:path";
import { columnIndex, columnLetters } from "@/core/grading/formula";
import { readSheetParts } from "../template-patch";
import { typedValue, writeFormulaCells, type FixtureCell } from "./formula-cells";

/**
 * Test only: adds a PivotTable (with, optionally, a PivotChart and a Slicer)
 * to a workbook as Excel 2021 saves one (the spike file `spike-6-1/pivot.xlsm`):
 *
 * - `xl/pivotCache/pivotCacheDefinitionN.xml` over the source range: one
 *   `cacheField` per header, text fields with their shared items in order of
 *   first appearance (no records part: the reader never reads it);
 * - `xl/pivotTables/pivotTableN.xml` in compact layout: `location` at
 *   `anchor` (Filters two rows above it), `pivotFields` with their items in
 *   Excel's display order (A to Z, `h="1"` hidden), `rowFields`, `colFields`
 *   (`-2` for several data fields), `pageFields`, `dataFields` and the
 *   `rowItems`/`colItems` of the rows and columns that have data;
 * - the cells Excel writes: captions ("Row Labels", "Sum of Jumlah", …),
 *   item labels and the computed values (Grand Totals included), as typed
 *   values on the sheet;
 * - a chart part with `c:pivotSource`, a Slicer cache with its selection;
 * - the content types, relationships and `<pivotCaches>` that link them.
 *
 * At most one Rows field and one Columns field (with one data field when it
 * has Columns): what Level 7 asks.
 */

export type FixtureAggregation = "sum" | "count" | "average";

export interface FixturePivot {
  /** The sheet the PivotTable is on, and its body's top-left cell. */
  sheet: string;
  anchor: string;
  /** Default `PivotTable1`. */
  name?: string;
  /** The source range on `source.sheet`, header row included: `headers` and `records` are its cells. */
  source: { sheet: string; ref: string };
  headers: readonly string[];
  records: readonly (readonly (string | number)[])[];
  rows: readonly string[];
  columns: readonly string[];
  /** Filters, each with its selected item (absent: (All)). */
  filters: readonly { field: string; item?: string }[];
  values: readonly { field: string; aggregation: FixtureAggregation }[];
  /** Items hidden per field (a filter's multi-select). A Slicer's selection hides the other items itself. */
  hidden?: Readonly<Record<string, readonly string[]>>;
  /** Overrides a written value cell (a PivotTable not refreshed after the data changed). */
  cellValue?: (cell: { row: string; column: string | null; data: number }, computed: number) => number;
  /** A PivotChart of the PivotTable: `c:barChart` with this `barDir` (`col`/`bar`), or a line chart. */
  chart?: { type: "col" | "bar" | "line"; grouping?: string };
  /** A Slicer of `field` linked to the PivotTable, `selected` items marked `s="1"`. */
  slicer?: { field: string; selected: readonly string[] };
  /**
   * The cache reads another workbook through a connection (Level 8, spike
   * `link.xlsm`): `cacheSource type="external"` and `xl/connections.xml` with
   * `sourceFile` and an OLE DB `Data Source` of `path` (absent: `source` is a range of this workbook).
   */
  connection?: { path: string; sheet: string };
}

const MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const RELS_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
const CAPTION: Record<FixtureAggregation, string> = { sum: "Sum", count: "Count", average: "Average" };

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const upper = (value: string | number) => String(value).toUpperCase();
/** Excel's A to Z for item labels (case-insensitive). */
const byLabel = (a: string, b: string) => (upper(a) < upper(b) ? -1 : upper(a) > upper(b) ? 1 : 0);
const x = (v: number) => (v === 0 ? "<x/>" : `<x v="${v}"/>`);

function aggregate(values: readonly number[], aggregation: FixtureAggregation): number | null {
  if (values.length === 0) return null;
  if (aggregation === "count") return values.length;
  const sum = values.reduce((total, value) => total + value, 0);
  return aggregation === "sum" ? sum : sum / values.length;
}

async function addOverride(zip: JSZip, part: string, contentType: string) {
  const types = await zip.file("[Content_Types].xml")!.async("string");
  zip.file("[Content_Types].xml", types.replace("</Types>", `<Override PartName="/${part}" ContentType="${contentType}"/></Types>`));
}

async function addRelationship(zip: JSZip, fromPart: string, type: string, toPart: string, prefix: string): Promise<string> {
  const relsPart = path.posix.join(path.posix.dirname(fromPart), "_rels", `${path.posix.basename(fromPart)}.rels`);
  const existing = zip.file(relsPart);
  const rels = existing === null ? `${XML_HEAD}<Relationships xmlns="${RELS_NS}"></Relationships>` : await existing.async("string");
  let id = 1;
  while (rels.includes(`Id="${prefix}${id}"`)) id++;
  const target = path.posix.relative(path.posix.dirname(fromPart), toPart);
  zip.file(relsPart, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${prefix}${id}" Type="${type}" Target="${target}"/></Relationships>`));
  return `${prefix}${id}`;
}

function nextPart(zip: JSZip, pattern: (n: number) => string): string {
  let n = 1;
  while (zip.file(pattern(n)) !== null) n++;
  return pattern(n);
}

export async function writePivot(bytes: Uint8Array, pivot: FixturePivot): Promise<Uint8Array> {
  if (pivot.rows.length !== 1 || pivot.columns.length > 1 || (pivot.columns.length === 1 && pivot.values.length !== 1)) {
    throw new Error("writePivot: one Rows field, at most one Columns field (then one data field)");
  }
  const name = pivot.name ?? "PivotTable1";
  const fieldIndex = (field: string) => {
    const index = pivot.headers.findIndex((header) => upper(header) === upper(field));
    if (index === -1) throw new Error(`writePivot: no field ${field}`);
    return index;
  };
  const rowField = fieldIndex(pivot.rows[0]);
  const onAxis = new Set<number>([rowField, ...pivot.columns.map(fieldIndex), ...pivot.filters.map((filter) => fieldIndex(filter.field)), ...Object.keys(pivot.hidden ?? {}).map(fieldIndex)]);
  if (pivot.slicer !== undefined) onAxis.add(fieldIndex(pivot.slicer.field));
  /** Per field, whether its values are numbers (`<n>` items). */
  const numeric = pivot.headers.map((_, f) => pivot.records.some((record) => typeof record[f] === "number"));
  // Cache shared items: text fields and fields on an axis, first appearance over every record (labels as text).
  const shared = pivot.headers.map((_, f) => {
    if (numeric[f] && !onAxis.has(f)) return null;
    const seen: string[] = [];
    for (const value of pivot.records.map((record) => String(record[f]))) if (!seen.some((s) => upper(s) === upper(value))) seen.push(value);
    return seen;
  });
  const colField = pivot.columns.length === 1 ? fieldIndex(pivot.columns[0]) : null;
  const dataFields = pivot.values.map((value) => ({ ...value, fld: fieldIndex(value.field), caption: `${CAPTION[value.aggregation]} of ${pivot.headers[fieldIndex(value.field)]}` }));
  const hidden = new Map<number, Set<string>>();
  for (const [field, items] of Object.entries(pivot.hidden ?? {})) hidden.set(fieldIndex(field), new Set(items.map(upper)));
  if (pivot.slicer !== undefined) {
    const f = fieldIndex(pivot.slicer.field);
    const selected = new Set(pivot.slicer.selected.map(upper));
    hidden.set(f, new Set((shared[f] ?? []).filter((item) => !selected.has(upper(item))).map(upper)));
  }
  const pages = pivot.filters.map((filter) => ({ fld: fieldIndex(filter.field), item: filter.item }));

  // Records the PivotTable shows: page items and hidden items filtered out.
  const visible = pivot.records.filter(
    (record) =>
      pages.every((page) => page.item === undefined || upper(record[page.fld]) === upper(page.item)) &&
      [...hidden].every(([f, items]) => !items.has(upper(record[f]))),
  );
  /** Display order (A to Z) of a field's items, as shared indices. */
  const displayOrder = (f: number) => (shared[f] ?? []).map((label, index) => ({ label, index })).sort((a, b) => byLabel(a.label, b.label));
  const shown = (f: number) => displayOrder(f).filter((item) => visible.some((record) => upper(record[f]) === upper(item.label)));
  const rowItems = shown(rowField);
  const colItems = colField === null ? [] : shown(colField);

  // ---- layout and cells
  const top = Number(/\d+$/.exec(pivot.anchor)![0]);
  const left = columnIndex(/^[A-Z]+/.exec(pivot.anchor)![0]);
  const at = (column: number, row: number) => `${columnLetters(column)}${row}`;
  const cells: Record<string, FixtureCell> = {};
  const put = (column: number, row: number, value: string | number | null) => {
    if (value !== null) cells[at(column, row)] = typedValue(value);
  };
  pages.forEach((page, p) => {
    const row = top - 1 - pages.length + p;
    put(left, row, pivot.headers[page.fld]);
    put(left + 1, row, page.item ?? "(All)");
  });
  const valueAt = (records: readonly (readonly (string | number)[])[], d: number, row: string | null, column: string | null) => {
    const computed = aggregate(records.map((record) => record[dataFields[d].fld] as number), dataFields[d].aggregation);
    if (computed === null) return null;
    return row !== null && pivot.cellValue !== undefined ? pivot.cellValue({ row, column, data: d }, computed) : computed;
  };
  const ofRow = (label: string) => visible.filter((record) => upper(record[rowField]) === upper(label));
  // Excel sorts number items by value.
  if (numeric[rowField]) rowItems.sort((a, b) => Number(a.label) - Number(b.label));
  const ofColumn = (records: readonly (readonly (string | number)[])[], label: string) => records.filter((record) => upper(record[colField!]) === upper(label));

  let firstDataRow: number;
  let lastColumn: number;
  if (colField === null) {
    firstDataRow = 1;
    put(left, top, "Row Labels");
    dataFields.forEach((data, d) => put(left + 1 + d, top, data.caption));
    rowItems.forEach((item, r) => {
      put(left, top + 1 + r, numeric[rowField] ? Number(item.label) : item.label);
      dataFields.forEach((_, d) => put(left + 1 + d, top + 1 + r, valueAt(ofRow(item.label), d, item.label, null)));
    });
    put(left, top + 1 + rowItems.length, "Grand Total");
    dataFields.forEach((_, d) => put(left + 1 + d, top + 1 + rowItems.length, valueAt(visible, d, null, null)));
    lastColumn = left + dataFields.length;
  } else {
    firstDataRow = 2;
    put(left, top, dataFields[0].caption);
    put(left + 1, top, "Column Labels");
    put(left, top + 1, "Row Labels");
    colItems.forEach((item, c) => put(left + 1 + c, top + 1, item.label));
    put(left + 1 + colItems.length, top + 1, "Grand Total");
    rowItems.forEach((item, r) => {
      const row = top + 2 + r;
      put(left, row, numeric[rowField] ? Number(item.label) : item.label);
      colItems.forEach((column, c) => put(left + 1 + c, row, valueAt(ofColumn(ofRow(item.label), column.label), 0, item.label, column.label)));
      put(left + 1 + colItems.length, row, valueAt(ofRow(item.label), 0, null, null));
    });
    const total = top + 2 + rowItems.length;
    put(left, total, "Grand Total");
    colItems.forEach((column, c) => put(left + 1 + c, total, valueAt(ofColumn(visible, column.label), 0, null, null)));
    put(left + 1 + colItems.length, total, valueAt(visible, 0, null, null));
    lastColumn = left + 1 + colItems.length;
  }
  const lastRow = top + firstDataRow + rowItems.length;
  const ref = `${pivot.anchor}:${at(lastColumn, lastRow)}`;

  // ---- parts
  const zip = await JSZip.loadAsync(await writeFormulaCells(bytes, pivot.sheet, cells));
  const sheetPart = (await readSheetParts(zip)).get(pivot.sheet);
  if (sheetPart === undefined) throw new Error(`writePivot: no sheet ${pivot.sheet}`);
  const workbook = await zip.file("xl/workbook.xml")!.async("string");
  const sheetId = new RegExp(`<sheet\\b[^>]*name="${esc(pivot.sheet)}"[^>]*sheetId="(\\d+)"`).exec(workbook)?.[1] ?? new RegExp(`<sheet\\b[^>]*sheetId="(\\d+)"[^>]*name="${esc(pivot.sheet)}"`).exec(workbook)?.[1];

  const cachePart = nextPart(zip, (n) => `xl/pivotCache/pivotCacheDefinition${n}.xml`);
  const cacheFields = pivot.headers
    .map((header, f) => {
      const items = shared[f];
      if (items === null) {
        const numbers = pivot.records.map((record) => record[f] as number);
        return `<cacheField name="${esc(header)}" numFmtId="0"><sharedItems containsSemiMixedTypes="0" containsString="0" containsNumber="1" containsInteger="1" minValue="${Math.min(...numbers)}" maxValue="${Math.max(...numbers)}"/></cacheField>`;
      }
      const kind = numeric[f] ? "n" : "s";
      return `<cacheField name="${esc(header)}" numFmtId="0"><sharedItems count="${items.length}">${items.map((item) => `<${kind} v="${esc(item)}"/>`).join("")}</sharedItems></cacheField>`;
    })
    .join("");
  zip.file(
    cachePart,
    `${XML_HEAD}<pivotCacheDefinition xmlns="${MAIN_NS}" xmlns:r="${R_NS}" refreshedBy="Fixture" createdVersion="8" refreshedVersion="8" minRefreshableVersion="3" recordCount="${pivot.records.length}">${pivot.connection === undefined ? `<cacheSource type="worksheet"><worksheetSource ref="${pivot.source.ref}" sheet="${esc(pivot.source.sheet)}"/></cacheSource>` : '<cacheSource type="external" connectionId="1"/>'}<cacheFields count="${pivot.headers.length}">${cacheFields}</cacheFields></pivotCacheDefinition>`,
  );
  await addOverride(zip, cachePart, "application/vnd.openxmlformats-officedocument.spreadsheetml.pivotCacheDefinition+xml");
  if (pivot.connection !== undefined) {
    if (zip.file("xl/connections.xml") !== null) throw new Error("writePivot: one connection per workbook");
    const source = esc(pivot.connection.path);
    zip.file(
      "xl/connections.xml",
      `${XML_HEAD}<connections xmlns="${MAIN_NS}"><connection id="1" sourceFile="${source}" keepAlive="1" name="sumber" type="5" refreshedVersion="8" background="1"><dbPr connection="Provider=Microsoft.ACE.OLEDB.12.0;User ID=Admin;Data Source=${source};Mode=Share Deny Write;Extended Properties=&quot;HDR=YES;&quot;" command="${esc(pivot.connection.sheet)}$" commandType="3"/></connection></connections>`,
    );
    await addOverride(zip, "xl/connections.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.connections+xml");
    await addRelationship(zip, "xl/workbook.xml", `${REL}/connections`, "xl/connections.xml", "rIdCn");
  }
  const cacheRel = await addRelationship(zip, "xl/workbook.xml", `${REL}/pivotCacheDefinition`, cachePart, "rIdPc");
  const cacheId = 10 + Number(/\d+/.exec(path.posix.basename(cachePart))![0]);
  const pivotCaches = `<pivotCaches><pivotCache cacheId="${cacheId}" r:id="${cacheRel}"/></pivotCaches>`;
  const withR = workbook.includes(`xmlns:r="${R_NS}"`) ? workbook : workbook.replace("<workbook ", `<workbook xmlns:r="${R_NS}" `);
  zip.file("xl/workbook.xml", withR.includes("<extLst") ? withR.replace("<extLst", `${pivotCaches}<extLst`) : withR.replace("</workbook>", `${pivotCaches}</workbook>`));

  const pivotPart = nextPart(zip, (n) => `xl/pivotTables/pivotTable${n}.xml`);
  const fieldsWithItems = new Set<number>([rowField, ...(colField === null ? [] : [colField]), ...pages.map((page) => page.fld), ...hidden.keys()]);
  const pivotFields = pivot.headers
    .map((_, f) => {
      const attrs = [f === rowField ? 'axis="axisRow"' : f === colField ? 'axis="axisCol"' : pages.some((page) => page.fld === f) ? 'axis="axisPage"' : "", dataFields.some((d) => d.fld === f) ? 'dataField="1"' : "", 'showAll="0"']
        .filter(Boolean)
        .join(" ");
      if (!fieldsWithItems.has(f) || shared[f] === null) return `<pivotField ${attrs}/>`;
      const items = displayOrder(f).map((item) => `<item${hidden.get(f)?.has(upper(item.label)) ? ' h="1"' : ""} x="${item.index}"/>`);
      return `<pivotField ${attrs}><items count="${items.length + 1}">${items.join("")}<item t="default"/></items></pivotField>`;
    })
    .join("");
  const displayIndex = (f: number, label: string) => displayOrder(f).findIndex((item) => upper(item.label) === upper(label));
  const rowItemsXml = `<rowItems count="${rowItems.length + 1}">${rowItems.map((item) => `<i>${x(displayIndex(rowField, item.label))}</i>`).join("")}<i t="grand"><x/></i></rowItems>`;
  let colXml: string;
  if (colField !== null) {
    colXml = `<colFields count="1"><field x="${colField}"/></colFields><colItems count="${colItems.length + 1}">${colItems.map((item) => `<i>${x(displayIndex(colField, item.label))}</i>`).join("")}<i t="grand"><x/></i></colItems>`;
  } else if (dataFields.length > 1) {
    colXml = `<colFields count="1"><field x="-2"/></colFields><colItems count="${dataFields.length}">${dataFields.map((_, d) => (d === 0 ? "<i><x/></i>" : `<i i="${d}">${x(d)}</i>`)).join("")}</colItems>`;
  } else {
    colXml = '<colItems count="1"><i/></colItems>';
  }
  const pageXml =
    pages.length === 0
      ? ""
      : `<pageFields count="${pages.length}">${pages.map((page) => `<pageField fld="${page.fld}"${page.item === undefined ? "" : ` item="${displayIndex(page.fld, page.item)}"`} hier="-1"/>`).join("")}</pageFields>`;
  const dataXml = `<dataFields count="${dataFields.length}">${dataFields
    .map((d) => `<dataField name="${esc(d.caption)}" fld="${d.fld}"${d.aggregation === "sum" ? "" : ` subtotal="${d.aggregation}"`} baseField="0" baseItem="0"/>`)
    .join("")}</dataFields>`;
  zip.file(
    pivotPart,
    `${XML_HEAD}<pivotTableDefinition xmlns="${MAIN_NS}" name="${esc(name)}" cacheId="${cacheId}" applyNumberFormats="0" applyBorderFormats="0" applyFontFormats="0" applyPatternFormats="0" applyAlignmentFormats="0" applyWidthHeightFormats="1" dataCaption="Values" updatedVersion="8" minRefreshableVersion="3" useAutoFormatting="1" itemPrintTitles="1" createdVersion="8" indent="0" outline="1" outlineData="1" multipleFieldFilters="0">` +
      `<location ref="${ref}" firstHeaderRow="1" firstDataRow="${firstDataRow}" firstDataCol="1"${pages.length > 0 ? ` rowPageCount="${pages.length}" colPageCount="1"` : ""}/>` +
      `<pivotFields count="${pivot.headers.length}">${pivotFields}</pivotFields><rowFields count="1"><field x="${rowField}"/></rowFields>${rowItemsXml}${colXml}${pageXml}${dataXml}` +
      '<pivotTableStyleInfo name="PivotStyleLight16" showRowHeaders="1" showColHeaders="1" showRowStripes="0" showColStripes="0" showLastColumn="1"/></pivotTableDefinition>',
  );
  await addOverride(zip, pivotPart, "application/vnd.openxmlformats-officedocument.spreadsheetml.pivotTable+xml");
  await addRelationship(zip, pivotPart, `${REL}/pivotCacheDefinition`, cachePart, "rId");
  await addRelationship(zip, sheetPart, `${REL}/pivotTable`, pivotPart, "rIdPv");

  if (pivot.chart !== undefined) {
    const chartPart = nextPart(zip, (n) => `xl/charts/chart${n}.xml`);
    const plot =
      pivot.chart.type === "line"
        ? `<c:lineChart><c:grouping val="${pivot.chart.grouping ?? "standard"}"/><c:varyColors val="0"/></c:lineChart>`
        : `<c:barChart><c:barDir val="${pivot.chart.type}"/><c:grouping val="${pivot.chart.grouping ?? "clustered"}"/><c:varyColors val="0"/></c:barChart>`;
    zip.file(
      chartPart,
      `${XML_HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${R_NS}"><c:date1904 val="0"/><c:lang val="en-US"/><c:pivotSource><c:name>[fixture.xlsm]${esc(pivot.sheet)}!${esc(name)}</c:name><c:fmtId val="0"/></c:pivotSource><c:chart><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${plot}</c:plotArea><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`,
    );
    await addOverride(zip, chartPart, "application/vnd.openxmlformats-officedocument.drawingml.chart+xml");
  }

  if (pivot.slicer !== undefined) {
    const f = fieldIndex(pivot.slicer.field);
    const selected = new Set(pivot.slicer.selected.map(upper));
    const slicerPart = nextPart(zip, (n) => `xl/slicerCaches/slicerCache${n}.xml`);
    const items = displayOrder(f).map((item) => `<i x="${item.index}"${selected.has(upper(item.label)) ? ' s="1"' : ""}/>`);
    zip.file(
      slicerPart,
      `${XML_HEAD}<slicerCacheDefinition xmlns="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main" xmlns:x="${MAIN_NS}" name="Slicer_${esc(pivot.headers[f].replace(/\W/g, "_"))}" sourceName="${esc(pivot.headers[f])}"><pivotTables><pivotTable tabId="${sheetId ?? "0"}" name="${esc(name)}"/></pivotTables><data><tabular pivotCacheId="${cacheId}"><items count="${items.length}">${items.join("")}</items></tabular></data></slicerCacheDefinition>`,
    );
    await addOverride(zip, slicerPart, "application/vnd.ms-excel.slicerCache+xml");
    await addRelationship(zip, "xl/workbook.xml", "http://schemas.microsoft.com/office/2007/relationships/slicerCache", slicerPart, "rIdSc");
  }

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
