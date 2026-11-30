import { describe, expect, it } from "vitest";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P3_TIPS } from "./practice-3";
import { P5_TIPS, practice5 } from "./practice-5";
import { scenarios } from "./scenarios";

describe("L03-P5 (mixed, criteria cells and $)", () => {
  it("is Practice 5: 40/30/30, the grid requires $I2 and J$1, no answer given away", () => {
    expect(practice5).toMatchObject({ id: "L03-P5", kind: "practice", number: 5 });
    expectItemRules({
      item: practice5,
      points: [40, 30, 30],
      tips: [P5_TIPS.mixed, P5_TIPS.product, P3_TIPS.averageifs],
      formulas: ["COUNTIFS($B$2", "SUMIFS($E$2", "AVERAGEIFS($E$2", "AVERAGEIF($D$2", "$C$2:$C$13,J$1"],
    });
    const refs = practice5.generate(1, scenarios[0]).questions[0].checks.flatMap((c) => (c.name === "uses_reference" ? [c.ref] : []));
    expect(refs).toEqual(["$I2", "J$1"]);
  }, 30_000);

  it("computes the lines × shifts grid and the product table from the generated data (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice5.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        const products = criteriaOf(exam, "Q");
        const shift = param(exam, 2);
        const shifts = scenario.shifts.map((_, c) => exam.cells.Data[`${"JKL"[c]}1`]);
        expect(shifts).toEqual(scenario.shifts);
        const [grid, units, mean] = exam.questions.map((q) => q.key);
        expect(exam.questions[0].range).toBe(`J2:${"JKL"[shifts.length - 1]}${lines.length + 1}`);
        lines.forEach((line, r) =>
          shifts.forEach((s, c) => expect(grid[`${"JKL"[c]}${r + 2}`]).toBe(batches.filter((b) => b.line === line && b.shift === s).length)),
        );
        expect(Object.values(units)).toEqual(products.map((p) => batches.filter((b) => b.product === p && b.shift === shift).reduce((n, b) => n + b.units, 0)));
        expect(Object.values(mean)).toEqual(
          products.map((p) => {
            const of = batches.filter((b) => b.product === p).map((b) => b.units);
            expect(of.length).toBeGreaterThan(0);
            return of.reduce((a, b) => a + b, 0) / of.length;
          }),
        );
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice5));
});
