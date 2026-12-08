import { describe, expect, it } from "vitest";
import { checkSchema, isObjectQuestion, isPivotQuestion, type Check } from "../content/checks";
import type { ExamQuestion } from "../content/level-module";
import { runCheck, type AnswerCell, type CheckContext } from "./checkers";
import { reasonText } from "./reasons";
import { normalizeSheetRange } from "./summary-checkers";
import type { ChartReading, ConditionalFormatReading } from "./workbook-reading";

// The checkers Level 9 added (6.6): chart_present, conditional_format.

const question = (range: string, checks: Check[]): ExamQuestion => ({
  number: 1,
  prompt: "Soal",
  points: 100,
  sheet: "Data",
  range,
  checks,
  key: {},
  hints: ["Petunjuk."],
  tip: { id: "tip-soal", title: "Tip", body: "Isi Tip.", shortcuts: [] },
});
const at = (ref: string): AnswerCell => ({ ref, reading: undefined });
const reason = (check: Check, context: CheckContext, range = "I2") => {
  const outcome = runCheck(check, question(range, [check]), [at(range)], context);
  return outcome.ok ? null : reasonText(outcome.reason);
};

const line = (values: string | null, categories: string | null = null, extra: Partial<ChartReading> = {}): ChartReading => ({
  sheet: "Data",
  pivot: false,
  plots: [{ type: "line", grouping: "standard", series: [{ values, categories }] }],
  ...extra,
});

describe("chart_present", () => {
  const check: Check = { name: "chart_present", chartType: "line", values: "Data!I2:I7", categories: "Data!H2:H7" };

  it("is declared with sheet-qualified ranges and a chart type; it is an object question (not a pivot one)", () => {
    expect(checkSchema.safeParse(check).success).toBe(true);
    expect(checkSchema.safeParse({ ...check, values: "I2:I7" }).success).toBe(false);
    expect(checkSchema.safeParse({ ...check, values: "'Rekap 1'!$I$2:$I$7" }).success).toBe(true);
    expect(checkSchema.safeParse({ ...check, chartType: "pie" }).success).toBe(false);
    expect(isObjectQuestion(question("I2", [check]))).toBe(true);
    expect(isPivotQuestion(question("I2", [check]))).toBe(false);
  });

  it("passes the saved form ($, any case, quoted sheet); categories are optional", () => {
    expect(reason(check, { tables: [], charts: [line("Data!$I$2:$I$7", "Data!$H$2:$H$7")] })).toBeNull();
    expect(reason(check, { tables: [], charts: [line("'data'!$I$2:$I$7", "DATA!H2:H7")] })).toBeNull();
    const noCategories: Check = { name: "chart_present", chartType: "line", values: "Data!I2:I7" };
    expect(reason(noCategories, { tables: [], charts: [line("Data!$I$2:$I$7")] })).toBeNull();
  });

  it("names the layer that fails: no chart, another type, other values, other categories", () => {
    expect(reason(check, { tables: [] })).toBe("Belum ada grafik di file ini untuk data mulai I2. Blok datanya, lalu Insert → Charts.");
    expect(reason(check, { tables: [], charts: [line("Data!$I$2:$I$7", null, { pivot: true })] })).toMatch(/^Belum ada grafik/);
    const column: ChartReading = { sheet: "Data", pivot: false, plots: [{ type: "column", grouping: "clustered", series: [{ values: "Data!$I$2:$I$7", categories: "Data!$H$2:$H$7" }] }] };
    expect(reason(check, { tables: [], charts: [column] })).toBe("Sudah ada grafik, tapi belum ada grafik Line untuk data mulai I2.");
    expect(reason(check, { tables: [], charts: [line("Data!$I$2:$I$6", "Data!$H$2:$H$6")] })).toBe(
      "Grafik Line sudah ada, tapi nilai seri-nya belum diambil dari range yang diminta soal (mulai I2). Cek lewat klik kanan grafik → Select Data.",
    );
    expect(reason(check, { tables: [], charts: [line("Sheet2!$I$2:$I$7", "Data!$H$2:$H$7")] })).toMatch(/nilai seri-nya belum/);
    expect(reason(check, { tables: [], charts: [line("Data!$I$2:$I$7", null)] })).toMatch(/^Nilai grafik Line \(mulai I2\) sudah benar, tapi label sumbunya/);
    // A combo chart: the line plot counts.
    const combo: ChartReading = { ...column, plots: [...column.plots, ...line("Data!$I$2:$I$7", "Data!$H$2:$H$7").plots] };
    expect(reason(check, { tables: [], charts: [combo] })).toBeNull();
  });

  it("normalizes references: one cell is its own range, other workbooks and unions are no reference", () => {
    expect(normalizeSheetRange("Data!$I$2")).toBe("DATA!I2:I2");
    expect(normalizeSheetRange("'It''s'!I7:I2")).toBe("IT'S!I2:I7");
    expect(normalizeSheetRange("'Rekap 1'!$I$2:$I$7")).toBe("REKAP 1!I2:I7");
    expect(normalizeSheetRange("[1]Data!I2:I7")).toBeNull();
    expect(normalizeSheetRange("I2:I7")).toBeNull();
    expect(normalizeSheetRange("(Data!I2:I3,Data!I5:I7)")).toBeNull();
  });
});

