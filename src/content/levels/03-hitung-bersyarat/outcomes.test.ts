import { describe, expect, it } from "vitest";
import { batchesIn, linesIn, outcomeName, showsOutcome, type Outcomes } from "./batches";
import { hitungBersyarat } from ".";
import { P1_OUTCOMES } from "./practice-1";
import { P2_OUTCOMES } from "./practice-2";
import { P3_OUTCOMES } from "./practice-3";
import { P4_OUTCOMES } from "./practice-4";
import { P5_OUTCOMES } from "./practice-5";
import { scenarios } from "./scenarios";
import { TEST_OUTCOMES } from "./test";

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const OUTCOMES: Record<string, Outcomes> = {
  "L03-P1": P1_OUTCOMES,
  "L03-P2": P2_OUTCOMES,
  "L03-P3": P3_OUTCOMES,
  "L03-P4": P4_OUTCOMES,
  "L03-P5": P5_OUTCOMES,
  "L03-T": TEST_OUTCOMES,
};

describe("L03 outcome coverage: every expected outcome of every question in every exam", () => {
  it.each(hitungBersyarat.items.map((item) => [item.id, item] as const))("%s, seeds 1–300 × every scenario", (id, item) => {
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
  }, 120_000);

  // Independent of the items' own `atLeast`: the > key differs from the >= key, recomputed from Data.
  it.each<[string, number, (units: number[]) => number]>([
    ["L03-P1", 3, (units) => units.length],
    ["L03-P3", 3, (units) => (units.length === 0 ? 0 : units.reduce((a, b) => a + b, 0) / units.length)],
    ["L03-T", 2, (units) => units.length],
  ])("%s Q%i: > and >= the downtime limit give different keys, seeds 1–300 × every scenario", (id, number, aggregate) => {
    const item = hitungBersyarat.items.find((candidate) => candidate.id === id)!;
    expect(OUTCOMES[id][number - 1].map(outcomeName)).toContain("strict");
    for (const scenario of scenarios) {
      for (const seed of SEEDS) {
        const exam = item.generate(seed, scenario);
        const limit = exam.cells.Data.O3 as number;
        const batches = batchesIn(exam);
        const key = Object.values(exam.questions[number - 1].key);
        const strict = linesIn(exam).map((line) => aggregate(batches.filter((b) => b.line === line && b.downtime > limit).map((b) => b.units)));
        const atLeast = linesIn(exam).map((line) => aggregate(batches.filter((b) => b.line === line && b.downtime >= limit).map((b) => b.units)));
        expect(key).toEqual(strict);
        expect(atLeast, `${id} ${scenario.id} seed ${seed}`).not.toEqual(strict);
        expect(batches.some((b) => b.downtime === limit)).toBe(true);
      }
    }
  }, 120_000);

  it("asks every question for varied keys, and every AVERAGEIFS / MAXIFS / MINIFS question for keys above 0", () => {
    for (const outcomes of Object.values(OUTCOMES)) for (const question of outcomes) expect(question).toContain("varied");
    expect(P2_OUTCOMES[3]).toEqual(["positive", "varied"]);
    expect(P3_OUTCOMES.every((q) => q.includes("positive"))).toBe(true);
    expect(P4_OUTCOMES.every((q) => q.includes("positive"))).toBe(true);
    expect(P5_OUTCOMES[2]).toEqual(["positive", "varied"]);
    expect(TEST_OUTCOMES[3]).toEqual(["positive", "varied"]);
    expect(TEST_OUTCOMES[4]).toEqual(["positive", "varied"]);
  });

  it("showsOutcome: positive refuses 0, varied refuses one repeated value", () => {
    expect(showsOutcome({ J2: 1, J3: 2 }, "positive")).toBe(true);
    expect(showsOutcome({ J2: 0, J3: 2 }, "positive")).toBe(false);
    expect(showsOutcome({ J2: 3, J3: 3 }, "varied")).toBe(false);
    expect(showsOutcome({ J2: 3, J3: 0 }, "varied")).toBe(true);
  });
});
