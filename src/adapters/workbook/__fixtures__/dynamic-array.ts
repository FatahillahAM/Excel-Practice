import JSZip from "jszip";
import { readSheetParts } from "../template-patch";

/**
 * Test only: marks array formulas written by `writeFormulaCells` as dynamic
 * arrays, the way Excel 2021 saves them (`<c … cm="1">` pointing at the
 * `XLDAPR` cell metadata in `xl/metadata.xml`, with its content type and
 * workbook relationship). Without the mark Excel opens a `<f t="array">` as a
 * legacy Ctrl+Shift+Enter array of fixed size; with it the formula spills
 * again after a recalculation (Ctrl+Alt+F9), which the prefilled files the
 * user opens in Excel depend on. Readers ignore `cm`, so grading is the same.
 * The metadata part is the one Excel 2021 writes (`s2-excel2021.xlsm`).
 */

export const DYNAMIC_ARRAY_METADATA =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xda="http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray">' +
  '<metadataTypes count="1"><metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1" cellMeta="1"/></metadataTypes>' +
  '<futureMetadata name="XLDAPR" count="1"><bk><extLst><ext uri="{bdbb8cdc-fa1e-496e-a857-3c3f30c029c3}"><xda:dynamicArrayProperties fDynamic="1" fCollapsed="0"/></ext></extLst></bk></futureMetadata>' +
  '<cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata></metadata>';

const METADATA_PART = "xl/metadata.xml";
const METADATA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml";
const METADATA_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata";

/** `bytes` with the cells `anchors` of `sheetName` marked `cm="1"` (each must exist and hold an array formula). */
export async function markDynamicArrays(bytes: Uint8Array, sheetName: string, anchors: readonly string[]): Promise<Uint8Array> {
  if (anchors.length === 0) return bytes;
  const zip = await JSZip.loadAsync(bytes);
  const part = (await readSheetParts(zip)).get(sheetName);
  if (part === undefined) throw new Error(`markDynamicArrays: no sheet ${sheetName}`);

  let sheet = await zip.file(part)!.async("string");
  for (const ref of anchors) {
    const cell = new RegExp(`<c r="${ref}"(?=[ >])([^>]*)>(<f t="array")`);
    if (!cell.test(sheet)) throw new Error(`markDynamicArrays: ${sheetName}!${ref} is not an array formula`);
    sheet = sheet.replace(cell, `<c r="${ref}"$1 cm="1">$2`);
  }
  zip.file(part, sheet);

  if (zip.file(METADATA_PART) === null) {
    zip.file(METADATA_PART, DYNAMIC_ARRAY_METADATA);
    const types = await zip.file("[Content_Types].xml")!.async("string");
    zip.file("[Content_Types].xml", types.replace("</Types>", `<Override PartName="/${METADATA_PART}" ContentType="${METADATA_TYPE}"/></Types>`));
    const relsPart = "xl/_rels/workbook.xml.rels";
    const rels = await zip.file(relsPart)!.async("string");
    const ids = new Set(Array.from(rels.matchAll(/Id="([^"]+)"/g), (m) => m[1]));
    let n = 1;
    while (ids.has(`rId${n}`)) n++;
    zip.file(relsPart, rels.replace("</Relationships>", `<Relationship Id="rId${n}" Type="${METADATA_REL}" Target="metadata.xml"/></Relationships>`));
  }
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
