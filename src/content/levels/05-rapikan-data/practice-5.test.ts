import { describe, expect, it } from "vitest";
import { DATA_SHEET } from "@/core/content/level-module";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { P5_HEADERS, P5_TIPS, practice5 } from "./practice-5";
import { scenarios } from "./scenarios";

describe("L05-P5 (Power Query)", () => {
  it("is Practice 5: 50/50, graded by the result values, the result Table and the key M steps", () => {
    expect(practice5).toMatchObject({ id: "L05-P5", kind: "practice", number: 5 });
    expectItemRules({ item: practice5, points: [50, 50], tips: P5_TIPS, formulas: [] });
    const exam = practice5.generate(1, scenarios[0]);
    const last = Number(exam.questions[0].range.split(":")[1].slice(1));
    expect(exam.questions.map((q) => q.checks)).toEqual([
      [{ name: "values_equal_key", tolerance: 1e-9 }, { name: "is_table", ref: `G1:J${last}`, headers: [...P5_HEADERS] }, { name: "uses_query_steps", steps: ["Text.Trim", "Text.Upper", "Text.Proper"] }],
      [{ name: "values_equal_key", tolerance: 1e-9 }, { name: "is_table", ref: `G1:J${last}`, headers: [...P5_HEADERS] }, { name: "uses_query_steps", steps: ["Table.Distinct"] }],
    ]);
  }, 30_000);

  it("keys the cleaned, de-duplicated list in first-seen order; the raw rows differ only in end spaces and case (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice5.generate(seed, scenario);
        const data = exam.cells[DATA_SHEET];
        const n = columnOf(exam, "A").length;
        const raw = Array.from({ length: n }, (_, r) => ["A", "B", "C", "D"].map((c) => data[`${c}${r + 2}`]));
        for (const [code, name] of raw) {
          expect(String(code)).toMatch(/^ {1,2}\S+ {0,2}$/);
          expect(String(name)).not.toMatch(/\S {2,}\S/);
        }
        // Text.Trim, Text.Upper (code), Text.Proper (name, compared lower-case), Table.Distinct, written out again.
        const seen = new Set<string>();
        const cleaned = raw
          .map(([code, name, line, qty]) => [String(code).trim().toUpperCase(), String(name).trim(), line, qty] as const)
          .filter((row) => {
            const id = JSON.stringify([row[0], row[1].toLowerCase(), row[2], row[3]]);
            return seen.has(id) ? false : (seen.add(id), true);
          });
        expect(cleaned.length).toBeLessThan(n);
        const [q1, q2] = exam.questions;
        expect(q1.range).toBe(`G2:H${cleaned.length + 1}`);
        expect(Object.values(q1.key)).toEqual(cleaned.flatMap(([code, name]) => [code, name]).map(String).map((v, i) => (i % 2 === 1 ? expect.stringMatching(new RegExp(`^${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")) : v)));
        expect(Object.values(q2.key)).toEqual(cleaned.flatMap(([, , line, qty]) => [line, qty]));
        for (const ref of ["G1", "H1", "I1", "J1"]) expect(data[ref]).toBeUndefined();
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice5));
});
