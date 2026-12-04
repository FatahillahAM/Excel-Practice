import { describe, expect, it } from "vitest";
import { MAX_QUESTIONS, type LevelModule } from "@/core/content/level-module";
import { availableLevelsComplete, canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { grade } from "@/core/grading";
import type { WorkbookReading } from "@/adapters/workbook/read";
import { levels } from "..";
import { cariData } from ".";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P1_TIPS } from "./practice-1";
import { scenarios } from "./scenarios";
import { TEST_TIPS, levelTest } from "./test";

describe("L04-T (Level 4 Test)", () => {
  it("is item 6 of Level 4, a test without Materi, registered in the module with hint quota 0", () => {
    expect(levelTest).toMatchObject({ id: "L04-T", kind: "test", number: 6 });
    expect(levelTest.materi).toBeUndefined();
    expect(cariData.items).toContain(levelTest);
    expect(cariData.hintQuota).toBe(0);
  });

  it("has six questions (MAX_QUESTIONS) of 15–20 points summing to 100 and the practices' Tips, no answer given away", () => {
    expect(MAX_QUESTIONS).toBe(6);
    expectItemRules({
      item: levelTest,
      points: [15, 20, 15, 15, 20, 15],
      tips: Object.values(TEST_TIPS),
      formulas: ["VLOOKUP(H2", "XLOOKUP(H2", "XLOOKUP(Q2", "MATCH(H2", "MATCH(N2", "$A$2:$A$", "$A$2:$E$", "I2*"],
    });
    expect(TEST_TIPS.exact).toBe(P1_TIPS.exact);
    const functions = levelTest.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" || c.name === "uses_any_function" ? c.functions : [])));
    expect(functions).toEqual([["VLOOKUP"], ["XLOOKUP"], ["XLOOKUP", "VLOOKUP", "INDEX"], ["MATCH"], ["XLOOKUP", "INDEX"], ["XLOOKUP"]]);
  }, 30_000);

  it("computes every key from the generated data (R2)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const exam = levelTest.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        const qty = columnOf(exam, "I") as number[];
        const names = columnOf(exam, "N");
        const checked = columnOf(exam, "Q");
        const row = (c: unknown) => rowWhere(master, "code", c)!;
        const keys = exam.questions.map((q) => Object.values(q.key));
        expect(keys[0]).toEqual(codes.map((c) => row(c).name));
        expect(keys[1]).toEqual(codes.map((c) => row(c).price));
        expect(keys[2]).toEqual(codes.map((c, i) => qty[i] * row(c).price));
        expect(keys[3]).toEqual(codes.map((c) => master.findIndex((p) => p.code === c) + 1));
        expect(keys[4]).toEqual(names.map((n) => rowWhere(master, "name", n)!.code));
        expect(keys[5]).toEqual(checked.map((c) => rowWhere(master, "code", c)?.name ?? "Tidak ada"));
        expect(keys[5]).toContain("Tidak ada");
      }
    }
  });

  it("says there is no time limit and the pass mark, keeping the Finish line on B12", () => {
    const instructions = levelTest.generate(3, scenarios[2]).cells.Instructions;
    expect(instructions.B2).toMatch(/^Level 4 · Test — /);
    expect(instructions.B4).toContain("Test ini tanpa batas waktu; lulus dengan skor 80.");
    expect(instructions.B11).toMatch(/^6\. /);
    expect(instructions.B12).toMatch(/^Kalau sudah selesai, klik Finish/);
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(levelTest));

  it("scores 100 with every answer right, 80 with Q2 wrong (passes), 65 with Q1 wrong too; no hint can be used", () => {
    const exam = levelTest.generate(7, scenarios[0]);
    const snapshot = { version: 2 as const, contentVersion: cariData.contentVersion, scenarioId: scenarios[0].id, seed: 7, hintQuota: 0, questions: exam.questions };
    const reading = (wrong: number[] = []): WorkbookReading => {
      const data: WorkbookReading["sheets"][string] = {};
      for (const q of exam.questions) {
        for (const [ref, value] of Object.entries(q.key)) {
          const row = ref.slice(1);
          const formula = `VLOOKUP(H${row},A:E,2,0)&XLOOKUP(H${row},A:A,E:E)&I${row}&INDEX(A:A,MATCH(N${row},B:B,0))&XLOOKUP(Q${row},A:A,B:B,"x")`;
          data[ref] = { formula: wrong.includes(q.number) ? null : formula, value, type: typeof value === "number" ? "number" : "string" };
        }
      }
      return { sheets: { Data: data }, properties: {}, vbaModuleHashes: null, tables: { Data: [] } };
    };
    expect(grade(snapshot, reading(), 0).score).toBe(100);
    expect(grade(snapshot, reading([2]), 0).score).toBe(80);
    expect(grade(snapshot, reading([2, 1]), 0).score).toBe(65);
    expect(() => grade(snapshot, reading(), 1)).toThrow(/hintQuota/);
  });
});

describe("the real L04-T gate (registry: L01–L05)", () => {
  const real = levels as unknown as LevelModule[];
  const at = (itemId: string, score: number): GradedAttempt => ({ id: `${itemId}-${score}`, itemId, score, startedAt: "2026-12-01T01:00:00Z", receivedAt: "2026-12-01T01:10:00Z" });
  const passed = [at("L01-T", 80), at("L02-T", 80), at("L03-T", 80)];

  it("Level 4 is locked until the L03-T passes; then L04-P1 starts", () => {
    expect(canStart(levelProgress(passed.slice(0, 2), real), real, "L04-P1")).toMatchObject({ ok: false });
    expect(canStart(levelProgress(passed, real), real, "L04-P1")).toEqual({ ok: true, practiceAgain: false });
  });

  it("L04-T opens after the 5 practices; 80 passes Level 4 and opens Level 5 (6.2); Levels 6–7 locked, Levels 8–9 Under Construction", () => {
    const four = ["L04-P1", "L04-P2", "L04-P3", "L04-P4"].map((id) => at(id, 40));
    expect(canStart(levelProgress([...passed, ...four], real), real, "L04-T")).toEqual({ ok: false, reason: "test_locked", toGo: 1 });
    expect(canStart(levelProgress([...passed, ...four, at("L04-P5", 0)], real), real, "L04-T")).toEqual({ ok: true, practiceAgain: false });
    const done = levelProgress([...passed, at("L04-T", 80)], real);
    expect(done.map((level) => level.state)).toEqual(["passed", "passed", "passed", "passed", "active", "locked", "locked", ...Array(2).fill("under_construction")]);
    expect(availableLevelsComplete(done)).toBe(false);
    expect(canStart(done, real, "L05-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(done, real, "L05-P2")).toEqual({ ok: false, reason: "practice_locked" });
    expect(levelProgress([...passed, at("L04-T", 79)], real)[3]).toMatchObject({ state: "active", testPassed: false });
    expect(canStart(levelProgress([...passed, at("L04-T", 79)], real), real, "L05-P1")).toEqual({ ok: false, reason: "level_locked" });
  });
});
