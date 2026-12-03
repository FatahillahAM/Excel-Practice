import { describe, expect, it } from "vitest";
import { expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { cell, keyValues, logOf } from "./__fixtures__/log";
import { P3_TIPS, practice3 } from "./practice-3";
import { scenarios } from "./scenarios";

const upper = (s: string) => s.toUpperCase();

describe("L06-P3 (SORT, SORTBY, with FILTER)", () => {
  it("is Practice 3: 25 × 4 spills, no answer given away", () => {
    expect(practice3).toMatchObject({ id: "L06-P3", kind: "practice", number: 3 });
    expectItemRules({ item: practice3, points: [25, 25, 25, 25], tips: P3_TIPS, formulas: ["SORTBY(A2:A", "E2:E", "FILTER(E2:E", "FILTER(A2:E"] });
  }, 30_000);

  it("computes every key as Excel sorts the log, without ties (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice3.generate(seed, scenario);
        const log = logOf(exam);
        const where = `${scenario.id} seed ${seed}`;
        expect(new Set(log.map((r) => r.qty)).size, where).toBe(log.length);
        const byQty = [...log].sort((x, y) => y.qty - x.qty);
        expect(keyValues(exam, 1), where).toEqual(byQty.map((r) => r.code));
        const byMachine = [...log].sort((x, y) => (upper(x.machine) < upper(y.machine) ? -1 : upper(x.machine) > upper(y.machine) ? 1 : y.qty - x.qty));
        expect(keyValues(exam, 2), where).toEqual(byMachine.map((r) => r.code));
        expect(keyValues(exam, 3), where).toEqual(byQty.filter((r) => r.machine === cell(exam, "U2")).map((r) => r.qty));
        const shift = byQty.filter((r) => r.shift === cell(exam, "U3"));
        expect(keyValues(exam, 4), where).toEqual(shift.flatMap((r) => [r.code, r.machine, r.product, r.shift, r.qty]));
        expect(exam.questions[3].range, where).toBe(`N2:R${shift.length + 1}`);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice3));
});
