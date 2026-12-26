import { describe, expect, it } from "vitest";
import { checkSchema, findM365Functions, isObjectQuestion, type Check } from "@/core/content/checks";
import { FINAL_EXAM_ITEM_ID, MIN_FINAL_EXAM_SCENARIOS } from "@/core/content/final-exam-module";
import { DATA_SHEET, generatedExamSchema, INSTRUCTIONS_CELLS, INSTRUCTIONS_SHEET, TOTAL_POINTS, type ExamCellValue, type GeneratedExam } from "@/core/content/level-module";
import { excelProper, excelTrim } from "../levels/05-rapikan-data/parts";
import { FINAL_EXAM, finalExam } from "./index";
import { AFTER, BEFORE, DOWNTIME_HEADERS, DOWNTIME_SHEET, MASTER_HEADERS, MASTER_SHEET, PRODUKSI_HEADERS, PRODUKSI_SHEET, SOURCE_SHEETS } from "./parts";
import { scenarios } from "./scenarios";
import { UA_PIVOT_ANCHOR } from "./ujian-akhir";

type Row = ExamCellValue[];

/** A data sheet's rows 2… back as arrays of `width` cells. */
function rowsOf(exam: GeneratedExam, sheet: string, width: number): Row[] {
  const cells = exam.cells[sheet];
  const out: Row[] = [];
  for (let r = 2; cells[`A${r}`] !== undefined; r++) out.push(Array.from({ length: width }, (_, c) => cells[`${String.fromCharCode(65 + c)}${r}`]));
  return out;
}
const headersOf = (exam: GeneratedExam, sheet: string, width: number) => Array.from({ length: width }, (_, c) => exam.cells[sheet][`${String.fromCharCode(65 + c)}1`]);
const sum = (values: ExamCellValue[]) => values.reduce<number>((total, value) => total + (value as number), 0);
const avg = (values: ExamCellValue[]) => sum(values) / values.length;
const checksOf = <N extends Check["name"]>(exam: GeneratedExam, name: N) => exam.questions.flatMap((q) => q.checks).filter((c): c is Extract<Check, { name: N }> => c.name === name);
/** The report's machine codes (Data A2…). */
function codesOf(exam: GeneratedExam): string[] {
  const out: string[] = [];
  for (let r = 2; exam.cells[DATA_SHEET][`A${r}`] !== undefined; r++) out.push(exam.cells[DATA_SHEET][`A${r}`] as string);
  return out;
}
const column = (column: string, values: ExamCellValue[]) => Object.fromEntries(values.map((value, i) => [`${column}${i + 2}`, value]));

const POINTS = [15, 10, 15, 20, 10, 10, 10, 5, 5];

