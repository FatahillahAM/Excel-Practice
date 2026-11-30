import { describe, expect, it } from "vitest";
import { showsOutcome, type Outcomes } from "./batches";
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
        const { questions } = item.generate(seed, scenario);
        expect(questions).toHaveLength(outcomes.length);
        questions.forEach((question, i) => {
          for (const outcome of outcomes[i]) expect(showsOutcome(question.key, outcome), `${id} ${scenario.id} seed ${seed} Q${question.number}: ${outcome}`).toBe(true);
        });
      }
    }
  }, 120_000);

  it("asks every question for varied keys, and every AVERAGEIFS / MAXIFS / MINIFS question for keys above 0", () => {
    for (const outcomes of Object.values(OUTCOMES)) for (const question of outcomes) expect(question).toContain("varied");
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
