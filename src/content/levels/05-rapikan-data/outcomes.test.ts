import { describe, expect, it } from "vitest";
import { rapikanData } from ".";
import { excelEdate, excelProper, excelTextDate, excelTrim, variedKeys } from "./parts";
import { scenarios } from "./scenarios";

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe("L05 outcome coverage", () => {
  it.each(rapikanData.items.map((item) => [item.id, item] as const))("%s: every question's keys are varied, seeds 1–200 × every scenario", (id, item) => {
    for (const scenario of scenarios) {
      for (const seed of SEEDS) {
        for (const question of item.generate(seed, scenario).questions) {
          expect(variedKeys(question.key), `${id} ${scenario.id} seed ${seed} Q${question.number}`).toBe(true);
        }
      }
    }
  }, 120_000);

  it("the Excel helpers match Excel on known cases", () => {
    expect(excelTrim("  a   b  c ")).toBe("a b c");
    expect(excelTrim("a \nb")).toBe("a \nb");
    expect(excelProper("o'NEIL 19l mesin-2a")).toBe("O'Neil 19L Mesin-2A");
    expect(excelEdate(45900, 6)).toBe(46081); // 31-08-2025 + 6 months = 28-02-2026
    expect(excelEdate(45688, 1)).toBe(45716); // 31-01-2025 + 1 month = 28-02-2025
    expect(excelTextDate(45691)).toBe("03-02-2025");
  });
});
