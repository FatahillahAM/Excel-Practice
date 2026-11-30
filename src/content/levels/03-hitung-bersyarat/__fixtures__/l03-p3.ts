import { P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L03-P3 (AVERAGEIFS). Seed 7,
 * `plastik-sinar-jaya`, 12 batches (Data A1:G13), lines in I2:I4, O2 =
 * Siang, O3 = 16; answers J2:L4. J2 = 1316, J3 = 1062.1666…
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L03-P3 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P3_TIPS.averageifs, P3_TIPS.decimals, P3_TIPS.limit];

export const VARIANTS = ["blank", "correct", "averageif", "rounded", "wrong-function"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2)"),
    ...FIXTURE.filled(2, 1, "AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)"),
    ...FIXTURE.filled(3, 2, 'AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)'),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "averageif":
      // One criterion: AVERAGEIF (criteria first, average range last) is accepted.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "AVERAGEIF($B$2:$B$13,I2,$E$2:$E$13)") });
    case "rounded":
      // ROUND changes the value: 1062.1666… becomes 1062.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "ROUND(AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2),0)", { J2: 1316, J3: 1062, J4: 1458 }) });
    case "wrong-function":
      // SUMIFS divided by COUNTIFS: the right averages without AVERAGEIFS.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, "SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)/COUNTIFS($B$2:$B$13,I2,$C$2:$C$13,$O$2)") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  averageif: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  rounded: { score: 70, correctCount: 2, questions: [wrong("Hasil di J3 belum sesuai."), RIGHT, RIGHT] },
  "wrong-function": { score: 65, correctCount: 2, questions: [RIGHT, wrong("Rumus di K2 tidak memakai fungsi AVERAGEIFS."), RIGHT] },
};
