import { describe, expect, it } from "vitest";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { keyValues, logOf, unique } from "./__fixtures__/log";
import { P1_TIPS, practice1 } from "./practice-1";
import { scenarios } from "./scenarios";

describe("L06-P1 (UNIQUE, COUNTA)", () => {
  it("is Practice 1: 25 × 4, three spills and one count, no answer given away", () => {
    expect(practice1).toMatchObject({ id: "L06-P1", kind: "practice", number: 1 });
    expectItemRules({ item: practice1, points: [25, 25, 25, 25], tips: P1_TIPS, formulas: ["UNIQUE(B2:B", "UNIQUE(C2:C", "UNIQUE(B2:C", "COUNTA(UNIQUE(C2"] });
    const checks = practice1.generate(1, scenarios[0]).questions.map((q) => q.checks.map((c) => c.name));
    expect(checks.slice(0, 3)).toEqual(Array(3).fill(["formula_present", "not_hard_coded", "uses_functions", "spills", "value_equals_key"]));
    expect(checks[3]).toEqual(["formula_present", "not_hard_coded", "uses_functions", "value_equals_key"]);
  }, 30_000);

  it("computes every key from the log, and UNIQUE really removes rows (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice1.generate(seed, scenario);
        const log = logOf(exam);
        const where = `${scenario.id} seed ${seed}`;
        expect(keyValues(exam, 1), where).toEqual(unique(log.map((r) => r.machine)));
        expect(keyValues(exam, 2), where).toEqual(unique(log.map((r) => r.product)));
        const pairs = unique(log.map((r) => `${r.machine}|${r.product}`));
        expect(keyValues(exam, 3), where).toEqual(pairs.flatMap((pair) => pair.split("|")));
        expect(pairs.length, where).toBeLessThan(log.length);
        expect(keyValues(exam, 4), where).toEqual([unique(log.map((r) => r.product)).length]);
        expect(exam.questions[2].range, where).toBe(`L2:M${pairs.length + 1}`);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice1));
});
