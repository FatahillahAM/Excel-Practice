import { describe, expect, it } from "vitest";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P2_TIPS, practice2 } from "./practice-2";
import { scenarios } from "./scenarios";

describe("L03-P2 (SUMIFS)", () => {
  it("is Practice 2: 25 × 4, SUMIF or SUMIFS, SUMIFS for two criteria, no answer given away", () => {
    expect(practice2).toMatchObject({ id: "L03-P2", kind: "practice", number: 2 });
    expectItemRules({
      item: practice2,
      points: [25, 25, 25, 25],
      tips: [P2_TIPS.order, P2_TIPS.check, P2_TIPS.twoCriteria, P2_TIPS.textCell],
      formulas: ["SUMIFS($E$2", "SUMIFS($F$2", "SUMIFS($G$2", "SUMIF($B$2", "$C$2:$C$13,$O$2", "$D$2:$D$13,$O$3"],
    });
  }, 30_000);

  it("computes every key from the generated data and parameters (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice2.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        const shift = param(exam, 2);
        const product = param(exam, 3);
        expect(scenario.products.map((p) => p.name)).toContain(product);
        const total = (f: (b: (typeof batches)[number], line: string) => number) => lines.map((line) => batches.reduce((n, b) => n + (b.line === line ? f(b, line) : 0), 0));
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(total((b) => b.units));
        expect(q2).toEqual(total((b) => b.defects));
        expect(q3).toEqual(total((b) => (b.shift === shift ? b.units : 0)));
        expect(q4).toEqual(total((b) => (b.product === product ? b.downtime : 0)));
        expect(q1.every((value) => (value as number) > 0)).toBe(true);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice2));
});
