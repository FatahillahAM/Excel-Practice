import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules, masterOf, rowWhere } from "./__fixtures__/content-checks";
import { P3_TIPS, practice3 } from "./practice-3";
import { scenarios } from "./scenarios";

describe("L04-P3 (XLOOKUP if_not_found, copied right)", () => {
  it("is Practice 3: 30/30/40, XLOOKUP, the grid locks the code column, no answer given away", () => {
    expect(practice3).toMatchObject({ id: "L04-P3", kind: "practice", number: 3 });
    expectItemRules({
      item: practice3,
      points: [30, 30, 40],
      tips: [P3_TIPS.notFound, P3_TIPS.zero, P3_TIPS.mixedRef],
      formulas: ["XLOOKUP(H2", "XLOOKUP($H2", '"TIDAKADA")', ",0)", "C$2:C$"],
    });
    const exam = practice3.generate(1, scenarios[0]);
    expect(exam.questions[2].checks).toContainEqual({ name: "uses_reference", ref: "$H2" });
    expect(exam.questions[2].checks.some((c) => c.name === "uses_reference" && c.anyDollar)).toBe(false);
  }, 30_000);

  it("computes every key from the generated master and codes; missing codes give Tidak ada / 0 (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice3.generate(seed, scenario);
        const master = masterOf(exam);
        const codes = columnOf(exam, "H");
        const missing = codes.filter((c) => rowWhere(master, "code", c) === undefined);
        expect(missing.length).toBeGreaterThanOrEqual(1);
        expect(missing.length).toBeLessThanOrEqual(2);
        const [q1, q2, q3] = exam.questions.map((q) => q.key);
        expect(Object.values(q1)).toEqual(codes.map((c) => rowWhere(master, "code", c)?.name ?? "Tidak ada"));
        expect(Object.values(q2)).toEqual(codes.map((c) => rowWhere(master, "code", c)?.price ?? 0));
        codes.forEach((c, i) => {
          const part = rowWhere(master, "code", c);
          expect(q3[`K${i + 2}`]).toBe(part?.category ?? "Tidak ada");
          expect(q3[`L${i + 2}`]).toBe(part?.stock ?? "Tidak ada");
        });
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice3));
});
