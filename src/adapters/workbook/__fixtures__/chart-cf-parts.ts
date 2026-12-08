import JSZip from "jszip";
import path from "node:path";
import { readSheetParts } from "../template-patch";

/**
 * Test only: adds charts and conditional formatting to a sheet as Excel 2021
 * saves them (modeled on the spike file `spike-6-1/chart-cf.xlsm`):
 *
 * - `writeChart`: `xl/charts/chartN.xml` (one plot, one series with its
 *   `c:val/c:numRef/c:f` and `c:cat/c:strRef/c:f`), a new
 *   `xl/drawings/drawingN.xml` with a `twoCellAnchor` graphic frame that
 *   points to the chart, their content types, the drawing's rels, the sheet's
 *   relationship and `<drawing r:id>` in the sheet. One drawing per call
 *   (the sheet must have none yet: the exam's Data sheet has none).
 * - `writeConditionalFormats`: `<conditionalFormatting sqref>` blocks with
 *   their `cfRule`s after `<sheetData>` (and its siblings before
 *   `pageMargins`), as ECMA-376 orders them; a Data Bars rule also gets the
 *   `x14` copy Excel 2010+ writes in the sheet's `extLst`.
 */

export interface FixtureChart {
  /** `line`, or a bar chart's direction (`column`, `bar`). */
  type: "line" | "column" | "bar";
  /** The series' values formula as Excel writes it (`Data!$I$2:$I$7`). */
  values: string;
  /** The categories formula (`Data!$H$2:$H$7`); none when absent. */
  categories?: string;
  /** The series name cell (`Data!$I$1`). */
  name?: string;
}

export type FixtureRule =
  | { type: "cellIs"; operator: string; formula: string }
  | { type: "dataBar" }
  | { type: "colorScale" };

export interface FixtureConditionalFormat {
  /** As Excel writes it: no `$`, space-separated ranges (`C2:C17`). */
  sqref: string;
  rules: readonly FixtureRule[];
}

const RELS_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
const DRAWING_TYPE = "application/vnd.openxmlformats-officedocument.drawing+xml";
const CHART_TYPE = "application/vnd.openxmlformats-officedocument.drawingml.chart+xml";

async function addOverride(zip: JSZip, part: string, contentType: string) {
  const types = await zip.file("[Content_Types].xml")!.async("string");
  zip.file("[Content_Types].xml", types.replace("</Types>", `<Override PartName="/${part}" ContentType="${contentType}"/></Types>`));
}

