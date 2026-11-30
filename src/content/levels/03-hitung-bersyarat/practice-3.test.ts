import { describe, expect, it } from "vitest";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P3_TIPS, practice3 } from "./practice-3";
import { scenarios } from "./scenarios";

describe("L03-P3 (AVERAGEIFS)", () => {
  it("is Practice 3: 30/35/35, AVERAGEIF or AVERAGEIFS, AVERAGEIFS for two criteria, no answer given away", () => {
    expect(practice3).toMatchObject({ id: "L03-P3", kind: "practice", number: 3 });
    expectItemRules({
      item: practice3,
      points: [30, 35, 35],
      tips: [P3_TIPS.averageifs, P3_TIPS.decimals, P3_TIPS.limit],
      formulas: ["AVERAGEIFS($E$2", "AVERAGEIF($B$2", '">"&$O$3', "$C$2:$C$13,$O$2"],
    });
  }, 30_000);

  it("computes every key as the average of the matching batches, each with at least one match (R2, no #DIV/0!)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice3.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        const shift = param(exam, 2);
        const limit = param(exam, 3) as number;
        const mean = (f: (b: (typeof batches)[number], line: string) => boolean) =>
          lines.map((line) => {
            const units = batches.filter((b) => f(b, line)).map((b) => b.units);
            expect(units.length, `${scenario.id} ${seed} ${line}`).toBeGreaterThan(0);
            return units.reduce((a, b) => a + b, 0) / units.length;
          });
        const [q1, q2, q3] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(mean((b, line) => b.line === line));
        expect(q2).toEqual(mean((b, line) => b.line === line && b.shift === shift));
        expect(q3).toEqual(mean((b, line) => b.line === line && b.downtime > limit));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice3));
});
