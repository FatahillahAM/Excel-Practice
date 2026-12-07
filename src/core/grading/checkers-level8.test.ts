import { describe, expect, it } from "vitest";
import { checkSchema, type Check, type PivotSpec } from "../content/checks";
import type { ExamQuestion } from "../content/level-module";
import { externalWorkbooks, notHardCoded, queryFiles, runCheck, sameFileName, usesFunctions, type AnswerCell, type CheckContext } from "./checkers";
import { reasonText } from "./reasons";
import type { CellReading, ExternalLinkReading, PivotTableReading } from "./workbook-reading";

// The checkers Level 8 added (6.5): external_link, pivot_source_external, query_source_file.

const FILE = "sumber-l08-p1.xlsx";
const LINKS: ExternalLinkReading[] = [{ index: 1, file: "sumber-l08-p1.xlsx", sheets: ["Sumber"] }];

const question = (range: string, checks: Check[], key: ExamQuestion["key"] = {}): ExamQuestion => ({
  number: 1,
  prompt: "Soal",
  points: 100,
  sheet: "Data",
  range,
  checks,
  key,
  hints: ["Petunjuk."],
  tip: { id: "tip-soal", title: "Tip", body: "Isi Tip.", shortcuts: [] },
});
const at = (ref: string, reading: CellReading | undefined): AnswerCell => ({ ref, reading });
const f = (formula: string, value: number | string = 1): CellReading => ({ formula, value, type: typeof value === "number" ? "number" : "string" });
const reason = (check: Check, cells: AnswerCell[], context: CheckContext, range = "I2") => {
  const outcome = runCheck(check, question(range, [check]), cells, context);
  return outcome.ok ? null : reasonText(outcome.reason);
};

describe("external_link", () => {
  const check: Check = { name: "external_link", file: FILE };
  const context: CheckContext = { tables: [], externalLinks: LINKS };

  it("is declared with a file name only (no folder)", () => {
    expect(checkSchema.safeParse(check).success).toBe(true);
    expect(checkSchema.safeParse({ name: "external_link", file: "C:\\x\\sumber.xlsx" }).success).toBe(false);
    expect(checkSchema.safeParse({ name: "external_link", file: "sumber.xlsm" }).success).toBe(false);
  });

  it("passes [1]Sumber!E2 when link 1 is the named file, in any case; the saved (upper-cased) form too", () => {
    expect(reason(check, [at("I2", f("[1]Sumber!E2"))], context)).toBeNull();
    expect(reason(check, [at("I2", f("SUMIFS([1]SUMBER!$E:$E,[1]SUMBER!$B:$B,H2)"))], { tables: [], externalLinks: [{ index: 1, file: "SUMBER-L08-P1.XLSX", sheets: [] }] })).toBeNull();
    expect(reason(check, [at("I2", f("'[1]Sumber Data'!E2"))], context)).toBeNull();
    expect(reason(check, [at("I2", f("[sumber-l08-p1.xlsx]Sumber!E2"))], { tables: [] })).toBeNull();
  });

  it("a formula on this file's own cells (a copy of the data kept here) is no_external_link", () => {
    expect(reason(check, [at("I2", f("Sumber!E2"))], context)).toBe(`Rumus di I2 belum merujuk file lain. Data sumbernya harus diambil dari file ${FILE}, bukan dari sheet di file ini.`);
    expect(reason(check, [at("I2", f("SUM(Table1[Jumlah])"))], context)).toMatch(/belum merujuk file lain/);
    expect(reason(check, [at("I2", f("E2"))], context)).toMatch(/belum merujuk file lain/);
  });

  it("another workbook is wrong_external_file, naming the expected file (never a folder)", () => {
    const other: CheckContext = { tables: [], externalLinks: [{ index: 1, file: "sumber.xlsx", sheets: ["Sumber"] }] };
    expect(reason(check, [at("I2", f("[1]Sumber!E2"))], other)).toBe(`Rumus di I2 sudah merujuk file lain, tapi file yang dirujuk bukan ${FILE}.`);
    // A link whose part is missing has no file: not the named one.
    expect(reason(check, [at("I2", f("[1]Sumber!E2"))], { tables: [], externalLinks: [{ index: 1, file: null, sheets: [] }] })).toMatch(/bukan/);
    expect(reason(check, [at("I2", f("[2]Sumber!E2"))], context)).toMatch(/bukan/);
  });

  it("checks every answer cell; empty and typed cells keep their usual reasons", () => {
    expect(reason(check, [at("I2", f("[1]Sumber!E2")), at("I3", f("Data!A3"))], context, "I2:I3")).toMatch(/^Rumus di I3 belum merujuk/);
    expect(reason(check, [at("I2", undefined)], context)).toBe("Sel I2 masih kosong.");
    expect(reason(check, [at("I2", { formula: null, value: 5, type: "number" })], context)).toBe("Sel I2 berisi nilai yang diketik, bukan rumus.");
  });

  it("external references count as references and functions as calls (not_hard_coded, uses_functions)", () => {
    const q = question("I2", [{ name: "uses_functions", functions: ["SUMIFS"] }]);
    const cell = [at("I2", f("SUMIFS([1]Sumber!$E:$E,[1]Sumber!$B:$B,H2)"))];
    expect(usesFunctions({ name: "uses_functions", functions: ["SUMIFS"] }, q, cell)).toEqual({ ok: true });
    expect(notHardCoded({ name: "not_hard_coded" }, q, [at("I2", f("[1]Sumber!E2"))])).toEqual({ ok: true });
    // A link that only pads a typed answer is still hard-coded.
    expect(notHardCoded({ name: "not_hard_coded" }, q, [at("I2", f("[1]Sumber!A1*0+1234"))]).ok).toBe(false);
    expect(usesFunctions({ name: "uses_functions", functions: ["XLOOKUP"] }, q, [at("I2", f("_xlfn.XLOOKUP(H2,[1]Sumber!$A:$A,[1]Sumber!$C:$C)", "Teh"))])).toEqual({ ok: true });
  });

  it("externalWorkbooks: [0] and structured references are not other workbooks; sameFileName ignores folders and case", () => {
    expect(externalWorkbooks("[0]!Rate*2+Table1[Jumlah]")).toEqual([]);
    expect(externalWorkbooks("[1]Sumber!A1+[2]!Rate+'C:\\x\\[a.xlsx]S'!B2")).toEqual(["1", "2", "a.xlsx"]);
    expect(sameFileName("D:\\Kerja\\Sumber-L08-P1.xlsx", FILE)).toBe(true);
    expect(sameFileName("sumber.xlsx", FILE)).toBe(false);
  });
});