describe("conditional_format", () => {
  const lessThan: Check = { name: "conditional_format", range: "C2:C17", rule: { type: "cellIs", operator: "lessThan", value: 700 } };
  const dataBar: Check = { name: "conditional_format", range: "E2:E17", rule: { type: "dataBar" } };
  const rule = (ranges: string[], type: string, operator: string | null = null, formulas: string[] = []): ConditionalFormatReading => ({ ranges, type, operator, formulas });
  const run = (check: Check, rules: ConditionalFormatReading[]) => reason(check, { tables: [], conditionalFormats: rules }, (check as { range: string }).range.split(":")[0]);

  it("is declared with a plain range and a cellIs (operator, number) or dataBar rule", () => {
    expect(checkSchema.safeParse(lessThan).success).toBe(true);
    expect(checkSchema.safeParse(dataBar).success).toBe(true);
    expect(checkSchema.safeParse({ ...lessThan, range: "$C$2:$C$17" }).success).toBe(false);
    expect(checkSchema.safeParse({ ...lessThan, rule: { type: "cellIs", operator: "between", value: 1 } }).success).toBe(false);
  });

  it("passes when the rule's sqref covers the range: exactly, wider, with the header, or as several ranges", () => {
    expect(run(lessThan, [rule(["C2:C17"], "cellIs", "lessThan", ["700"])])).toBeNull();
    expect(run(lessThan, [rule(["C1:C1048576"], "cellIs", "lessThan", ["=700"])])).toBeNull();
    expect(run(lessThan, [rule(["C2:C9", "C10:C17"], "cellIs", "lessThan", ["700.0"])])).toBeNull();
    expect(run(dataBar, [rule(["E2:E17"], "cellIs", "lessThan", ["5"]), rule(["E1:E20"], "dataBar")])).toBeNull();
  });

  it("names the closest layer: part of the range, another number, another rule, no rule at all", () => {
    expect(run(lessThan, [])).toBe("Belum ada Conditional Formatting di range yang diminta soal (mulai C2). Blok range-nya, lalu Home → Conditional Formatting.");
    expect(run(lessThan, [rule(["D2:D17"], "cellIs", "lessThan", ["700"])])).toMatch(/^Belum ada Conditional Formatting/);
    expect(run(lessThan, [rule(["C2:C10"], "cellIs", "lessThan", ["700"])])).toMatch(/^Aturan Highlight Cells Rules → Less Than belum mencakup semua sel range mulai C2/);
    expect(run(lessThan, [rule(["C2:C17"], "cellIs", "lessThan", ["750"])])).toBe("Aturan Highlight Cells Rules → Less Than di range mulai C2 sudah ada, tapi angka batasnya belum sesuai soal.");
    expect(run(lessThan, [rule(["C2:C17"], "cellIs", "lessThan", ["$O$2"])])).toMatch(/angka batasnya belum sesuai/);
    expect(run(lessThan, [rule(["C2:C17"], "cellIs", "greaterThan", ["700"])])).toBe("Conditional Formatting di range mulai C2 belum memakai aturan Highlight Cells Rules → Less Than.");
    expect(run(dataBar, [rule(["E2:E17"], "colorScale")])).toBe("Conditional Formatting di range mulai E2 belum memakai aturan Data Bars.");
  });
});