async function addRelationship(zip: JSZip, part: string, type: string, target: string): Promise<string> {
  const relsPart = path.posix.join(path.posix.dirname(part), "_rels", `${path.posix.basename(part)}.rels`);
  const existing = zip.file(relsPart);
  const rels = existing === null ? `${XML_HEAD}<Relationships xmlns="${RELS_NS}"></Relationships>` : await existing.async("string");
  let id = 1;
  while (rels.includes(`Id="rIdC${id}"`)) id++;
  const rId = `rIdC${id}`;
  const relative = path.posix.relative(path.posix.dirname(part), target);
  zip.file(relsPart, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="${R_NS}/${type}" Target="${relative}"/></Relationships>`));
  return rId;
}

const nextPart = (zip: JSZip, folder: string, stem: string) => {
  let n = 1;
  while (zip.file(`xl/${folder}/${stem}${n}.xml`) !== null) n++;
  return `xl/${folder}/${stem}${n}.xml`;
};

/** Inserts `block` before the first of `before` present in the sheet XML, else before `</worksheet>`. */
function insertBefore(sheet: string, block: string, before: readonly string[]): string {
  const positions = before.map((tag) => sheet.search(new RegExp(`<${tag}[\\s/>]`))).filter((at) => at >= 0);
  const at = positions.length === 0 ? sheet.lastIndexOf("</worksheet>") : Math.min(...positions);
  return sheet.slice(0, at) + block + sheet.slice(at);
}

function chartXml(chart: FixtureChart): string {
  const plot = chart.type === "line" ? "lineChart" : "barChart";
  const head = chart.type === "line" ? '<c:grouping val="standard"/>' : `<c:barDir val="${chart.type === "bar" ? "bar" : "col"}"/><c:grouping val="clustered"/>`;
  const tx = chart.name === undefined ? "" : `<c:tx><c:strRef><c:f>${chart.name}</c:f></c:strRef></c:tx>`;
  const cat = chart.categories === undefined ? "" : `<c:cat><c:strRef><c:f>${chart.categories}</c:f></c:strRef></c:cat>`;
  return (
    `${XML_HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${R_NS}">` +
    '<c:date1904 val="0"/><c:lang val="en-US"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>' +
    `<c:${plot}>${head}<c:varyColors val="0"/><c:ser><c:idx val="0"/><c:order val="0"/>${tx}${cat}<c:val><c:numRef><c:f>${chart.values}</c:f></c:numRef></c:val></c:ser>` +
    `<c:axId val="1"/><c:axId val="2"/></c:${plot}>` +
    '<c:catAx><c:axId val="1"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:crossAx val="2"/></c:catAx>' +
    '<c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:crossAx val="1"/></c:valAx>' +
    '</c:plotArea><c:plotVisOnly val="1"/></c:chart></c:chartSpace>'
  );
}

function drawingXml(rId: string): string {
  return (
    `${XML_HEAD}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
    '<xdr:twoCellAnchor><xdr:from><xdr:col>10</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>3</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>' +
    '<xdr:to><xdr:col>17</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>18</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>' +
    '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Chart 1"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr>' +
    '<xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">' +
    `<c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${R_NS}" r:id="${rId}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`
  );
}

export async function writeChart(bytes: Uint8Array, sheetName: string, chart: FixtureChart): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  const sheetPart = (await readSheetParts(zip)).get(sheetName);
  if (sheetPart === undefined) throw new Error(`writeChart: no sheet ${sheetName}`);
  const sheet = await zip.file(sheetPart)!.async("string");
  if (/<drawing[\s/>]/.test(sheet)) throw new Error(`writeChart: sheet ${sheetName} already has a drawing`);

  const chartPart = nextPart(zip, "charts", "chart");
  zip.file(chartPart, chartXml(chart));
  await addOverride(zip, chartPart, CHART_TYPE);
  const drawingPart = nextPart(zip, "drawings", "drawing");
  const chartRel = await addRelationship(zip, drawingPart, "chart", chartPart);
  zip.file(drawingPart, drawingXml(chartRel));
  await addOverride(zip, drawingPart, DRAWING_TYPE);
  const drawingRel = await addRelationship(zip, sheetPart, "drawing", drawingPart);
  zip.file(sheetPart, insertBefore(sheet, `<drawing xmlns:r="${R_NS}" r:id="${drawingRel}"/>`, ["legacyDrawing", "legacyDrawingHF", "picture", "oleObjects", "controls", "webPublishItems", "tableParts", "extLst"]));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

const DATA_BAR_GUID = (n: number) => `{2060AD34-42A0-4AE2-AA95-DA01369F${String(n).padStart(4, "0")}}`;

export async function writeConditionalFormats(bytes: Uint8Array, sheetName: string, formats: readonly FixtureConditionalFormat[]): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  const sheetPart = (await readSheetParts(zip)).get(sheetName);
  if (sheetPart === undefined) throw new Error(`writeConditionalFormats: no sheet ${sheetName}`);
  let sheet = await zip.file(sheetPart)!.async("string");
  const sheetHasExtLst = /<extLst[\s>]/.test(sheet);
  let priority = 1;
  const x14: string[] = [];
  const blocks = formats.map((format) => {
    const rules = format.rules.map((rule) => {
      const p = priority++;
      if (rule.type === "cellIs") return `<cfRule type="cellIs" dxfId="0" priority="${p}" operator="${rule.operator}"><formula>${rule.formula}</formula></cfRule>`;
      if (rule.type === "colorScale") return `<cfRule type="colorScale" priority="${p}"><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="FFF8696B"/><color rgb="FF63BE7B"/></colorScale></cfRule>`;
      const id = DATA_BAR_GUID(p);
      x14.push(
        `<x14:conditionalFormatting xmlns:xm="http://schemas.microsoft.com/office/excel/2006/main"><x14:cfRule type="dataBar" id="${id}"><x14:dataBar minLength="0" maxLength="100"><x14:cfvo type="autoMin"/><x14:cfvo type="autoMax"/></x14:dataBar></x14:cfRule><xm:sqref>${format.sqref}</xm:sqref></x14:conditionalFormatting>`,
      );
      return `<cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF638EC6"/></dataBar><extLst><ext uri="{B025F937-C7B1-47D3-B67F-A62EFF666E3E}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:id>${id}</x14:id></ext></extLst></cfRule>`;
    });
    return `<conditionalFormatting sqref="${format.sqref}">${rules.join("")}</conditionalFormatting>`;
  });
  sheet = insertBefore(sheet, blocks.join(""), ["dataValidations", "hyperlinks", "printOptions", "pageMargins", "pageSetup", "headerFooter", "drawing", "legacyDrawing", "tableParts", "extLst"]);
  if (x14.length > 0) {
    if (sheetHasExtLst) throw new Error("writeConditionalFormats: the sheet already has an extLst");
    sheet = sheet.replace(
      "</worksheet>",
      `<extLst><ext uri="{78C0D931-6437-407d-A8EE-F0AAD7539E65}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:conditionalFormattings>${x14.join("")}</x14:conditionalFormattings></ext></extLst></worksheet>`,
    );
  }
  zip.file(sheetPart, sheet);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
