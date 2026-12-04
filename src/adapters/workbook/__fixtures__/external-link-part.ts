import JSZip from "jszip";

/**
 * Test only: adds external links to a workbook as Excel 2021 saves them (the
 * spike file `spike-6-1/link.xlsm`): per link `xl/externalLinks/externalLinkN.xml`
 * (`externalBook` with its sheet names and cached cells), its rels part (the
 * path relative to the saved file, plus the absolute path as an alternate
 * URL), a workbook relationship, the content type and
 * `<externalReferences>` in `xl/workbook.xml`. Formulas then write the n-th
 * link as `[n]` (`[1]Sumber!E2`): write them with `writeFormulaCells`.
 */

export interface FixtureExternalLink {
  /** The target as the rels part saves it, relative to the saved file (`sumber-l08-p1.xlsx`, `../arsip/sumber.xlsx`). */
  target: string;
  /** The absolute path Excel also keeps (`C:\Users\…\sumber-l08-p1.xlsx`); absent: none. */
  absolute?: string;
  sheets: readonly string[];
  /** Cached cells of the first sheet (`E2` → 120). */
  cached?: Readonly<Record<string, string | number>>;
}

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const RELS_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function cachedXml(cells: Readonly<Record<string, string | number>>): string {
  const rows = new Map<number, string[]>();
  for (const [ref, value] of Object.entries(cells)) {
    const row = Number(/\d+$/.exec(ref)![0]);
    const xml = typeof value === "number" ? `<cell r="${ref}"><v>${value}</v></cell>` : `<cell r="${ref}" t="str"><v>${esc(value)}</v></cell>`;
    rows.set(row, [...(rows.get(row) ?? []), xml]);
  }
  return [...rows.keys()]
    .sort((a, b) => a - b)
    .map((row) => `<row r="${row}">${rows.get(row)!.join("")}</row>`)
    .join("");
}

export async function writeExternalLinks(bytes: Uint8Array, links: readonly FixtureExternalLink[]): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  let workbook = await zip.file("xl/workbook.xml")!.async("string");
  let workbookRels = await zip.file("xl/_rels/workbook.xml.rels")!.async("string");
  let types = await zip.file("[Content_Types].xml")!.async("string");
  const references: string[] = [];
  links.forEach((link, i) => {
    const n = i + 1;
    const part = `xl/externalLinks/externalLink${n}.xml`;
    const alternate = link.absolute === undefined ? "" : `<xxl21:alternateUrls><xxl21:absoluteUrl r:id="rId2"/></xxl21:alternateUrls>`;
    zip.file(
      part,
      `${XML_HEAD}<externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x14 xxl21" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main" xmlns:xxl21="http://schemas.microsoft.com/office/spreadsheetml/2021/extlinks2021"><externalBook xmlns:r="${R_NS}" r:id="rId1">${alternate}<sheetNames>${link.sheets.map((sheet) => `<sheetName val="${esc(sheet)}"/>`).join("")}</sheetNames><sheetDataSet><sheetData sheetId="0">${cachedXml(link.cached ?? {})}</sheetData></sheetDataSet></externalBook></externalLink>`,
    );
    const absolute = link.absolute === undefined ? "" : `<Relationship Id="rId2" Type="${REL}/externalLinkPath" Target="${esc(`file:///${link.absolute}`)}" TargetMode="External"/>`;
    zip.file(`xl/externalLinks/_rels/externalLink${n}.xml.rels`, `${XML_HEAD}<Relationships xmlns="${RELS_NS}">${absolute}<Relationship Id="rId1" Type="${REL}/externalLinkPath" Target="${esc(link.target)}" TargetMode="External"/></Relationships>`);
    types = types.replace("</Types>", `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml"/></Types>`);
    const id = `rIdX${n}`;
    workbookRels = workbookRels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${id}" Type="${REL}/externalLink" Target="externalLinks/externalLink${n}.xml"/></Relationships>`);
    references.push(`<externalReference r:id="${id}"/>`);
  });
  if (!workbook.includes(`xmlns:r="${R_NS}"`)) workbook = workbook.replace("<workbook ", `<workbook xmlns:r="${R_NS}" `);
  // <externalReferences> comes right after <sheets> (before definedNames, calcPr, pivotCaches).
  workbook = workbook.replace("</sheets>", `</sheets><externalReferences>${references.join("")}</externalReferences>`);
  zip.file("xl/workbook.xml", workbook);
  zip.file("xl/_rels/workbook.xml.rels", workbookRels);
  zip.file("[Content_Types].xml", types);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

/** `bytes` with the cells of `columns` (`A`–`F`) removed from `sheet`: the data cut into the source file. */
export async function removeColumns(bytes: Uint8Array, sheetPart: string, columns: RegExp): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  const xml = await zip.file(sheetPart)!.async("string");
  const out = xml.replace(/<c\b[^>]*?\br="([A-Z]+)\d+"[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g, (cell, column: string) => (columns.test(column) ? "" : cell));
  zip.file(sheetPart, out.replace(/<row\b[^>]*?>\s*<\/row>/g, ""));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
