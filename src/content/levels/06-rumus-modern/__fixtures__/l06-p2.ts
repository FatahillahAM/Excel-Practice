import { P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L06-P2 (FILTER). Seed 7,
 * `minuman-segar-abadi`: 14 batches (Data A1:F15); Q2 Filler A, Q3 Malam,
 * Q4/Q5 Susu Coklat 200 ml / Kopi Susu 200 ml, Q6 154. Answers H2:H7 (6
 * batches), J2:J3 (2), L2:L9 (8), N2 "Tidak ada".
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L06-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P2_TIPS];

export const VARIANTS = ["blank", "correct", "or-not-and", "no-if-empty"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.spill(1, "_xlfn._xlws.FILTER(A2:A15,B2:B15=Q2)"),
    ...FIXTURE.spill(2, "_xlfn._xlws.FILTER(A2:A15,(B2:B15=Q2)*(D2:D15=Q3))"),
    ...FIXTURE.spill(3, "_xlfn._xlws.FILTER(A2:A15,(C2:C15=Q4)+(C2:C15=Q5))"),
    ...FIXTURE.single(4, '_xlfn._xlws.FILTER(A2:A15,(B2:B15=Q2)*(F2:F15>Q6),"Tidak ada")'),
  };
}

/** `+` where `*` was asked: Filler A or Malam, 9 batches over J2:J10. */
const OR_CODES = ["SA-3033", "SA-3003", "SA-3742", "SA-1522", "SA-2980", "SA-2550", "SA-5524", "SA-0837", "SA-1988"];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "or-not-and": {
      const values = Object.fromEntries(OR_CODES.map((code, i) => [`J${i + 2}`, code]));
      return FIXTURE.build({ ...correct(), ...FIXTURE.spill(2, "_xlfn._xlws.FILTER(A2:A15,(B2:B15=Q2)+(D2:D15=Q3))", values, "J2:J10") });
    }
    case "no-if-empty":
      return FIXTURE.build({ ...correct(), ...FIXTURE.single(4, "_xlfn._xlws.FILTER(A2:A15,(B2:B15=Q2)*(F2:F15>Q6))", { error: "#CALC!" }) });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "J2", "L2", "N2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT] },
  "or-not-and": {
    score: 75,
    correctCount: 3,
    questions: [RIGHT, wrong("Hasil rumus di J2 belum mengisi daftar yang diminta: jumlah baris atau kolom hasilnya berbeda."), RIGHT, RIGHT],
  },
  "no-if-empty": { score: 75, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di N2 menghasilkan error.")] },
};
