import { describe, expect, it } from "vitest";
import type { ExamCellValue } from "@/core/content/level-module";
import { approximateIndex, columnIn, masterIn, outcomeName, showsOutcome, type Outcomes, type Part } from "./parts";
import { cariData } from ".";
import { P1_OUTCOMES } from "./practice-1";
import { P2_OUTCOMES } from "./practice-2";
import { P3_OUTCOMES } from "./practice-3";
import { P4_OUTCOMES } from "./practice-4";
import { P5_OUTCOMES } from "./practice-5";
import { scenarios } from "./scenarios";
import { TEST_OUTCOMES } from "./test";

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const OUTCOMES: Record<string, Outcomes> = {
  "L04-P1": P1_OUTCOMES,
  "L04-P2": P2_OUTCOMES,
  "L04-P3": P3_OUTCOMES,
  "L04-P4": P4_OUTCOMES,
  "L04-P5": P5_OUTCOMES,
  "L04-T": TEST_OUTCOMES,
};

/** Independent of `approximateIndex`: Excel's binary search over a range assumed sorted, written out again (floor middle). */
function approximateRow(codes: readonly string[], x: string): number {
  let low = 1;
  let high = codes.length;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (codes[middle - 1].toUpperCase().localeCompare(x.toUpperCase(), "en") <= 0) low = middle + 1;
    else high = middle - 1;
  }
  return high - 1;
}

/** Independent of `approximateIndex`: MATCH(…,-1)'s binary search over a range assumed sorted descending. */
function descendingRow(codes: readonly string[], x: string): number {
  let low = 1;
  let high = codes.length;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (codes[middle - 1].toUpperCase().localeCompare(x.toUpperCase(), "en") >= 0) low = middle + 1;
    else high = middle - 1;
  }
  return high - 1;
}

describe("L04 outcome coverage: every expected outcome of every question in every exam", () => {
  it.each(cariData.items.map((item) => [item.id, item] as const))("%s, seeds 1–300 × every scenario", (id, item) => {
    const outcomes = OUTCOMES[id];
    for (const scenario of scenarios) {
      for (const seed of SEEDS) {
        const exam = item.generate(seed, scenario);
        expect(exam.questions).toHaveLength(outcomes.length);
        exam.questions.forEach((question, i) => {
          for (const outcome of outcomes[i]) {
            expect(showsOutcome(question.key, outcome, exam), `${id} ${scenario.id} seed ${seed} Q${question.number}: ${outcomeName(outcome)}`).toBe(true);
          }
        });
      }
    }
  }, 180_000);

  // Every question that accepts VLOOKUP (or MATCH) by code: leaving out FALSE / 0 changes at least one answer, recomputed independently.
  type Value = (part: Part, row: number, qty: number) => ExamCellValue;
  it.each<[string, number, Value]>([
    ["L04-P1", 1, (p) => p.name],
    ["L04-P1", 2, (p) => p.category],
    ["L04-P1", 3, (p) => p.price],
    ["L04-P2", 4, (p, _row, qty) => qty * p.price],
    ["L04-P4", 1, (_p, row) => row + 1],
    ["L04-P4", 2, (p) => p.name],
    ["L04-P5", 1, (p) => p.category],
    ["L04-P5", 2, (p, _row, qty) => qty * p.price],
    ["L04-T", 1, (p) => p.name],
    ["L04-T", 3, (p, _row, qty) => qty * p.price],
    ["L04-T", 4, (_p, row) => row + 1],
  ])("%s Q%i: an approximate match gives another answer in at least one row, seeds 1–300 × every scenario", (id, number, value) => {
    const item = cariData.items.find((candidate) => candidate.id === id)!;
    expect(OUTCOMES[id][number - 1].map(outcomeName)).toContain("approximate");
    for (const scenario of scenarios) {
      for (const seed of SEEDS) {
        const exam = item.generate(seed, scenario);
        const master = masterIn(exam);
        const codes = master.map((p) => p.code);
        const qty = columnIn(exam, "I");
        const key = Object.values(exam.questions[number - 1].key);
        const exact = columnIn(exam, "H").map((x, i) => {
          const row = codes.indexOf(x as string);
          return value(master[row], row, qty[i] as number);
        });
        const approximate = columnIn(exam, "H").map((x, i) => {
          const row = approximateRow(codes, x as string);
          return row < 0 ? null : value(master[row], row, qty[i] as number);
        });
        expect(key, `${id} ${scenario.id} seed ${seed}`).toEqual(exact);
        expect(approximate, `${id} ${scenario.id} seed ${seed}`).not.toEqual(exact);
        const descending = columnIn(exam, "H").map((x, i) => {
          const row = descendingRow(codes, x as string);
          return row < 0 ? null : value(master[row], row, qty[i] as number);
        });
        expect(descending, `${id} ${scenario.id} seed ${seed} (MATCH -1)`).not.toEqual(exact);
      }
    }
  }, 180_000);

  it("asks every question for varied keys, and every not-found question for its replacement value", () => {
    for (const outcomes of Object.values(OUTCOMES)) for (const question of outcomes) expect(question).toContain("varied");
    expect(P3_OUTCOMES.map((q) => q.map(outcomeName))).toEqual([
      ["varied", "notFound"],
      ["varied", "notFound"],
      ["varied", "notFound"],
    ]);
    expect(TEST_OUTCOMES[5].map(outcomeName)).toEqual(["varied", "notFound"]);
  });

  it("approximateIndex: a sorted range finds the exact row; an unsorted one can land elsewhere or on #N/A", () => {
    expect(approximateIndex(["A-101", "A-205", "A-310"], "A-205")).toBe(1);
    expect(approximateIndex(["A-101", "A-205", "A-310"], "A-999")).toBe(2);
    expect(approximateIndex(["A-500", "A-101", "A-205"], "A-150")).toBe(1);
    expect(approximateIndex(["A-500", "A-600", "A-205"], "A-205")).toBe(-1);
    expect(approximateIndex(["A-310", "A-101", "A-205"], "A-310", "ceil")).toBe(2);
    expect(approximateIndex(["A-310", "A-205", "A-101"], "A-205", "descending")).toBe(1);
    expect(approximateIndex(["A-101", "A-205", "A-310"], "A-310", "descending")).toBe(-1);
  });

  it("showsOutcome: varied refuses one repeated value; notFound needs its value", () => {
    expect(showsOutcome({ J2: "a", J3: "b" }, "varied")).toBe(true);
    expect(showsOutcome({ J2: 3, J3: 3 }, "varied")).toBe(false);
    expect(showsOutcome({ J2: "x", J3: "Tidak ada" }, { kind: "notFound", value: "Tidak ada" })).toBe(true);
    expect(showsOutcome({ J2: 1, J3: 2 }, { kind: "notFound", value: 0 })).toBe(false);
  });
});
