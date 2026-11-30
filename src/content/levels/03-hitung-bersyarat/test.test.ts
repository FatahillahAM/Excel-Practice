import { describe, expect, it } from "vitest";
import { MAX_QUESTIONS, type LevelModule } from "@/core/content/level-module";
import { canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { grade } from "@/core/grading";
import type { WorkbookReading } from "@/adapters/workbook/read";
import { fondasi } from "../01-fondasi";
import { logika } from "../02-logika";
import { hitungBersyarat } from ".";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P1_TIPS } from "./practice-1";
import { scenarios } from "./scenarios";
import { TEST_TIPS, levelTest } from "./test";

describe("L03-T (Level 3 Test)", () => {
  it("is item 6 of Level 3, a test without Materi, registered in the module with hint quota 1", () => {
    expect(levelTest).toMatchObject({ id: "L03-T", kind: "test", number: 6 });
    expect(levelTest.materi).toBeUndefined();
    expect(hitungBersyarat.items).toContain(levelTest);
    expect(hitungBersyarat.hintQuota).toBe(1);
  });

  it("has six questions (MAX_QUESTIONS) of 15–20 points summing to 100, 3 hints and the practices' Tips, no answer given away", () => {
    expect(MAX_QUESTIONS).toBe(6);
    expectItemRules({
      item: levelTest,
      points: [15, 20, 15, 15, 20, 15],
      tips: Object.values(TEST_TIPS),
      formulas: ["COUNTIFS($B$2", "COUNTIF($B$2", '">"&$O$3', "SUMIFS($E$2", "MAXIFS($E$2", "AVERAGEIFS($E$2", "SUMIFS($F$2", "$C$2:$C$13,$O$2"],
    });
    expect(TEST_TIPS.countifs).toBe(P1_TIPS.countifs);
    const functions = levelTest.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" || c.name === "uses_any_function" ? c.functions : [])));
    expect(functions).toEqual([["COUNTIF", "COUNTIFS"], ["COUNTIFS"], ["SUMIFS"], ["MAXIFS"], ["AVERAGEIF", "AVERAGEIFS"], ["SUMIF", "SUMIFS"]]);
  }, 30_000);

  it("computes every key from the generated data (R2)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const exam = levelTest.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        const products = criteriaOf(exam, "Q");
        const shift = param(exam, 2);
        const limit = param(exam, 3) as number;
        const keys = exam.questions.map((q) => Object.values(q.key));
        const byLine = (line: string) => batches.filter((b) => b.line === line);
        const byProduct = (product: string) => batches.filter((b) => b.product === product);
        expect(keys[0]).toEqual(lines.map((line) => byLine(line).length));
        expect(keys[1]).toEqual(lines.map((line) => byLine(line).filter((b) => b.downtime > limit).length));
        expect(keys[2]).toEqual(lines.map((line) => byLine(line).filter((b) => b.shift === shift).reduce((n, b) => n + b.units, 0)));
        expect(keys[3]).toEqual(lines.map((line) => Math.max(...byLine(line).map((b) => b.units))));
        expect(keys[4]).toEqual(products.map((p) => byProduct(p).reduce((n, b) => n + b.units, 0) / byProduct(p).length));
        expect(keys[5]).toEqual(products.map((p) => byProduct(p).reduce((n, b) => n + b.defects, 0)));
      }
    }
  });

  it("says there is no time limit and the pass mark, keeping the Finish line on B12", () => {
    const instructions = levelTest.generate(3, scenarios[2]).cells.Instructions;
    expect(instructions.B2).toMatch(/^Level 3 · Test — /);
    expect(instructions.B4).toContain("Test ini tanpa batas waktu; lulus dengan skor 80.");
    expect(instructions.B11).toMatch(/^6\. /);
    expect(instructions.B12).toMatch(/^Kalau sudah selesai, klik Finish/);
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(levelTest));

  it("scores 100 with every answer right, 80 with Q2 wrong (passes), 65 with Q1 wrong too; −5 for the one hint", () => {
    const exam = levelTest.generate(7, scenarios[0]);
    const snapshot = { version: 2 as const, contentVersion: hitungBersyarat.contentVersion, scenarioId: scenarios[0].id, seed: 7, hintQuota: 1, questions: exam.questions };
    const reading = (wrong: number[] = []): WorkbookReading => {
      const data: WorkbookReading["sheets"][string] = {};
      for (const q of exam.questions) {
        for (const [ref, value] of Object.entries(q.key)) {
          const row = ref.slice(1);
          const formula = `COUNTIF(B:B,I${row})+COUNTIFS(B:B,I${row},G:G,">"&$O$3)+SUMIFS(E:E,C:C,$O$2)+MAXIFS(E:E,B:B,I${row})+AVERAGEIF(D:D,Q${row},E:E)`;
          data[ref] = { formula: wrong.includes(q.number) ? null : formula, value, type: "number" };
        }
      }
      return { sheets: { Data: data }, properties: {}, vbaModuleHashes: null, tables: { Data: [] } };
    };
    expect(grade(snapshot, reading(), 0).score).toBe(100);
    expect(grade(snapshot, reading([2]), 0).score).toBe(80);
    expect(grade(snapshot, reading([2, 1]), 0).score).toBe(65);
    expect(grade(snapshot, reading(), 1).score).toBe(95);
    expect(() => grade(snapshot, reading(), 2)).toThrow(/hintQuota/);
  });
});

describe("the real L03-T gate (registry: L01 + L02 + L03)", () => {
  const real = [fondasi, logika, hitungBersyarat] as unknown as LevelModule[];
  const at = (itemId: string, score: number): GradedAttempt => ({ id: `${itemId}-${score}`, itemId, score, startedAt: "2026-11-30T01:00:00Z", receivedAt: "2026-11-30T01:10:00Z" });
  const passed = [at("L01-T", 80), at("L02-T", 80)];

  it("Level 3 is locked until the L02-T passes; then L03-P1 starts", () => {
    expect(canStart(levelProgress([passed[0]], real), real, "L03-P1")).toMatchObject({ ok: false });
    expect(canStart(levelProgress(passed, real), real, "L03-P1")).toEqual({ ok: true, practiceAgain: false });
  });

  it("L03-T opens once the 5 L03 practices each have a graded attempt; 80 passes Level 3", () => {
    const four = ["L03-P1", "L03-P2", "L03-P3", "L03-P4"].map((id) => at(id, 40));
    expect(canStart(levelProgress([...passed, ...four], real), real, "L03-T")).toEqual({ ok: false, reason: "test_locked", toGo: 1 });
    expect(canStart(levelProgress([...passed, ...four, at("L03-P5", 0)], real), real, "L03-T")).toEqual({ ok: true, practiceAgain: false });
    expect(levelProgress([...passed, at("L03-T", 80)], real).slice(0, 3).map((level) => level.state)).toEqual(["passed", "passed", "passed"]);
    expect(levelProgress([...passed, at("L03-T", 79)], real)[2]).toMatchObject({ state: "active", testPassed: false });
  });
});
