import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { generateExamWorkbook } from "./generate";
import { mashupPayload, mashupXml, writeMashupPart } from "./__fixtures__/mashup-part";
import { decodeXmlText, readMashupSection } from "./power-query";
import { readWorkbook } from "./read";

const spike = (name: string) => fileURLToPath(new URL(`./__fixtures__/spike-6-1/${name}`, import.meta.url));
const blank = async () => (await generateExamWorkbook({ token: Buffer.from("power query reader test token 01", "utf8").toString("base64url"), serverUrl: "https://example.invalid", cells: { Instructions: { B2: "x", B4: "y" }, Data: { A1: "Kode" } } })).bytes;

describe("Power Query reader (spike 6.1 DataMashup)", () => {
  it("reads the M document of the Excel 2021 spike file", async () => {
    const reading = await readWorkbook(Uint8Array.from(await readFile(spike("powerquery.xlsm"))));
    expect(reading.powerQuery).toMatch(/^section Section1;/);
    for (const step of ["Text.Trim", "Text.Upper", "Text.Proper", "Table.Distinct"]) expect(reading.powerQuery).toContain(step);
  });

  it("a workbook without a query reads null", async () => {
    expect((await readWorkbook(Uint8Array.from(await readFile(spike("tanggal.xlsm"))))).powerQuery).toBeNull();
    expect((await readWorkbook(await blank())).powerQuery).toBeNull();
  });

  it("round-trips a written DataMashup", async () => {
    const m = 'section Section1;\nshared Q = Table.Distinct(Source);';
    expect((await readWorkbook(await writeMashupPart(await blank(), m))).powerQuery).toBe(m);
  });

  it("decodes BOM-less UTF-16 and skips an unreadable DataMashup for a later one", async () => {
    const m = "section Section1;\nshared Q = Text.Trim(x);";
    const xml = `<DataMashup xmlns="http://schemas.microsoft.com/DataMashup">${await mashupPayload(m)}</DataMashup>`;
    expect(decodeXmlText(Uint8Array.from(Buffer.from(xml, "utf16le")))).toBe(xml);
    expect(decodeXmlText(Uint8Array.from(Buffer.from(xml, "utf16le").swap16()))).toBe(xml);
    const zip = await JSZip.loadAsync(await blank());
    zip.file("customXml/item1.xml", mashupXml("AAAA"));
    zip.file("customXml/item2.xml", mashupXml(await mashupPayload(m)));
    expect((await readWorkbook(await zip.generateAsync({ type: "uint8array" }))).powerQuery).toBe(m);
  });

  it("malformed DataMashups read null, never throw", async () => {
    const good = await mashupPayload("section Section1;");
    const corrupt = [
      "not base64 !!",
      "AAAA",
      Buffer.concat([Buffer.alloc(4), Buffer.from([0xff, 0xff, 0xff, 0x7f]), Buffer.from("junk")]).toString("base64"),
      Buffer.concat([Buffer.alloc(4), Buffer.from([4, 0, 0, 0]), Buffer.from("junk")]).toString("base64"),
      good.slice(0, 40),
    ];
    for (const payload of corrupt) {
      expect(await readMashupSection(decodeXmlText(mashupXml(payload))), payload).toBeNull();
      expect((await readWorkbook(await writeMashupPart(await blank(), { xml: mashupXml(payload) }))).powerQuery).toBeNull();
    }
    expect(await readMashupSection("<Other>abc</Other>")).toBeNull();
  });
});
