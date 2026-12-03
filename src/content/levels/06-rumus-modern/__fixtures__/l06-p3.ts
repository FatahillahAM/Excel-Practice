import { P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L06-P3 (SORT, SORTBY). Seed 7,
 * `minuman-segar-abadi`: 14 batches (Data A1:F15); U2 Filler A, U3 Malam.
 * Answers H2:H15, J2:J15, L2:L7 (6 quantities), N2:R6 (5 batches × 5 columns).
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L06-P3 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P3_TIPS];

export const VARIANTS = ["blank", "correct", "ascending"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.spill(1, "_xlfn.SORTBY(A2:A15,E2:E15,-1)"),
    ...FIXTURE.spill(2, "_xlfn.SORTBY(A2:A15,B2:B15,1,E2:E15,-1)"),
    ...FIXTURE.spill(3, "_xlfn._xlws.SORT(_xlfn._xlws.FILTER(E2:E15,B2:B15=U2),,-1)"),
    ...FIXTURE.spill(4, "_xlfn._xlws.SORT(_xlfn._xlws.FILTER(A2:E15,D2:D15=U3),5,-1)"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "ascending": {
      // Smallest first: the same codes in reverse order.
      const key = FIXTURE.keyOf(1);
      const codes = Object.values(key).reverse();
      const values = Object.fromEntries(Object.keys(key).map((ref, i) => [ref, codes[i]]));
      return FIXTURE.build({ ...correct(), ...FIXTURE.spill(1, "_xlfn.SORTBY(A2:A15,E2:E15,1)", values) });
    }
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "J2", "L2", "N2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT] },
  ascending: { score: 75, correctCount: 3, questions: [wrong("Hasil di H2 belum sesuai."), RIGHT, RIGHT, RIGHT] },
};
