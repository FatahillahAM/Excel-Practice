import { describe, expect, it } from "vitest";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { cell, keyValues, logOf } from "./__fixtures__/log";
import { P4_TIPS, practice4 } from "./practice-4";
import { scenarios } from "./scenarios";

describe("L06-P4 (LET)", () => {
  it("is Practice 4: 35/35/30, LET in every answer, no answer given away", () => {
    expect(practice4).toMatchObject({ id: "L06-P4", kind: "practice", number: 4 });
    expectItemRules({ item: practice4, points: [35, 35, 30], tips: P4_TIPS, formulas: ["SUMIFS(F2:F", "FILTER(E2:E", "F2:F7/E2:E", "F2:F14/E2:E"] });
    for (const q of practice4.generate(1, scenarios[0]).questions) expect(q.checks.find((c) => c.name === "uses_functions")).toMatchObject({ functions: expect.arrayContaining(["LET"]) });
  }, 30_000);

  it("computes every key from the log; the limit keeps clear of every rate (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice4.generate(seed, scenario);
        const log = logOf(exam);
        const where = `${scenario.id} seed ${seed}`;
        const ofMachine = log.filter((r) => r.machine === cell(exam, "N2"));
        expect(keyValues(exam, 1)[0], where).toBeCloseTo(ofMachine.reduce((s, r) => s + r.rejects, 0) / ofMachine.reduce((s, r) => s + r.qty, 0), 12);
        const qty = log.filter((r) => r.shift === cell(exam, "N3")).map((r) => r.qty);
        expect(keyValues(exam, 2), where).toEqual([Math.max(...qty) - Math.min(...qty)]);
        const limit = cell(exam, "N4") as number;
        expect(Math.abs(Math.round(limit * 10_000) - limit * 10_000), where).toBeLessThan(1e-6);
        for (const r of log) expect(Math.abs(r.rejects / r.qty - limit), where).toBeGreaterThan(1e-6);
        expect(keyValues(exam, 3), where).toEqual(log.filter((r) => r.rejects / r.qty > limit).map((r) => r.code));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice4));
});