describe("pivot_source_external", () => {
  const SPEC: PivotSpec = { rows: ["Mesin"], columns: [], filters: [], values: [{ field: "Jumlah", aggregation: "sum" }] };
  const check: Check = { name: "pivot_source_external", pivot: SPEC, file: "sumber-l08-p4.xlsx" };
  const table = (source?: PivotTableReading["source"]): PivotTableReading => ({ name: "PivotTable1", sheet: "Data", ref: "H3:I7", rows: ["Mesin"], columns: [], filters: [], values: [{ field: "Jumlah", aggregation: "sum" }], cells: [], source });
  const ctx = (source?: PivotTableReading["source"]): CheckContext => ({ tables: [], pivots: { tables: [table(source)], charts: [], slicers: [] } });

  it("passes a connection (or a range) of the named file, folder and case ignored", () => {
    expect(reason(check, [at("H3", undefined)], ctx({ kind: "external", file: "SUMBER-L08-P4.xlsx" }), "H3")).toBeNull();
    expect(reason(check, [at("H3", undefined)], ctx({ kind: "worksheet", file: "sumber-l08-p4.xlsx" }), "H3")).toBeNull();
  });

  it("a range of this file is pivot_source_internal; another file pivot_source_wrong_file; none no_pivot", () => {
    expect(reason(check, [at("H3", undefined)], ctx({ kind: "worksheet", file: null }), "H3")).toBe(
      "PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file sumber-l08-p4.xlsx.",
    );
    expect(reason(check, [at("H3", undefined)], ctx(), "H3")).toMatch(/belum bersumber dari file lain/);
    expect(reason(check, [at("H3", undefined)], ctx({ kind: "external", file: "sumber.xlsx" }), "H3")).toBe("PivotTable sudah bersumber dari file lain, tapi file-nya bukan sumber-l08-p4.xlsx.");
    expect(reason(check, [at("H3", undefined)], { tables: [] }, "H3")).toMatch(/^Belum ada PivotTable/);
  });

  it("a PivotTable over a Power Query query of this file is pivot_source_query", () => {
    expect(reason(check, [at("H3", undefined)], ctx({ kind: "query", file: null }), "H3")).toBe(
      "PivotTable dibuat dari query Power Query di file ini. Seharusnya langsung dari file sumber-l08-p4.xlsx: Insert → PivotTable → From External Data Source → Choose Connection → Browse for More.",
    );
  });
});

