import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P4_TIPS, practice4 } from "./practice-4";
import { scenarios } from "./scenarios";

describe("L04-P4 (INDEX and MATCH)", () => {
  it("is Practice 4: 25 × 4, MATCH then INDEX with MATCH, no answer given away", () => {
    expect(practice4).toMatchObject({ id: "L04-P4", kind: "practice", number: 4 });
    expectItemRules({
      item: practice4,
      points: [25, 25, 25, 25],
      tips: [P4_TIPS.match, P4_TIPS.indexMatch, P4_TIPS.swap, P4_TIPS.left],
      formulas: ["MATCH(H2", "MATCH(N2", "INDEX($B$2", "INDEX($E$2", "INDEX($A$2", "$A$2:$A$"],
    });
    const functions = practice4.generate(1, scenarios[0]).questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" ? c.functions : [])));
    expect(functions).toEqual([["MATCH"], ["INDEX", "MATCH"], ["INDEX", "MATCH"], ["INDEX", "MATCH"]]);
  }, 30_000);

  it("computes every key from the generated master, codes and names (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice4.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        const names = columnOf(exam, "N");
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(codes.map((c) => master.map((p) => p.code).indexOf(c as string) + 1));
        expect(q2).toEqual(codes.map((c) => rowWhere(master, "code", c)!.name));
        expect(q3).toEqual(codes.map((c) => rowWhere(master, "code", c)!.price));
        expect(q4).toEqual(names.map((n) => rowWhere(master, "name", n)!.code));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice4));
});
