import { describe, expect, it } from "vitest";
import { DATA_SHEET, type LevelModule } from "@/core/content/level-module";
import { availableLevelsComplete, canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { levels } from "@/content/levels";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { practice2 } from "./practice-2";
import { scenarios } from "./scenarios";
import { TEST_TIPS, levelTest } from "./test";

describe("L05-T", () => {
  it("is the Test: six questions over P1–P4 skills, 15/15/20/15/15/20, no Materi", () => {
    expect(levelTest).toMatchObject({ id: "L05-T", kind: "test", number: 6 });
    expect(levelTest.materi).toBeUndefined();
    expectItemRules({
      item: levelTest,
      points: [15, 15, 20, 15, 15, 20],
      tips: TEST_TIPS,
      formulas: ["PROPER(TRIM(B2", 'LEFT(A2,FIND("-",A2)-1)', "DATE(C2,D2,E2)", "EDATE(J2,F2)", "COUNTIF($A$2:$A$"],
    });
  }, 30_000);

  it("keys every question from the log; the copy keeps the first occurrences (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = levelTest.generate(seed, scenario);
        const data = exam.cells[DATA_SHEET];
        const codes = columnOf(exam, "A") as string[];
        const n = codes.length;
        const q = exam.questions.map((question) => Object.values(question.key));
        expect(q[1]).toEqual(codes.map((c) => c.split("-")[0]));
        expect(q[4]).toEqual(codes.map((c) => codes.filter((o) => o === c).length));
        const firsts = codes.map((c, i) => [c, data[`G${i + 2}`]] as const).filter(([c], i) => codes.indexOf(c) === i);
        expect(n - firsts.length).toBe(2);
        expect(q[5]).toEqual([...firsts.flatMap(([c, qty]) => [c, qty]), ...Array((n - firsts.length) * 2).fill("")]);
        expect(q[0].every((name) => /^([A-Z][a-z]+ ?)+$/.test(String(name)))).toBe(true);
      }
    }
  });

  it("shares Tips with the practices (one id, one content)", () => {
    const p2 = practice2.generate(1, scenarios[0]).questions[0].tip;
    expect(levelTest.generate(1, scenarios[0]).questions[1].tip).toEqual(p2);
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(levelTest));
});

describe("the real L05 gate (registry: L01–L06)", () => {
  const real = levels as unknown as LevelModule[];
  const at = (itemId: string, score: number): GradedAttempt => ({ id: `${itemId}-${score}`, itemId, score, startedAt: "2026-12-03T01:00:00Z", receivedAt: "2026-12-03T01:10:00Z" });
  const passed = [1, 2, 3, 4].map((n) => at(`L0${n}-T`, 80));

  it("Level 5 opens once Test L04 passes; its Test after five practices; passing it opens Level 6 (6.3), Levels 7–8 locked, Level 9 Under Construction", () => {
    expect(canStart(levelProgress(passed.slice(0, 3), real), real, "L05-P1")).toEqual({ ok: false, reason: "level_locked" });
    expect(canStart(levelProgress(passed, real), real, "L05-P1")).toEqual({ ok: true, practiceAgain: false });
    const five = [1, 2, 3, 4, 5].map((n) => at(`L05-P${n}`, 10));
    expect(canStart(levelProgress([...passed, ...five.slice(0, 4)], real), real, "L05-T")).toEqual({ ok: false, reason: "test_locked", toGo: 1 });
    expect(canStart(levelProgress([...passed, ...five], real), real, "L05-T")).toEqual({ ok: true, practiceAgain: false });
    const done = levelProgress([...passed, ...five, at("L05-T", 80)], real);
    expect(done.map((level) => level.state)).toEqual(["passed", "passed", "passed", "passed", "passed", "active", "locked", "locked", "under_construction"]);
    expect(availableLevelsComplete(done)).toBe(false);
    expect(canStart(done, real, "L06-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(done, real, "L07-P1")).toEqual({ ok: false, reason: "level_locked" });
    expect(canStart(done, real, "L08-P1")).toEqual({ ok: false, reason: "level_locked" });
    expect(canStart(done, real, "L09-P1")).toEqual({ ok: false, reason: "under_construction" });
  });
});
