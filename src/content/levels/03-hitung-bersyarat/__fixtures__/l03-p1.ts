import { formulaCell, typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L03-P1 (COUNTIFS). Seed 7,
 * `plastik-sinar-jaya`, 12 batches (Data A1:G13), lines in I2:I4, O2 =
 * Malam, O3 = 16; answers J2:L4. No Excel-saved file (plan: Excel fixtures
 * for L03-P2 and L03-T only).
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L03-P1 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P1_TIPS.countifs, P1_TIPS.lock, P1_TIPS.operator];

export const VARIANTS = ["blank", "correct", "countif-whole-column", "typed-values", "typed-line", "typed-each-line", "typed-shift", "typed-limit", "wrong-function"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "COUNTIFS($B$2:$B$13,I2)"),
    ...FIXTURE.filled(2, 1, "COUNTIFS($B$2:$B$13,I2,$C$2:$C$13,$O$2)"),
    ...FIXTURE.filled(3, 2, 'COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)'),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "countif-whole-column":
      // One criterion: COUNTIF over a whole column is accepted as well.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "COUNTIF(B:B,I2)") });
    case "typed-values":
      return FIXTURE.build({ ...correct(), ...Object.fromEntries(Object.entries(FIXTURE.keyOf(1)).map(([ref, value]) => [ref, typedValue(value)])) });
    case "typed-line":
      // "Lini 1" typed into the formula and copied down: J2 is right, J3 and J4 repeat it (the keys are never all equal).
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, 'COUNTIFS($B$2:$B$13,"Lini 1")', { J2: 4, J3: 4, J4: 4 }) });
    case "typed-each-line":
      // Each line typed into its own cell: every value right, but no criterion cell referenced (wrong_reference).
      return FIXTURE.build({
        ...correct(),
        J2: formulaCell('COUNTIFS($B$2:$B$13,"Lini 1")', 4),
        J3: formulaCell('COUNTIFS($B$2:$B$13,"Lini 2")', 6),
        J4: formulaCell('COUNTIFS($B$2:$B$13,"Lini 3")', 2),
      });
    case "typed-shift":
      // The monitored shift typed instead of O2: the right values, not the requested reference.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, 'COUNTIFS($B$2:$B$13,I2,$C$2:$C$13,"Malam")') });
    case "typed-limit":
      // The limit typed into the criterion instead of joined from O3.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, 'COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">16")') });
    case "wrong-function":
      // The same counts through SUMPRODUCT instead of COUNTIFS.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, "SUMPRODUCT(($B$2:$B$13=I2)*($C$2:$C$13=$O$2))") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  "countif-whole-column": { score: 100, correctCount: 3, questions: ALL_RIGHT },
  "typed-values": { score: 70, correctCount: 2, questions: [wrong("Sel J2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT] },
  "typed-line": { score: 70, correctCount: 2, questions: [wrong("Hasil di J3 belum sesuai."), RIGHT, RIGHT] },
  "typed-each-line": {
    score: 70,
    correctCount: 2,
    questions: [wrong("Rumus di J2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin."), RIGHT, RIGHT],
  },
  "typed-shift": {
    score: 65,
    correctCount: 2,
    questions: [RIGHT, wrong("Rumus di K2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin."), RIGHT],
  },
  "typed-limit": {
    score: 65,
    correctCount: 2,
    questions: [RIGHT, RIGHT, wrong("Rumus di L2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.")],
  },
  "wrong-function": { score: 65, correctCount: 2, questions: [RIGHT, wrong("Rumus di K2 tidak memakai fungsi COUNTIFS."), RIGHT] },
};