describe("Ujian Akhir (UA, 7.4)", () => {
  it("is one item UA: hint quota 0, 60 minutes, open (not Under Construction), at least 20 scenarios", () => {
    expect(finalExam.item.id).toBe(FINAL_EXAM_ITEM_ID);
    expect(FINAL_EXAM).toEqual({ id: "final-exam", itemId: "UA", timeLimitS: 3600, hintQuota: 0, underConstruction: false });
    expect(scenarios.length).toBeGreaterThanOrEqual(MIN_FINAL_EXAM_SCENARIOS);
    expect(new Set(scenarios.map((s) => s.id)).size).toBe(scenarios.length);
  });

  it("splits 100 points as Rapikan 15 · Rumus lintas file 25 · Pivot 20 · Summary 40 (KPI 10, before/after 10, Top N 10, chart 5, CF 5)", () => {
    const exam = finalExam.item.generate(1, scenarios[0]);
    expect(exam.questions.map((q) => q.points)).toEqual(POINTS);
    expect(POINTS.reduce((a, b) => a + b)).toBe(TOTAL_POINTS);
    const part = (numbers: number[]) => sum(exam.questions.filter((q) => numbers.includes(q.number)).map((q) => q.points));
    expect([part([1]), part([2, 3]), part([4]), part([5, 6, 7, 8, 9])]).toEqual([15, 25, 20, 40]);
  });

  it("every scenario × seed: three data sheets added, valid layout, no hints, answers on Data, prompts name the last rows", () => {
    for (const scenario of scenarios) {
      for (const seed of [1, 2, 3]) {
        const where = `${scenario.id} seed ${seed}`;
        const exam = finalExam.item.generate(seed, scenario);
        expect(generatedExamSchema.safeParse(exam).success, where).toBe(true);
        expect(exam.sourceSheets, where).toEqual([...SOURCE_SHEETS]);
        expect(headersOf(exam, PRODUKSI_SHEET, 6), where).toEqual([...PRODUKSI_HEADERS]);
        expect(headersOf(exam, DOWNTIME_SHEET, 4), where).toEqual([...DOWNTIME_HEADERS]);
        expect(headersOf(exam, MASTER_SHEET, 3), where).toEqual([...MASTER_HEADERS]);
        const produksi = rowsOf(exam, PRODUKSI_SHEET, 6);
        const downtime = rowsOf(exam, DOWNTIME_SHEET, 4);
        const master = rowsOf(exam, MASTER_SHEET, 3);
        const codes = codesOf(exam);
        expect(codes.length, where).toBeGreaterThanOrEqual(4);
        expect(codes.length, where).toBeLessThanOrEqual(6);
        expect([...codes].sort(), where).toEqual(codes);
        const days = new Set(produksi.map((r) => r[0]));
        expect([4, 5], `${where}: 4–5 days`).toContain(days.size);
        expect(produksi.length, `${where}: every machine once a day`).toBe(days.size * codes.length);
        for (const day of days) expect(new Set(produksi.filter((r) => r[0] === day).map((r) => r[1])), `${where} ${String(day)}`).toEqual(new Set(codes));
        expect(new Set(produksi.map((r) => r[5])), where).toEqual(new Set([BEFORE, AFTER]));
        expect(new Set(produksi.map((r) => r[1])), where).toEqual(new Set(codes));
        expect(new Set(downtime.map((r) => r[1])), `${where}: every machine has downtime`).toEqual(new Set(codes));
        expect(downtime.length, where).toBeGreaterThanOrEqual(12);
        expect(downtime.length, where).toBeLessThanOrEqual(16);
        expect(master.length, `${where}: master has 1–2 machines more`).toBeGreaterThanOrEqual(codes.length + 1);
        expect(master.length, where).toBeLessThanOrEqual(codes.length + 2);
        for (const code of codes) expect(master.filter((r) => r[0] === code), `${where} ${code}`).toHaveLength(1);
        // Master names are messy (extra spaces at least): question 1 has something to clean.
        expect(master.every((r) => r[1] !== excelTrim(r[1] as string)), `${where}: names carry extra spaces`).toBe(true);

        for (const q of exam.questions) {
          expect(q.hints, `${where} Q${q.number}`).toEqual([]);
          expect(q.sheet, `${where} Q${q.number}`).toBe(DATA_SHEET);
          for (const check of q.checks) expect(checkSchema.safeParse(check).success, `${where} Q${q.number}`).toBe(true);
          if (isObjectQuestion(q)) expect([q.key, q.range.includes(":")], `${where} Q${q.number}`).toEqual([{}, false]);
          for (const ref of Object.keys(q.key)) expect(exam.cells[DATA_SHEET][ref], `${where} Q${q.number} ${ref} is an answer cell`).toBeUndefined();
        }
        const prompts = exam.questions.map((q) => q.prompt);
        expect(prompts[0], where).toContain(`File Master Mesin baris 2 sampai ${master.length + 1}.`);
        expect(prompts[2], where).toContain(`File Produksi baris 2 sampai ${produksi.length + 1}.`);
        expect(prompts[2], where).toContain(`File Downtime baris 2 sampai ${downtime.length + 1}.`);
        expect(prompts[3], where).toContain(`File Downtime baris 2 sampai ${downtime.length + 1}.`);
        const instructions = exam.cells[INSTRUCTIONS_SHEET];
        expect(instructions[INSTRUCTIONS_CELLS.lines[9]], where).toMatch(/^Kalau sudah selesai/);
        expect(instructions[INSTRUCTIONS_CELLS.scenario], where).toContain("Move or Copy");
        expect(instructions[INSTRUCTIONS_CELLS.scenario], where).toContain("60 menit");
        for (const text of [...Object.values(exam.cells).flatMap((s) => Object.values(s).filter((v) => typeof v === "string")), ...prompts]) {
          expect(findM365Functions(text as string), where).toEqual([]);
        }
      }
    }
  });

  it("every key is recomputed from the three sheets", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const where = `${scenario.id} seed ${seed}`;
        const exam = finalExam.item.generate(seed, scenario);
        const produksi = rowsOf(exam, PRODUKSI_SHEET, 6);
        const downtime = rowsOf(exam, DOWNTIME_SHEET, 4);
        const master = rowsOf(exam, MASTER_SHEET, 3);
        const codes = codesOf(exam);
        const m = master.map((r) => ({ code: r[0], name: r[1] as string, line: r[2] }));
        const out = codes.map((code) => sum(produksi.filter((r) => r[1] === code).map((r) => r[3])));
        const dt = codes.map((code) => sum(downtime.filter((r) => r[1] === code).map((r) => r[3])));
        const totalOut = sum(produksi.map((r) => r[3]));
        const totalTarget = sum(produksi.map((r) => r[4]));
        const ranked = codes.map((code, i) => ({ code, total: dt[i] })).sort((a, b) => b.total - a.total);
        expect(new Set(dt).size, `${where}: no tie in downtime`).toBe(dt.length);
        const keys = exam.questions.map((q) => q.key);
        expect(keys[0], where).toEqual(column("B", codes.map((code) => excelProper(excelTrim(m.find((r) => r.code === code)!.name)))));
        expect(keys[0], `${where}: the cleaned name is the scenario's`).toEqual(column("B", codes.map((code) => scenario.machines.find((x) => x.code === code)!.name)));
        expect(keys[1], where).toEqual(column("C", codes.map((code) => m.find((r) => r.code === code)!.line)));
        expect(keys[2], where).toEqual({ ...column("D", out), ...column("E", dt) });
        expect(keys[3], where).toEqual({});
        expect(keys[4], where).toEqual({ H2: totalOut, H3: totalTarget, H4: totalOut / totalTarget });
        expect(keys[5], where).toEqual({
          H7: avg(produksi.filter((r) => r[5] === BEFORE).map((r) => r[3])),
          H8: avg(produksi.filter((r) => r[5] === AFTER).map((r) => r[3])),
        });
        expect(keys[6], where).toEqual({ H11: ranked[0].total, H12: ranked[1].total, H13: ranked[2].total, I11: ranked[0].code, I12: ranked[1].code, I13: ranked[2].code });

        const [pivot] = checksOf(exam, "pivot_values");
        const causes = [...new Set(downtime.map((r) => r[2] as string))].sort((a, b) => (a.toUpperCase() < b.toUpperCase() ? -1 : 1));
        expect(pivot.expected, where).toEqual(causes.map((cause) => ({ row: cause, value: sum(downtime.filter((r) => r[2] === cause).map((r) => r[3])) })));
        expect(new Set(pivot.expected.map((e) => e.value)).size, `${where}: pivot values vary`).toBeGreaterThan(1);

        const last = codes.length + 1;
        const [chart] = checksOf(exam, "chart_present");
        expect(chart, where).toEqual({ name: "chart_present", chartType: "column", values: `Data!D2:D${last}`, categories: `Data!A2:A${last}` });
        const [cf] = checksOf(exam, "conditional_format");
        expect(cf.range, where).toBe(`E2:E${last}`);
        expect(cf.rule.type === "cellIs" && cf.rule.operator, where).toBe("greaterThan");
        const threshold = cf.rule.type === "cellIs" ? (cf.rule.value as number) : NaN;
        expect(threshold % 10, where).toBe(0);
        expect(dt.includes(threshold), `${where}: no total equals the threshold`).toBe(false);
        const above = dt.filter((t) => t > threshold).length;
        expect(above >= 1 && above < dt.length, `${where}: some totals above, some not`).toBe(true);
        expect(exam.questions[8].prompt, where).toContain(`lebih dari ${threshold} menit`);
      }
    }
  });

  it("checks each part as planned: the files any name (external_link, pivot_source_external without file), the functions named", () => {
    const exam = finalExam.item.generate(5, scenarios[3]);
    const names = exam.questions.map((q) => q.checks.map((c) => c.name));
    expect(names).toEqual([
      ["formula_present", "not_hard_coded", "external_link", "uses_functions", "value_equals_key"],
      ["formula_present", "not_hard_coded", "external_link", "uses_functions", "value_equals_key"],
      ["formula_present", "not_hard_coded", "external_link", "uses_functions", "value_equals_key"],
      ["pivot_source_external", "pivot_values"],
      ["formula_present", "not_hard_coded", "value_equals_key"],
      ["formula_present", "not_hard_coded", "uses_functions", "value_equals_key"],
      ["formula_present", "not_hard_coded", "uses_any_function", "value_equals_key"],
      ["chart_present"],
      ["conditional_format"],
    ]);
    expect(checksOf(exam, "uses_functions").map((c) => c.functions)).toEqual([["TRIM", "PROPER"], ["XLOOKUP"], ["SUMIFS"], ["AVERAGEIFS"]]);
    expect(checksOf(exam, "uses_any_function").map((c) => c.functions)).toEqual([["LARGE", "XLOOKUP", "MATCH", "XMATCH"]]);
    for (const check of [...checksOf(exam, "external_link"), ...checksOf(exam, "pivot_source_external")]) expect("file" in check).toBe(false);
    expect(exam.questions[3].range).toBe(UA_PIVOT_ANCHOR);
    expect(checksOf(exam, "pivot_source_external")[0].pivot).toEqual({ rows: ["Penyebab"], columns: [], filters: [], values: [{ field: "Durasi (menit)", aggregation: "sum" }] });
  });

  it("question 6 always shows the improvement the scenario tells of: Sesudah's average Output above Sebelum's (every scenario, 40 seeds and edge seeds)", () => {
    const seeds = [...Array.from({ length: 40 }, (_, i) => i + 1), 0, 7, 2 ** 31, 2 ** 32 - 1];
    for (const scenario of scenarios) {
      for (const seed of seeds) {
        const exam = finalExam.item.generate(seed, scenario);
        const produksi = rowsOf(exam, PRODUKSI_SHEET, 6);
        const before = avg(produksi.filter((r) => r[5] === BEFORE).map((r) => r[3]));
        const after = avg(produksi.filter((r) => r[5] === AFTER).map((r) => r[3]));
        expect(exam.questions[5].key, `${scenario.id} seed ${seed}`).toEqual({ H7: before, H8: after });
        expect(after, `${scenario.id} seed ${seed}: Sesudah at least 1% above Sebelum`).toBeGreaterThanOrEqual(before * 1.01);
      }
    }
  });

  it("is deterministic per seed, and the seed changes the data", () => {
    for (const scenario of scenarios) {
      const a = finalExam.item.generate(1, scenario);
      expect(finalExam.item.generate(1, scenario), scenario.id).toEqual(a);
      const b = finalExam.item.generate(2, scenario);
      expect(b.cells[PRODUKSI_SHEET], scenario.id).not.toEqual(a.cells[PRODUKSI_SHEET]);
      expect(b.cells[DOWNTIME_SHEET], scenario.id).not.toEqual(a.cells[DOWNTIME_SHEET]);
    }
  });

  it("uses one Tip per question, all `ua-*`, none shared with another question", () => {
    const exam = finalExam.item.generate(1, scenarios[0]);
    const ids = exam.questions.map((q) => q.tip.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith("ua-"))).toBe(true);
  });
});
