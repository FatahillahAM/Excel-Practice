import { describe, expect, it } from "vitest";
import type { LevelModule } from "@/core/content/level-module";
import { availableLevelsComplete, canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { LAST_AVAILABLE_LEVEL, levels } from "../index";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { cell, keyValues, logOf, sorted, unique } from "./__fixtures__/log";
import { practice1 } from "./practice-1";
import { scenarios } from "./scenarios";
import { TEST_TIPS, levelTest } from "./test";

describe("L06-T (P1–P5 mixed)", () => {
  it("is the Test: 15/15/20/20/15/15, no answer given away", () => {
    expect(levelTest).toMatchObject({ id: "L06-T", kind: "test", number: 6 });
    expect(levelTest.materi).toBeUndefined();
    expectItemRules({ item: levelTest, points: [15, 15, 20, 20, 15, 15], tips: TEST_TIPS, formulas: ["UNIQUE(B2:B", "UNIQUE(C2:C", "*(D2:D", "SORTBY(A2:A", "SUMIFS(E2:E", "FILTER(C2:C"] });
  }, 30_000);

  it("computes every key from the log and V2:V3 (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = levelTest.generate(seed, scenario);
        const log = logOf(exam);
        const [machine, shift] = [cell(exam, "V2"), cell(exam, "V3")];
        const where = `${scenario.id} seed ${seed}`;
        const machines = unique(log.map((r) => r.machine));
        expect(keyValues(exam, 1), where).toEqual(sorted(machines));
        expect(sorted(machines), where).not.toEqual(machines);
        expect(keyValues(exam, 2), where).toEqual([unique(log.map((r) => r.product)).length]);
        expect(keyValues(exam, 3), where).toEqual(log.filter((r) => r.machine === machine && r.shift === shift).map((r) => r.code));
        expect(new Set(log.map((r) => r.rejects)).size, where).toBe(log.length);
        expect(keyValues(exam, 4), where).toEqual([...log].sort((a, b) => b.rejects - a.rejects).map((r) => r.code));
        const ofMachine = log.filter((r) => r.machine === machine);
        expect(keyValues(exam, 5), where).toEqual([ofMachine.reduce((s, r) => s + r.qty, 0) - ofMachine.reduce((s, r) => s + r.rejects, 0)]);
        expect(keyValues(exam, 6), where).toEqual(sorted(unique(ofMachine.map((r) => r.product))));
      }
    }
  });

  it("shares Tips with the practices (one id, one content)", () => {
    expect(levelTest.generate(1, scenarios[0]).questions[0].tip).toEqual(practice1.generate(1, scenarios[0]).questions[0].tip);
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(levelTest));
});

describe("the real L06 gate (registry: L01–L07)", () => {
  const real = levels as unknown as LevelModule[];
  const at = (itemId: string, score: number): GradedAttempt => ({ id: `${itemId}-${score}`, itemId, score, startedAt: "2026-12-03T01:00:00Z", receivedAt: "2026-12-03T01:10:00Z" });
  const practices = (level: number) => [1, 2, 3, 4, 5].map((n) => at(`L0${level}-P${n}`, 10));
  const passed = [1, 2, 3, 4].flatMap((n) => [...practices(n), at(`L0${n}-T`, 80)]);

  it("Level 6 opens once Test L05 passes; its Test after five practices; passing it opens Level 7 (6.4), Level 8 locked, Level 9 Under Construction", () => {
    const l05 = [...passed, ...practices(5)];
    expect(canStart(levelProgress([...l05, at("L05-T", 79)], real), real, "L06-P1")).toEqual({ ok: false, reason: "level_locked" });
    const open = [...l05, at("L05-T", 80)];
    expect(canStart(levelProgress(open, real), real, "L06-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(levelProgress([...open, ...practices(6).slice(0, 4)], real), real, "L06-T")).toEqual({ ok: false, reason: "test_locked", toGo: 1 });
    expect(canStart(levelProgress([...open, ...practices(6)], real), real, "L06-T")).toEqual({ ok: true, practiceAgain: false });
    const done = levelProgress([...open, ...practices(6), at("L06-T", 80)], real);
    expect(done.map((level) => level.state)).toEqual([...Array(6).fill("passed"), "active", "locked", "under_construction"]);
    expect(availableLevelsComplete(done)).toBe(false);
    expect(canStart(done, real, "L07-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(done, real, "L08-P1")).toEqual({ ok: false, reason: "level_locked" });
    expect(canStart(done, real, "L09-P1")).toEqual({ ok: false, reason: "under_construction" });
  });

  it("a passed Test L06 is no longer the end of what is available (Level 7 has content, data-driven)", () => {
    expect(LAST_AVAILABLE_LEVEL).toBe(8);
  });
});
