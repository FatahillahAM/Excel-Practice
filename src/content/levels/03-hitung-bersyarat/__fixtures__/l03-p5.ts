import { P3_TIPS } from "../practice-3";
import { P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L03-P5 (mixed). Seed 7,
 * `plastik-sinar-jaya`, 12 batches (Data A1:G13), lines in I2:I4 and shifts
 * in J1:L1 (grid J2:L4), products in Q2:Q5 (answers R2:S5), O2 = Malam.
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L03-P5 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P5_TIPS.mixed, P5_TIPS.product, P3_TIPS.averageifs];

export const VARIANTS = ["blank", "correct", "averageif", "unlocked-grid", "fully-locked-grid"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "COUNTIFS($B$2:$B$13,$I2,$C$2:$C$13,J$1)"),
    ...FIXTURE.filled(2, 1, "SUMIFS($E$2:$E$13,$D$2:$D$13,Q2,$C$2:$C$13,$O$2)"),
    ...FIXTURE.filled(3, 2, "AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "averageif":
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, "AVERAGEIF($D$2:$D$13,Q2,$E$2:$E$13)") });
    case "unlocked-grid":
      // No $ on the criteria: right in J2 only if Excel had not shifted them; the values are the key's, the references are not.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "COUNTIFS($B$2:$B$13,I2,$C$2:$C$13,J1)") });
    case "fully-locked-grid":
      // $I$2 and $J$1: every cell counts Lini 1 × Pagi, so L2 (Lini 1 × Malam) is already wrong.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.filled(1, 0, "COUNTIFS($B$2:$B$13,$I$2,$C$2:$C$13,$J$1)", { J2: 1, K2: 1, L2: 1, J3: 1, K3: 1, L3: 1, J4: 1, K4: 1, L4: 1 }),
      });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT];
const GRID_REFERENCE = wrong("Rumus di J2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.");

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "R2", "S2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  averageif: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  "unlocked-grid": { score: 60, correctCount: 2, questions: [GRID_REFERENCE, RIGHT, RIGHT] },
  "fully-locked-grid": { score: 60, correctCount: 2, questions: [wrong("Hasil di L2 belum sesuai."), RIGHT, RIGHT] },
};
