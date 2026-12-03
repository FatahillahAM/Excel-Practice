import { describe, expect, it } from "vitest";
import { DATA_SHEET } from "@/core/content/level-module";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { P4_TIPS, practice4 } from "./practice-4";
import { scenarios } from "./scenarios";

describe("L05-P4 (COUNTIF, Remove Duplicates)", () => {
  it("is Practice 4: 40/60, COUNTIF with the row's own code, the copy graded on its values", () => {
    expect(practice4).toMatchObject({ id: "L05-P4", kind: "practice", number: 4 });
    expectItemRules({ item: practice4, points: [40, 60], tips: P4_TIPS, formulas: ["COUNTIF($A$2:$A$", "COUNTIF(A2:A"] });
    const [q1, q2] = practice4.generate(1, scenarios[0]).questions;
    expect(q1.checks.slice(3)).toEqual([{ name: "uses_functions", functions: ["COUNTIF"] }, { name: "uses_reference", ref: "A2", anyDollar: true }]);
    expect(q2.checks).toEqual([{ name: "values_equal_key", tolerance: 1e-9 }]);
  }, 30_000);

  it("counts each code, and keys the copy as the first occurrences in order then empty rows (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice4.generate(seed, scenario);
        const data = exam.cells[DATA_SHEET];
        const n = columnOf(exam, "A").length;
        const rows = Array.from({ length: n }, (_, r) => ["A", "B", "C", "D"].map((c) => data[`${c}${r + 2}`]));
        const codes = rows.map((row) => row[0]);
        const [q1, q2] = exam.questions;
        expect(Object.values(q1.key)).toEqual(codes.map((code) => codes.filter((c) => c === code).length));
        // Remove Duplicates over all four columns, written out again: keep a row the first time its text is seen.
        const seen = new Set<string>();
        const kept = rows.filter((row) => (seen.has(JSON.stringify(row)) ? false : (seen.add(JSON.stringify(row)), true)));
        expect(kept.length, `${scenario.id} seed ${seed}`).toBeLessThan(n);
        expect(n - kept.length).toBeGreaterThanOrEqual(2);
        expect(q2.range).toBe(`H2:K${n + 1}`);
        for (let r = 0; r < n; r++) {
          ["H", "I", "J", "K"].forEach((c, i) => expect(q2.key[`${c}${r + 2}`]).toEqual(r < kept.length ? kept[r][i] : ""));
        }
        expect(["H1", "I1", "J1", "K1"].map((ref) => data[ref])).toEqual(["Kode Batch", "Produk", "Lini", "Jumlah"]);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice4));
});
