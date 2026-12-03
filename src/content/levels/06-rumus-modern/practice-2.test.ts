import { describe, expect, it } from "vitest";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { cell, keyValues, logOf } from "./__fixtures__/log";
import { P2_TIPS, practice2 } from "./practice-2";
import { scenarios } from "./scenarios";

describe("L06-P2 (FILTER: one and two criteria, if_empty)", () => {
  it("is Practice 2: 25 × 4, three spills and the if_empty answer, no answer given away", () => {
    expect(practice2).toMatchObject({ id: "L06-P2", kind: "practice", number: 2 });
    expectItemRules({ item: practice2, points: [25, 25, 25, 25], tips: P2_TIPS, formulas: ["B2:B", "(B2:B", "(C2:C", "\"Tidak ada\")"] });
  }, 30_000);

  it("computes every key from the log and the criteria cells Q2:Q6 (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice2.generate(seed, scenario);
        const log = logOf(exam);
        const [machine, shift, a, b, limit] = ["Q2", "Q3", "Q4", "Q5", "Q6"].map((ref) => cell(exam, ref));
        const where = `${scenario.id} seed ${seed}`;
        const q1 = log.filter((r) => r.machine === machine).map((r) => r.code);
        const q2 = log.filter((r) => r.machine === machine && r.shift === shift).map((r) => r.code);
        expect(keyValues(exam, 1), where).toEqual(q1);
        expect(keyValues(exam, 2), where).toEqual(q2);
        expect(q2.length, where).toBeLessThan(q1.length);
        expect(keyValues(exam, 3), where).toEqual(log.filter((r) => r.product === a || r.product === b).map((r) => r.code));
        expect(a, where).not.toBe(b);
        // No batch of the machine is above the limit, but some other batch is: the limit is not absurd.
        expect(log.some((r) => r.machine === machine && r.rejects > (limit as number)), where).toBe(false);
        expect(log.some((r) => r.rejects > (limit as number)), where).toBe(true);
        expect(keyValues(exam, 4), where).toEqual(["Tidak ada"]);
        for (const q of exam.questions.slice(0, 3)) expect(Object.keys(q.key).length, where).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice2));
});
