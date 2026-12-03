import { describe, expect, it } from "vitest";
import { checkSchema } from "../content/checks";
import type { ExamQuestion } from "../content/level-module";
import { queryUsesStep, runCheck, valuesEqualKey, usesQuerySteps, type AnswerCell } from "./checkers";
import { reasonText } from "./reasons";
import type { CellReading } from "./workbook-reading";

/** The checkers Level 5 added: `values_equal_key` (Remove Duplicates, Power Query loads) and `uses_query_steps`. */

const question = (range: string, key: ExamQuestion["key"]): ExamQuestion => ({
  number: 1,
  prompt: "Soal",
  points: 100,
  sheet: "Data",
  range,
  checks: [{ name: "values_equal_key", tolerance: 1e-9 }],
  key,
  hints: ["Petunjuk."],
  tip: { id: "tip-soal", title: "Tip", body: "Isi Tip.", shortcuts: [] },
});

const at = (ref: string, reading: CellReading | undefined): AnswerCell => ({ ref, reading });
const typedText = (value: string): CellReading => ({ formula: null, value, type: "string" });
const typedNumber = (value: number): CellReading => ({ formula: null, value, type: "number" });
const check = { name: "values_equal_key", tolerance: 1e-9 } as const;

const M = `section Section1;

shared Table1 = let
    Source = Excel.CurrentWorkbook(){[Name="Table1"]}[Content],
    #"Trimmed Text" = Table.TransformColumns(Source,{{"Kode", Text.Trim, type text}}),
    // Text.Upper is in a comment here
    #"Removed Duplicates" = Table.Distinct(#"Trimmed Text"),
    Note = "Text.Proper in a string"
in
    #"Removed Duplicates";`;

describe("values_equal_key", () => {
  const q = question("H2:I3", { H2: "MS-01", I2: 12, H3: "", I3: "" });

  it("accepts typed values and formula results, case and surrounding spaces ignored, and empty cells where the key is empty", () => {
    expect(valuesEqualKey(check, q, [at("H2", typedText(" ms-01 ")), at("I2", { formula: "6*2", value: 12, type: "number" }), at("H3", undefined), at("I3", { formula: null, value: null, type: "empty" })])).toEqual({ ok: true });
  });

  it("a row Remove Duplicates should have removed: leftover_value on its first cell", () => {
    const outcome = valuesEqualKey(check, q, [at("H2", typedText("MS-01")), at("I2", typedNumber(12)), at("H3", typedText("MS-01")), at("I3", typedNumber(12))]);
    expect(outcome).toEqual({ ok: false, reason: { kind: "leftover_value", ref: "H3" } });
    if (!outcome.ok) expect(reasonText(outcome.reason)).toBe("Sel H3 seharusnya kosong: masih ada baris dobel yang belum terhapus.");
  });

  it("empty, wrong and error cells fail in range order", () => {
    expect(valuesEqualKey(check, q, [at("H2", undefined), at("I2", typedNumber(12)), at("H3", undefined), at("I3", undefined)])).toEqual({ ok: false, reason: { kind: "empty", ref: "H2" } });
    expect(valuesEqualKey(check, q, [at("H2", typedText("MS-02")), at("I2", typedNumber(12)), at("H3", undefined), at("I3", undefined)])).toEqual({ ok: false, reason: { kind: "wrong_value", ref: "H2" } });
    expect(valuesEqualKey(check, q, [at("H2", typedText("MS-01")), at("I2", { formula: "1/0", value: "#DIV/0!", type: "error" }), at("H3", undefined), at("I3", undefined)])).toEqual({ ok: false, reason: { kind: "error_value", ref: "I2" } });
    expect(valuesEqualKey(check, q, [at("H2", typedText("MS-01")), at("I2", { formula: "A1", value: null, type: "number" }), at("H3", undefined), at("I3", undefined)])).toEqual({ ok: false, reason: { kind: "not_calculated", ref: "I2" } });
    expect(valuesEqualKey(check, q, [at("H2", typedText("MS-01")), at("I2", typedText("12")), at("H3", undefined), at("I3", undefined)])).toEqual({ ok: false, reason: { kind: "wrong_value", ref: "I2" } });
  });

  it("never passes over no cells", () => {
    expect(() => valuesEqualKey(check, q, [])).toThrow();
  });
});

describe("uses_query_steps", () => {
  const q = question("G2:H5", {});
  const steps = (...names: string[]) => checkSchema.parse({ name: "uses_query_steps", steps: names }) as Extract<ReturnType<typeof checkSchema.parse>, { name: "uses_query_steps" }>;

  it("passes when the M names every step outside strings and comments", () => {
    expect(usesQuerySteps(steps("Text.Trim", "Table.Distinct"), q, [at("G2", undefined)], { tables: [], powerQuery: M })).toEqual({ ok: true });
  });

  it("names the first missing step; a step only in a comment or string does not count", () => {
    const upper = usesQuerySteps(steps("Text.Trim", "Text.Upper"), q, [at("G2", undefined)], { tables: [], powerQuery: M });
    expect(upper).toEqual({ ok: false, reason: { kind: "missing_query_step", ref: "G2", function: "Text.Upper" } });
    if (!upper.ok) expect(reasonText(upper.reason)).toBe("Query Power Query untuk hasil di G2 belum punya langkah Text.Upper.");
    expect(queryUsesStep(M, "Text.Proper")).toBe(false);
    expect(queryUsesStep(M, "Table.Distinct")).toBe(true);
    expect(queryUsesStep("x = Table.DistinctRows(y)", "Table.Distinct")).toBe(false);
  });

  it("no query (absent, null or blank) is no_query, in Indonesian", () => {
    for (const powerQuery of [undefined, null, "  "]) {
      const outcome = usesQuerySteps(steps("Text.Trim"), q, [at("G2", undefined)], { tables: [], powerQuery });
      expect(outcome).toEqual({ ok: false, reason: { kind: "no_query", ref: "G2" } });
    }
    expect(reasonText({ kind: "no_query", ref: "G2" })).toBe("Hasil di G2 belum dari Power Query: file ini belum punya query. Buat lewat Data → From Table/Range, lalu muat hasilnya dengan Close & Load To.");
    expect(runCheck(steps("Text.Trim"), q, [at("G2", undefined)])).toEqual({ ok: false, reason: { kind: "no_query", ref: "G2" } });
  });

  it("refuses a step that is not an M library name", () => {
    expect(checkSchema.safeParse({ name: "uses_query_steps", steps: ["TRIM"] }).success).toBe(false);
    expect(checkSchema.safeParse({ name: "uses_query_steps", steps: [] }).success).toBe(false);
  });
});
