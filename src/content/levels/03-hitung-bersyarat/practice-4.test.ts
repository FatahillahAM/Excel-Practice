import { describe, expect, it } from "vitest";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P4_TIPS, practice4 } from "./practice-4";
import { scenarios } from "./scenarios";

describe("L03-P4 (MAXIFS, MINIFS)", () => {
  it("is Practice 4: 25 × 4, MAXIFS and MINIFS required, no answer given away", () => {
    expect(practice4).toMatchObject({ id: "L03-P4", kind: "practice", number: 4 });
    expectItemRules({
      item: practice4,
      points: [25, 25, 25, 25],
      tips: [P4_TIPS.maxifs, P4_TIPS.zero, P4_TIPS.more, P4_TIPS.fill],
      formulas: ["MAXIFS($E$2", "MINIFS($E$2", "MAXIFS($G$2", "$C$2:$C$13,$O$2", "$D$2:$D$13,$O$3"],
    });
    const functions = practice4.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" ? c.functions : [])));
    expect(functions).toEqual([["MAXIFS"], ["MINIFS"], ["MAXIFS"], ["MINIFS"]]);
  }, 30_000);

  it("computes every key from the matching batches, never from an empty match (R2: 0 is never 'no match')", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice4.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        const shift = param(exam, 2);
        const product = param(exam, 3);
        const of = (f: (b: (typeof batches)[number], line: string) => boolean, field: (b: (typeof batches)[number]) => number, pickFn: (...v: number[]) => number) =>
          lines.map((line) => {
            const values = batches.filter((b) => f(b, line)).map(field);
            expect(values.length, `${scenario.id} ${seed} ${line}`).toBeGreaterThan(0);
            return pickFn(...values);
          });
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(of((b, line) => b.line === line, (b) => b.units, Math.max));
        expect(q2).toEqual(of((b, line) => b.line === line, (b) => b.units, Math.min));
        expect(q3).toEqual(of((b, line) => b.line === line && b.shift === shift, (b) => b.downtime, Math.max));
        expect(q4).toEqual(of((b, line) => b.line === line && b.product === product, (b) => b.units, Math.min));
        expect(q3.every((value) => (value as number) > 0)).toBe(true);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice4));
});