describe("query_source_file", () => {
  const check: Check = { name: "query_source_file", file: "sumber-l08-p5.xlsx" };
  const M = (path: string) => `section Section1;

shared Sumber = let
    Source = Excel.Workbook(File.Contents("${path}"), null, true),
    Sumber_Sheet = Source{[Item="Sumber",Kind="Sheet"]}[Data],
    #"Promoted Headers" = Table.PromoteHeaders(Sumber_Sheet, [PromoteAllScalars=true])
in
    #"Promoted Headers";`;

  it("passes a query that reads the named file from any folder", () => {
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: M("C:\\Users\\a\\Downloads\\Sumber-L08-P5.xlsx") }, "H2")).toBeNull();
    expect(queryFiles(M('D:\\x\\a""b.xlsx'))).toEqual(['D:\\x\\a"b.xlsx']);
  });

  it("passes Web.Contents of OneDrive/SharePoint by file name, query string ignored", () => {
    const web = `section Section1;\nshared Sumber = let Source = Excel.Workbook(Web.Contents("https://contoso.sharepoint.com/sites/x/Shared%20Documents/sumber-l08-p5.xlsx?web=1"), null, true) in Source;`;
    expect(queryFiles(web)).toHaveLength(1);
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: web }, "H2")).toBeNull();
    expect(sameFileName("https://x/y/sumber.xlsx?web=1", "SUMBER.xlsx")).toBe(true);
  });

  it("no query is no_query; a query of this workbook or another file is query_wrong_source", () => {
    expect(reason(check, [at("H2", undefined)], { tables: [] }, "H2")).toMatch(/belum punya query/);
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: M("C:\\x\\sumber.xlsx") }, "H2")).toBe(
      "Query Power Query untuk hasil di H2 belum membaca file sumber-l08-p5.xlsx. Buat lewat Data → Get Data → From File → From Workbook.",
    );
    const own = `section Section1;\nshared Q = Excel.CurrentWorkbook(){[Name="Table1"]}[Content]; // File.Contents("sumber-l08-p5.xlsx")`;
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: own }, "H2")).toMatch(/belum membaca file/);
  });
});

describe("Level 8 source checks without `file` (any other workbook)", () => {
  const SPEC: PivotSpec = { rows: ["Mesin"], columns: [], filters: [], values: [{ field: "Jumlah", aggregation: "sum" }] };
  const pivotCtx = (source?: PivotTableReading["source"]): CheckContext => ({
    tables: [],
    pivots: { tables: [{ name: "PivotTable1", sheet: "Data", ref: "H3:I7", rows: ["Mesin"], columns: [], filters: [], values: [{ field: "Jumlah", aggregation: "sum" }], cells: [], source }], charts: [], slicers: [] },
  });

  it("all three parse without file", () => {
    expect(checkSchema.safeParse({ name: "external_link" }).success).toBe(true);
    expect(checkSchema.safeParse({ name: "pivot_source_external", pivot: SPEC }).success).toBe(true);
    expect(checkSchema.safeParse({ name: "query_source_file" }).success).toBe(true);
  });

  it("external_link passes any resolved other workbook; this file's cells or an unresolved link fail", () => {
    const check: Check = { name: "external_link" };
    const ctx: CheckContext = { tables: [], externalLinks: [{ index: 1, file: "data-batch.xlsx", sheets: ["Sheet1"] }] };
    expect(reason(check, [at("I2", f("[1]Sheet1!E2"))], ctx)).toBeNull();
    expect(reason(check, [at("I2", f("[apa saja.xlsx]Lembar!E2"))], { tables: [] })).toBeNull();
    expect(reason(check, [at("I2", f("Sumber!E2"))], ctx)).toBe("Rumus di I2 belum merujuk file lain. Data sumbernya harus diambil dari file sumber, bukan dari sheet di file ini.");
    expect(reason(check, [at("I2", f("[1]Sheet1!E2"))], { tables: [], externalLinks: [{ index: 1, file: null, sheets: [] }] })).toMatch(/belum merujuk file lain/);
    expect(reason(check, [at("I2", f("[2]Sheet1!E2"))], ctx)).toMatch(/belum merujuk file lain/);
  });

  it("pivot_source_external passes any external file; internal and query sources fail", () => {
    const check: Check = { name: "pivot_source_external", pivot: SPEC };
    expect(reason(check, [at("H3", undefined)], pivotCtx({ kind: "external", file: "data-batch.xlsx" }), "H3")).toBeNull();
    expect(reason(check, [at("H3", undefined)], pivotCtx({ kind: "worksheet", file: "lain.xlsx" }), "H3")).toBeNull();
    expect(reason(check, [at("H3", undefined)], pivotCtx({ kind: "worksheet", file: null }), "H3")).toBe(
      "PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file sumber.",
    );
    expect(reason(check, [at("H3", undefined)], pivotCtx({ kind: "query", file: null }), "H3")).toMatch(/query Power Query/);
  });

  it("query_source_file passes any File.Contents/Web.Contents source; a query without one fails", () => {
    const check: Check = { name: "query_source_file" };
    const file = `section Section1;\nshared Q = let Source = Excel.Workbook(File.Contents("C:\\x\\data-batch.xlsx"), null, true) in Source;`;
    const web = `section Section1;\nshared Q = let Source = Excel.Workbook(Web.Contents("https://x/y/apa.xlsx"), null, true) in Source;`;
    const local = `section Section1;\nshared Q = let Source = Excel.CurrentWorkbook(){[Name="Table1"]}[Content] in Source;`;
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: file }, "H2")).toBeNull();
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: web }, "H2")).toBeNull();
    expect(reason(check, [at("H2", undefined)], { tables: [], powerQuery: local }, "H2")).toBe(
      "Query Power Query untuk hasil di H2 belum membaca file sumber. Buat lewat Data → Get Data → From File → From Workbook.",
    );
    expect(reason(check, [at("H2", undefined)], { tables: [] }, "H2")).toMatch(/belum punya query/);
  });
});
