import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P5_TIPS, practice5 } from "./practice-5";
import { scenarios } from "./scenarios";

describe("L04-P5 (any lookup)", () => {
  it("is Practice 5: 25 × 4, any lookup by code, XLOOKUP or INDEX by name, no answer given away", () => {
    expect(practice5).toMatchObject({ id: "L04-P5", kind: "practice", number: 5 });
    expectItemRules({
      item: practice5,
      points: [25, 25, 25, 25],
      tips: [P5_TIPS.choose, P5_TIPS.check, P5_TIPS.byName, P5_TIPS.trim],
      formulas: ["LOOKUP(H2", "LOOKUP(N2", "$A$2:$A$", "$B$2:$B$", "I2*"],
    });
    const functions = practice5.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_any_function" ? c.functions : [])));
    expect(functions).toEqual([["XLOOKUP", "VLOOKUP", "INDEX"], ["XLOOKUP", "VLOOKUP", "INDEX"], ["XLOOKUP", "INDEX"], ["XLOOKUP", "INDEX"]]);
  }, 30_000);

  it("computes every key from the generated master, orders and names (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice5.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        const qty = columnOf(exam, "I") as number[];
        const names = columnOf(exam, "N");
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(codes.map((c) => rowWhere(master, "code", c)!.category));
        expect(q2).toEqual(codes.map((c, i) => qty[i] * rowWhere(master, "code", c)!.price));
        expect(q3).toEqual(names.map((n) => rowWhere(master, "name", n)!.code));
        expect(q4).toEqual(names.map((n) => rowWhere(master, "name", n)!.stock));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice5));
});
