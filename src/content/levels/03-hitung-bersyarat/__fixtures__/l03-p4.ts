import { P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L03-P4 (MAXIFS, MINIFS). Seed
 * 7, `plastik-sinar-jaya`, 12 batches (Data A1:G13), lines in I2:I4, O2 =
 * Siang, O3 = Gayung; answers J2:M4. Excel 2021 saves both functions with
 * the `_xlfn.` prefix.
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L03-P4 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P4_TIPS.maxifs, P4_TIPS.zero, P4_TIPS.more, P4_TIPS.fill];

export const VARIANTS = ["blank", "correct", "whole-columns", "wrong-function", "typed-product"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "_xlfn.MAXIFS($E$2:$E$13,$B$2:$B$13,I2)"),
    ...FIXTURE.filled(2, 1, "_xlfn.MINIFS($E$2:$E$13,$B$2:$B$13,I2)"),
    ...FIXTURE.filled(3, 2, "_xlfn.MAXIFS($G$2:$G$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)"),
    ...FIXTURE.filled(4, 3, "_xlfn.MINIFS($E$2:$E$13,$B$2:$B$13,I2,$D$2:$D$13,$O$3)"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "whole-columns":
      // Whole columns instead of bounded, locked ranges: the same values, accepted.
      return FIXTURE.build({
        ...FIXTURE.filled(1, 0, "_xlfn.MAXIFS(E:E,B:B,I2)"),
        ...FIXTURE.filled(2, 1, "_xlfn.MINIFS(E:E,B:B,I2)"),
        ...FIXTURE.filled(3, 2, "_xlfn.MAXIFS(G:G,B:B,I2,C:C,$O$2)"),
        ...FIXTURE.filled(4, 3, "_xlfn.MINIFS(E:E,B:B,I2,D:D,$O$3)"),
      });
    case "wrong-function":
      // AGGREGATE (LARGE ignoring errors) gives the right maxima without MAXIFS.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "AGGREGATE(14,6,$E$2:$E$13/($B$2:$B$13=I2),1)") });
    case "typed-product":
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, '_xlfn.MINIFS($E$2:$E$13,$B$2:$B$13,I2,$D$2:$D$13,"Gayung")') });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2", "M2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "whole-columns": { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "wrong-function": { score: 75, correctCount: 3, questions: [wrong("Rumus di J2 tidak memakai fungsi MAXIFS."), RIGHT, RIGHT, RIGHT] },
  "typed-product": {
    score: 75,
    correctCount: 3,
    questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di M2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.")],
  },
};
