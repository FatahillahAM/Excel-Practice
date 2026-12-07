import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { fileNameOf, readCacheSource, readConnections } from "./external";
import { generateExamWorkbook } from "./generate";
import { readWorkbook } from "./read";

const spike = (name: string) => fileURLToPath(new URL(`./__fixtures__/spike-6-1/${name}`, import.meta.url));
const blank = async () =>
  (await generateExamWorkbook({ token: Buffer.from("external link reader test token1", "utf8").toString("base64url"), serverUrl: "https://example.invalid", cells: { Instructions: { B2: "x", B4: "y" }, Data: { A1: "Kode" } } })).bytes;

describe("external link reader (spike 6.1 link.xlsm)", () => {
  it("reads the link's file name (never its folder), its sheets, and keeps the [1] formulas and cached values", async () => {
    const reading = await readWorkbook(Uint8Array.from(await readFile(spike("link.xlsm"))));
    expect(reading.externalLinks).toEqual([{ index: 1, file: "sumber.xlsx", sheets: ["Sumber"] }]);
    const b2 = reading.sheets.Data.B2;
    expect(b2.formula).toBe("SUMIFS([1]SUMBER!$D:$D,[1]SUMBER!$B:$B,A2)");
    expect(b2.value).toBe(4736);
  });

  it("reads the PivotTable's external source: the connection's file name", async () => {
    const reading = await readWorkbook(Uint8Array.from(await readFile(spike("link.xlsm"))));
    expect(reading.pivots?.tables).toHaveLength(1);
    expect(reading.pivots?.tables[0].source).toEqual({ kind: "external", file: "sumber.xlsx" });
  });

  it("a workbook without links reads none; a PivotTable from its own range is a worksheet source without a file", async () => {
    expect((await readWorkbook(await blank())).externalLinks).toEqual([]);
    const pivot = await readWorkbook(Uint8Array.from(await readFile(spike("pivot.xlsm"))));
    expect(pivot.externalLinks).toEqual([]);
    expect(pivot.pivots?.tables[0].source).toEqual({ kind: "worksheet", file: null });
  });

  it("a link part that is missing keeps its index without a file", async () => {
    const zip = await JSZip.loadAsync(await readFile(spike("link.xlsm")));
    zip.remove("xl/externalLinks/externalLink1.xml");
    const reading = await readWorkbook(await zip.generateAsync({ type: "uint8array" }));
    expect(reading.externalLinks).toEqual([{ index: 1, file: null, sheets: [] }]);
  });

  it("fileNameOf keeps only the basename of relative, absolute, URL and UNC targets", () => {
    expect(fileNameOf("sumber-l08-p1.xlsx")).toBe("sumber-l08-p1.xlsx");
    expect(fileNameOf("file:///C:\\Users\\someone\\Downloads\\sumber-l08-p1.xlsx")).toBe("sumber-l08-p1.xlsx");
    expect(fileNameOf("../../Kerja/sumber%20l08.xlsx")).toBe("sumber l08.xlsx");
    expect(fileNameOf("\\\\server\\share\\sumber-l08-t.xlsx")).toBe("sumber-l08-t.xlsx");
    expect(fileNameOf("https://contoso.sharepoint.com/sites/x/Shared%20Documents/sumber-l08-p1.xlsx?web=1#a")).toBe("sumber-l08-p1.xlsx");
    expect(fileNameOf("")).toBeNull();
    expect(fileNameOf(null)).toBeNull();
  });

  it("readConnections takes sourceFile, else an OLE DB Data Source; a Power Query connection is no file", () => {
    const xml = `<connections xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <connection id="1" sourceFile="D:\\a\\sumber-l08-p4.xlsx" name="s" type="5"><dbPr connection="x" command="Sumber$" commandType="3"/></connection>
      <connection id="2" name="t" type="5"><dbPr connection="Provider=Microsoft.ACE.OLEDB.12.0;Data Source=E:\\b\\sumber-l08-t.xlsx;Mode=Share"/></connection>
      <connection id="3" name="Query - Sumber" type="5"><dbPr connection="Provider=Microsoft.Mashup.OleDb.1;Data Source=$Workbook$;Location=Sumber"/></connection>
    </connections>`;
    expect(Object.fromEntries(readConnections(xml))).toEqual({ "1": "sumber-l08-p4.xlsx", "2": "sumber-l08-t.xlsx", "3": "$Workbook$" });
    expect(readConnections(null).size).toBe(0);
  });

  it("readConnections reads an ODBC DBQ and a SharePoint sourceFile with ?web=1", () => {
    const xml = `<connections xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <connection id="1" name="o" type="1"><dbPr connection="DSN=Excel Files;DBQ=C:\\x\\sumber-l08-p4.xlsx;DefaultDir=C:\\x;DriverId=1046"/></connection>
      <connection id="2" sourceFile="https://d.docs.live.net/abc/Latihan/sumber-l08-t.xlsx?web=1" name="w" type="5"><dbPr connection="x"/></connection>
    </connections>`;
    expect(Object.fromEntries(readConnections(xml))).toEqual({ "1": "sumber-l08-p4.xlsx", "2": "sumber-l08-t.xlsx" });
  });

  it("readCacheSource gives a cache over a Power Query connection the kind query", async () => {
    const xml = `<pivotCacheDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cacheSource type="external" connectionId="3"/></pivotCacheDefinition>`;
    expect(await readCacheSource(async () => null, "xl/pivotCache/pivotCacheDefinition1.xml", xml, new Map([["3", "$Workbook$"]]))).toEqual({ kind: "query", file: null });
  });

  it("readCacheSource reads a worksheet source that names another workbook", async () => {
    const xml = (inner: string) => `<pivotCacheDefinition xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${inner}</pivotCacheDefinition>`;
    const none = async () => null;
    expect(await readCacheSource(none, "xl/pivotCache/pivotCacheDefinition1.xml", xml(`<cacheSource type="worksheet"><worksheetSource ref="A1:F20" sheet="[sumber-l08-p4.xlsx]Sumber"/></cacheSource>`), new Map())).toEqual({
      kind: "worksheet",
      file: "sumber-l08-p4.xlsx",
    });
    const rels = async (name: string) =>
      name === "xl/pivotCache/_rels/pivotCacheDefinition1.xml.rels"
        ? `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLinkPath" Target="sumber-l08-p4.xlsx" TargetMode="External"/></Relationships>`
        : null;
    expect(await readCacheSource(rels, "xl/pivotCache/pivotCacheDefinition1.xml", xml(`<cacheSource type="worksheet"><worksheetSource ref="A1:F20" sheet="Sumber" r:id="rId1"/></cacheSource>`), new Map())).toEqual({
      kind: "worksheet",
      file: "sumber-l08-p4.xlsx",
    });
    expect(await readCacheSource(none, "x.xml", xml(`<cacheSource type="consolidation"/>`), new Map())).toEqual({ kind: "other", file: null });
    expect(await readCacheSource(none, "x.xml", "<oops", new Map())).toEqual({ kind: "other", file: null });
  });
});
