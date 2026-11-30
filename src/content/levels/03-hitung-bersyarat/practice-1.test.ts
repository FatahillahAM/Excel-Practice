import { describe, expect, it } from "vitest";
import { batchesOf, criteriaOf, expectFreshData, expectItemRules, param } from "./__fixtures__/content-checks";
import { P1_TIPS, practice1 } from "./practice-1";
import { scenarios } from "./scenarios";

describe("L03-P1 (COUNTIFS)", () => {
  it("is Practice 1: 30/35/35, COUNTIF or COUNTIFS, COUNTIFS for two criteria, no answer given away", () => {
    expect(practice1).toMatchObject({ id: "L03-P1", kind: "practice", number: 1 });
    expectItemRules({
      item: practice1,
      points: [30, 35, 35],
      tips: [P1_TIPS.countifs, P1_TIPS.lock, P1_TIPS.operator],
      formulas: ["COUNTIFS($B$2", "COUNTIF($B$2", '">"&$O$3', "$C$2:$C$13,$O$2"],
    });
    const exam = practice1.generate(1, scenarios[0]);
    expect(exam.questions.map((q) => q.checks.flatMap((c) => (c.name === "uses_functions" || c.name === "uses_any_function" ? c.functions : [])))).toEqual([
      ["COUNTIF", "COUNTIFS"],
      ["COUNTIFS"],
      ["COUNTIFS"],
    ]);
  }, 30_000);

  it("computes every key from the generated data and parameters (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice1.generate(seed, scenario);
        const batches = batchesOf(exam);
        const lines = criteriaOf(exam, "I");
        expect(lines).toEqual(scenario.lines);
        const shift = param(exam, 2);
        const limit = param(exam, 3) as number;
        expect(scenario.shifts).toContain(shift);
        const count = (f: (b: (typeof batches)[number], line: string) => boolean) => lines.map((line) => batches.reduce((n, b) => n + (f(b, line) ? 1 : 0), 0));
        const [q1, q2, q3] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(count((b, line) => b.line === line));
        expect(q2).toEqual(count((b, line) => b.line === line && b.shift === shift));
        expect(q3).toEqual(count((b, line) => b.line === line && b.downtime > limit));
        expect(exam.cells.Data.N2).toBe("Shift Dipantau");
        expect(exam.cells.Data.N3).toBe("Batas Downtime (menit)");
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice1));
});
