import { describe, expect, it } from "vitest";
import { rumusModern } from ".";
import { excelCompareText, excelUnique, excelUniqueRows, sortText, variedKeys } from "./parts";
import { scenarios } from "./scenarios";

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe("L06 outcome coverage", () => {
  it.each(rumusModern.items.map((item) => [item.id, item] as const))("%s: every list answer has varied keys and spills over 2+ rows, seeds 1–200 × every scenario", (id, item) => {
    for (const scenario of scenarios) {
      for (const seed of SEEDS) {
        for (const question of item.generate(seed, scenario).questions) {
          const where = `${id} ${scenario.id} seed ${seed} Q${question.number}`;
          expect(variedKeys(question.key), where).toBe(true);
          const spills = question.checks.some((check) => check.name === "spills");
          // A spill of one cell would read as an ordinary formula: every declared spill covers two rows or more.
          if (spills) expect(question.range, where).toMatch(/^[A-Z]+2:[A-Z]+([3-9]|\d\d)$/);
          else expect(Object.keys(question.key), where).toHaveLength(1);
        }
      }
    }
  }, 120_000);

  it("the Excel helpers match Excel on known cases", () => {
    expect(excelUnique(["Filler A", "filler a", "Capper 1", "Filler A"])).toEqual(["Filler A", "Capper 1"]);
    expect(excelUniqueRows([["A", "x"], ["a", "X"], ["A", "y"]])).toEqual([["A", "x"], ["A", "y"]]);
    // Excel's text sort: space before digits before letters, case ignored ("Mesin 10" before "Mesin 2").
    expect(sortText(["Mesin 2", "mesin 10", "Mesin A", "Mesin"])).toEqual(["Mesin", "mesin 10", "Mesin 2", "Mesin A"]);
    expect(excelCompareText("oven", "OVEN")).toBe(0);
  });
});
