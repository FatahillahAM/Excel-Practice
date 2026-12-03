import { describe, expect, it } from "vitest";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { cell, keyValues, logOf, sorted, unique } from "./__fixtures__/log";
import { P5_TIPS, practice5 } from "./practice-5";
import { scenarios } from "./scenarios";

describe("L06-P5 (SORT(UNIQUE(FILTER())), SEQUENCE)", () => {
  it("is Practice 5: 35/30/35 spills, no answer given away", () => {
    expect(practice5).toMatchObject({ id: "L06-P5", kind: "practice", number: 5 });
    expectItemRules({ item: practice5, points: [35, 30, 35], tips: P5_TIPS, formulas: ["UNIQUE(FILTER(C2", "SEQUENCE(COUNTA(A2", "UNIQUE(FILTER(B2"] });
  }, 30_000);

  it("computes every key from the log; UNIQUE and SORT each change the list (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice5.generate(seed, scenario);
        const log = logOf(exam);
        const where = `${scenario.id} seed ${seed}`;
        const lists = [log.filter((r) => r.shift === cell(exam, "O2")).map((r) => r.product), log.filter((r) => r.rejects > (cell(exam, "O3") as number)).map((r) => r.machine)];
        for (const [list, number] of [[lists[0], 1], [lists[1], 3]] as const) {
          expect(keyValues(exam, number), where).toEqual(sorted(unique(list)));
          expect(unique(list).length, where).toBeLessThan(list.length);
          expect(sorted(unique(list)), where).not.toEqual(unique(list));
        }
        expect(keyValues(exam, 2), where).toEqual(log.map((_, i) => i + 1));
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice5));
});
