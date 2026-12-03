import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { P2_TIPS, practice2 } from "./practice-2";
import { scenarios } from "./scenarios";

describe("L05-P2 (LEFT, RIGHT, LEN, MID with FIND)", () => {
  it("is Practice 2: 25/20/20/35, the cutting functions with the row's own code, no answer given away", () => {
    expect(practice2).toMatchObject({ id: "L05-P2", kind: "practice", number: 2 });
    expectItemRules({ item: practice2, points: [25, 20, 20, 35], tips: P2_TIPS, formulas: ['LEFT(A2,FIND("-",A2)-1)', "RIGHT(A2,1)", "LEN(A2)", 'MID(A2,FIND("-",A2)+1'] });
    const fns = practice2.generate(1, scenarios[0]).questions.map((q) => q.checks.find((c) => c.name === "uses_functions"));
    expect(fns.map((c) => (c as { functions: string[] }).functions)).toEqual([["LEFT", "FIND"], ["RIGHT"], ["LEN"], ["MID", "FIND"]]);
  }, 30_000);

  it("cuts every code at its dashes; a fixed length cannot give every answer (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice2.generate(seed, scenario);
        const codes = columnOf(exam, "A") as string[];
        const [q1, q2, q3, q4] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(codes.map((c) => c.split("-")[0]));
        expect(q2).toEqual(codes.map((c) => c.split("-")[2]));
        expect(q3).toEqual(codes.map((c) => c.length));
        expect(q4).toEqual(codes.map((c) => c.split("-")[1]));
        for (const code of codes) expect(code).toMatch(new RegExp(`^${scenario.codePrefix}\\d{1,2}-\\d{3,5}-[ABC]$`));
        expect(new Set((q1 as string[]).map((s) => s.length)).size, `${scenario.id} seed ${seed}: LEFT(…,n)`).toBeGreaterThan(1);
        expect(new Set((q4 as string[]).map((s) => s.length)).size, `${scenario.id} seed ${seed}: MID(…,…,n)`).toBeGreaterThan(1);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice2));
});
