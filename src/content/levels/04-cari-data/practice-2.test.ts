import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P2_TIPS, practice2 } from "./practice-2";
import { scenarios } from "./scenarios";

describe("L04-P2 (XLOOKUP)", () => {
  it("is Practice 2: 25 × 4, XLOOKUP only (VLOOKUP not accepted), no answer given away", () => {
    expect(practice2).toMatchObject({ id: "L04-P2", kind: "practice", number: 2 });
    expectItemRules({
      item: practice2,
      points: [25, 25, 25, 25],
      tips: [P2_TIPS.xlookup, P2_TIPS.sameHeight, P2_TIPS.anyColumn, P2_TIPS.inFormula],
      formulas: ["XLOOKUP(H2", "$A$2:$A$", "$B$2:$B$", "$D$2:$D$", "$E$2:$E$", "I2*"],
    });
    const functions = practice2.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" || c.name === "uses_any_function" ? c.functions : [])));
    expect(functions).toEqual([["XLOOKUP"], ["XLOOKUP"], ["XLOOKUP"], ["XLOOKUP"]]);
  }, 30_000);

  it("computes every key from the generated master, codes and Jumlah (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice2.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        const qty = columnOf(exam, "I") as number[];
        const row = (c: unknown) => rowWhere(master, "code", c)!;
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(codes.map((c) => row(c).name));
        expect(q2).toEqual(codes.map((c) => row(c).stock));
        expect(q3).toEqual(codes.map((c) => row(c).price));
        expect(q4).toEqual(codes.map((c, i) => qty[i] * row(c).price));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice2));
});
