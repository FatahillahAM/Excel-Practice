import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P1_TIPS, practice1 } from "./practice-1";
import { scenarios } from "./scenarios";

describe("L04-P1 (VLOOKUP exact)", () => {
  it("is Practice 1: 35/30/35, VLOOKUP with the row's own code, no answer given away", () => {
    expect(practice1).toMatchObject({ id: "L04-P1", kind: "practice", number: 1 });
    expectItemRules({
      item: practice1,
      points: [35, 30, 35],
      tips: [P1_TIPS.vlookup, P1_TIPS.exact, P1_TIPS.lockTable],
      formulas: ["VLOOKUP(H2", "VLOOKUP($H2", "$A$2:$E$", ",2,FALSE", ",3,FALSE", ",5,FALSE"],
    });
    const checks = practice1.generate(1, scenarios[0]).questions.map((q) => q.checks.slice(3));
    for (const c of checks) expect(c).toEqual([{ name: "uses_functions", functions: ["VLOOKUP"] }, { name: "uses_reference", ref: "H2", anyDollar: true }]);
  }, 30_000);

  it("computes every key from the generated master and codes (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice1.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        expect(new Set(codes).size).toBe(codes.length);
        const [q1, q2, q3] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(codes.map((c) => rowWhere(master, "code", c)!.name));
        expect(q2).toEqual(codes.map((c) => rowWhere(master, "code", c)!.category));
        expect(q3).toEqual(codes.map((c) => rowWhere(master, "code", c)!.price));
        const sorted = [...master.map((p) => p.code)].sort();
        expect(master.map((p) => p.code)).not.toEqual(sorted);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice1));
});
