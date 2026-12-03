import JSZip from "jszip";

/**
 * Test only: writes a Power Query DataMashup into a workbook as Excel 2021
 * saves one (spike 6.1 `powerquery.xlsm`): `customXml/item1.xml` in UTF-16LE
 * with a BOM, its text the base64 of a 4-byte version (0), a 4-byte
 * little-endian length and the package parts zip holding
 * `Formulas/Section1.m`. Only what the reader looks at: no itemProps, no
 * connections or queryTables parts.
 */

/** The base64 DataMashup payload of an M document. */
export async function mashupPayload(m: string): Promise<string> {
  const parts = new JSZip();
  parts.file("[Content_Types].xml", '<?xml version="1.0" encoding="utf-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="m" ContentType="application/x-ms-m"/></Types>');
  parts.file("Formulas/Section1.m", m);
  const zip = await parts.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  const header = Buffer.alloc(8);
  header.writeUInt32LE(0, 0);
  header.writeUInt32LE(zip.length, 4);
  return Buffer.concat([header, Buffer.from(zip), Buffer.alloc(4)]).toString("base64");
}

/** The custom XML part's bytes (UTF-16LE with BOM) for `payload`. */
export function mashupXml(payload: string): Uint8Array {
  const xml = `<?xml version="1.0" encoding="utf-16"?><DataMashup xmlns="http://schemas.microsoft.com/DataMashup">${payload}</DataMashup>`;
  return Uint8Array.from(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, "utf16le")]));
}

/** `bytes` with a DataMashup part holding `m` (or the raw `xml` bytes given). */
export async function writeMashupPart(bytes: Uint8Array, m: string | { xml: Uint8Array }): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  zip.file("customXml/item1.xml", typeof m === "string" ? mashupXml(await mashupPayload(m)) : m.xml);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
