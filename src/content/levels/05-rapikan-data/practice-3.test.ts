import { describe, expect, it } from "vitest";
import { columnOf, expectFreshData, expectItemRules } from "./__fixtures__/content-checks";
import { P3_TIPS, practice3 } from "./practice-3";
import { scenarios } from "./scenarios";

/** Excel's 1900 date serial of a JS UTC date, written out again (25569 = 1 January 1970). */
const serial = (date: Date) => date.getTime() / 86_400_000 + 25569;
const fromSerial = (n: number) => new Date((n - 25569) * 86_400_000);
/** EDATE written out again: setUTCMonth, stepped back to the month's last day when it overflows. */
function edate(n: number, months: number): number {
  const d = fromSerial(n);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), last));
  return serial(target);
}
const pad = (n: number) => String(n).padStart(2, "0");

describe("L05-P3 (DATE, TEXT, EDATE, MONTH, days between)", () => {
  it("is Practice 3: 25/15/25/15/20, the date functions on the row's own cells, no answer given away", () => {
    expect(practice3).toMatchObject({ id: "L05-P3", kind: "practice", number: 3 });
    expectItemRules({ item: practice3, points: [25, 15, 25, 15, 20], tips: P3_TIPS, formulas: ["DATE(B2,C2,D2)", 'TEXT(F2,"dd-mm-yyyy")', "EDATE(F2,E2)", "MONTH(H2)", "H2-F2"] });
  }, 30_000);

  it("computes every key from Tahun, Bulan, Tgl and Umur Simpan; 30 days a month misses at least one expiry (R2, R3)", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12, 13]) {
        const exam = practice3.generate(seed, scenario);
        const [years, months, days, lives] = ["B", "C", "D", "E"].map((c) => columnOf(exam, c) as number[]);
        const production = years.map((y, i) => serial(new Date(Date.UTC(y, months[i] - 1, days[i]))));
        const expiry = production.map((p, i) => edate(p, lives[i]));
        const [q1, q2, q3, q4, q5] = exam.questions.map((q) => Object.values(q.key));
        expect(q1).toEqual(production);
        expect(q2).toEqual(production.map((p) => {
          const d = fromSerial(p);
          return `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
        }));
        expect(q3).toEqual(expiry);
        expect(q4).toEqual(expiry.map((e) => fromSerial(e).getUTCMonth() + 1));
        expect(q5).toEqual(expiry.map((e, i) => e - production[i]));
        for (const y of years) expect(y).toBe(scenario.year);
        expect(production.some((p, i) => p + 30 * lives[i] !== expiry[i]), `${scenario.id} seed ${seed}`).toBe(true);
        expect(days.some((d) => d >= 29)).toBe(true);
      }
    }
  });

  it("draws different data for two attempts (R1)", () => expectFreshData(practice3));
});
