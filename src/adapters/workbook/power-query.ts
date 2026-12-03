import JSZip from "jszip";

/**
 * Power Query in a saved workbook (spike 6.1): Excel keeps every query of the
 * workbook in one custom XML part (`customXml/itemN.xml`) whose root is
 * `<DataMashup xmlns="http://schemas.microsoft.com/DataMashup">`. Its text is
 * base64; decoded, it starts with a 4-byte version (0) and a 4-byte
 * little-endian length, followed by that many bytes of a zip (the "package
 * parts") holding `Formulas/Section1.m`: the M document of every query.
 *
 * Everything here is parsed defensively: anything unexpected gives `null`
 * (no readable query), never a throw, and the inner zip is held to its own
 * entry and size limits.
 */

/** The M document's path inside the package parts. */
export const SECTION_PART = "Formulas/Section1.m";
/** Most bytes of the decoded package parts, and of the M document, read (4 MiB each). */
export const MAX_MASHUP_BYTES = 4 * 1024 * 1024;
/** Most entries the package parts zip may hold. */
export const MAX_MASHUP_ENTRIES = 64;

const DATA_MASHUP_RE = /<(?:[A-Za-z_][\w.-]*:)?DataMashup\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z_][\w.-]*:)?DataMashup>/;

/** Text of a custom XML part: UTF-16 (LE or BE, with BOM) as Excel writes DataMashup, else UTF-8. */
export function decodeXmlText(bytes: Uint8Array): string {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  // BOM-less UTF-16: '<' followed (LE) or preceded (BE) by a zero byte.
  if (bytes.length >= 2 && bytes[0] === 0x3c && bytes[1] === 0) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes.length >= 2 && bytes[0] === 0 && bytes[1] === 0x3c) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder("utf-8").decode(bytes);
}

/** Whether a custom XML part's text is a DataMashup. */
export function isDataMashup(xml: string): boolean {
  return DATA_MASHUP_RE.test(xml);
}

/**
 * The M document of a DataMashup part's text, or `null` when the text is not
 * a DataMashup, the base64 or header is malformed, the package parts are not
 * a readable zip within the limits, or it has no `Formulas/Section1.m`.
 */
export async function readMashupSection(xml: string): Promise<string | null> {
  const match = DATA_MASHUP_RE.exec(xml);
  if (match === null) return null;
  const base64 = match[1].replace(/\s+/g, "");
  if (base64 === "" || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length > (MAX_MASHUP_BYTES * 4) / 3 + 16) return null;
  const decoded = Buffer.from(base64, "base64");
  if (decoded.length < 8) return null;
  const view = new DataView(decoded.buffer, decoded.byteOffset, decoded.byteLength);
  const length = view.getUint32(4, true);
  if (length === 0 || length > decoded.length - 8 || length > MAX_MASHUP_BYTES) return null;
  try {
    const zip = await JSZip.loadAsync(decoded.subarray(8, 8 + length));
    if (Object.keys(zip.files).length > MAX_MASHUP_ENTRIES) return null;
    const section = zip.file(SECTION_PART);
    if (section === null) return null;
    const bytes = await boundedBytes(section, MAX_MASHUP_BYTES);
    if (bytes === null) return null;
    const text = new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, "");
    return text.trim() === "" ? null : text;
  } catch {
    return null;
  }
}

/** JSZip's chunked inflate stream (as in `read.ts`); untyped in its .d.ts. */
interface InternalStreamSource {
  internalStream(type: "uint8array"): {
    on(event: "data", listener: (chunk: Uint8Array) => void): unknown;
    on(event: "error", listener: (error: Error) => void): unknown;
    on(event: "end", listener: () => void): unknown;
    pause(): unknown;
    resume(): unknown;
  };
}

/** A zip entry inflated chunk by chunk, `null` once it passes `limit` bytes (a declared size is never trusted) or fails. */
function boundedBytes(file: JSZip.JSZipObject, limit: number): Promise<Uint8Array | null> {
  return new Promise((resolve) => {
    const chunks: Uint8Array[] = [];
    let total = 0;
    let settled = false;
    const stream = (file as unknown as InternalStreamSource).internalStream("uint8array");
    stream.on("data", (chunk: Uint8Array) => {
      if (settled) return;
      total += chunk.length;
      if (total > limit) {
        settled = true;
        stream.pause();
        resolve(null);
        return;
      }
      chunks.push(chunk);
    });
    stream.on("error", () => {
      if (settled) return;
      settled = true;
      resolve(null);
    });
    stream.on("end", () => {
      if (settled) return;
      settled = true;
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
