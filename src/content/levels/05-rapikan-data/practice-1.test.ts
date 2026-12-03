import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { P1_TIPS, practice1 } from "./practice-1";
import { scenarios } from "./scenarios";

/** `TRIM`, `CLEAN`, `PROPER` written out again (independent of `parts.ts`). */
const trim = (s: string) => s.split(" ").filter((w) => w !== "").join(" ");
const clean = (s: string) => [...s].filter((ch) => ch.charCodeAt(0) >= 32).join("");
const proper = (s: string) => s.toLowerCase().replace(/(^|[^a-z])([a-z])/g, (_, before: string, letter: string) => before + letter.toUpperCase());

describe("L05-P1 (TRIM, CLEAN, PROPER, UPPER)", () => {
  it("is Practice 1: 35/35/30, the text functions with the row's own cell, no answer given away", () => {
    expect(practice1).toMatchObject({ id: "L05-P1", kind: "practice", number: 1 });
    expectItemRules({ item: practice1, points: [35, 35, 30], tips: P1_TIPS, formulas: ["PROPER(TRIM(A2", "TRIM(CLEAN(B2", "UPPER(TRIM(C2"] });
    const checks = practice1.generate(1, scenarios[0]).questions.map((q) => q.checks.slice(3));
    expect(checks).toEqual([
      [{ name: "uses_functions", functions: ["TRIM", "PROPER"] }, { name: "uses_reference", ref: "A2", anyDollar: true }],
      [{ name: "uses_functions", functions: ["CLEAN", "TRIM"] }, { name: "uses_reference", ref: "B2", anyDollar: true }],
      [{ name: "uses_functions", functions: ["TRIM", "UPPER"] }, { name: "uses_reference", ref: "C2", anyDollar: true }],
    ]);
  }, 30_000);

  it("computes every key from the raw text, and the raw text really is messy (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice1.generate(seed, scenario);
        const [operators, products, lines] = ["A", "B", "C"].map((c) => columnOf(exam, c) as string[]);
        const [q1, q2, q3] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(operators.map((s) => proper(trim(s))));
        expect(q2).toEqual(products.map((s) => trim(clean(s))));
        expect(q3).toEqual(lines.map((s) => trim(s).toUpperCase()));
        for (const s of operators) expect(s, scenario.id).not.toBe(trim(s));
        // At least one line break between words: TRIM alone leaves it, so the value check catches a missing CLEAN.
        expect(products.some((s) => trim(s).trim() !== trim(clean(s))), `${scenario.id} seed ${seed}`).toBe(true);
        for (const s of q2 as string[]) expect(scenario.products).toContain(s);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice1));
});
