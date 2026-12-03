import { DATA_SHEET } from "@/core/content/level-module";
import { P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L05-P3 (DATE, TEXT, EDATE, MONTH, days
 * between). Seed 7, `minuman-segar-abadi`: 6 batches (Data A1:E7; row 6 is
 * 29 August). Expected: F2 `=DATE(B2,C2,D2)`, G2 `=TEXT(F2,"dd-mm-yyyy")`,
 * H2 `=EDATE(F2,E2)`, I2 `=MONTH(H2)`, J2 `=H2-F2`.
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L05-P3 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P3_TIPS];

export const VARIANTS = ["blank", "correct", "datedif", "thirty-days"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "DATE(B2,C2,D2)"),
    ...FIXTURE.filled(2, 1, 'TEXT(F2,"dd-mm-yyyy")'),
    ...FIXTURE.filled(3, 2, "EDATE(F2,E2)"),
    ...FIXTURE.filled(4, 3, "MONTH(H2)"),
    ...FIXTURE.filled(5, 4, "H2-F2"),
  };
}

const data = () => FIXTURE.cells()[DATA_SHEET];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "datedif":
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(5, 4, 'DATEDIF(F2,H2,"d")') });
    case "thirty-days": {
      // Thirty days a month instead of EDATE: another date in every row.
      const production = FIXTURE.keyOf(1);
      const values = Object.fromEntries(Object.keys(FIXTURE.keyOf(3)).map((ref) => [ref, Number(production[`F${ref.slice(1)}`]) + 30 * Number(data()[`E${ref.slice(1)}`])]));
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, "F2+30*E2", values) });
    }
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["F2", "G2", "H2", "I2", "J2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  datedif: { score: 100, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  "thirty-days": { score: 75, correctCount: 4, questions: [RIGHT, RIGHT, wrong("Hasil di H2 belum sesuai."), RIGHT, RIGHT] },
};
