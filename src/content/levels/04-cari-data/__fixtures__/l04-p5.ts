import { P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L04-P5 (any lookup). Seed 7,
 * `mesin-press-sentosa`: 8 parts (Data A1:E9), ordered codes H2:H7 with
 * Jumlah I2:I7, names N2:N6; answers J2:K7 and O2:P6.
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L04-P5 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P5_TIPS.choose, P5_TIPS.check, P5_TIPS.byName, P5_TIPS.trim];

export const VARIANTS = ["blank", "correct", "index-match", "vlookup-by-name", "typed-quantity"] as const;
export type Variant = (typeof VARIANTS)[number];

/** A mix: VLOOKUP, XLOOKUP, INDEX with MATCH, XLOOKUP. */
function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,3,FALSE)"),
    ...FIXTURE.filled(2, 1, "I2*_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)"),
    ...FIXTURE.filled(3, 2, "INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))"),
    ...FIXTURE.filled(4, 3, "_xlfn.XLOOKUP(N2,$B$2:$B$9,$D$2:$D$9)"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "index-match":
      return FIXTURE.build({
        ...FIXTURE.filled(1, 0, "INDEX($C$2:$C$9,MATCH(H2,$A$2:$A$9,0))"),
        ...FIXTURE.filled(2, 1, "INDEX($E$2:$E$9,MATCH(H2,$A$2:$A$9,0))*I2"),
        ...FIXTURE.filled(3, 2, "INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))"),
        ...FIXTURE.filled(4, 3, "INDEX($D$2:$D$9,MATCH(N2,$B$2:$B$9,0))"),
      });
    case "vlookup-by-name":
      // VLOOKUP by name reaches Stok (right of Nama Part), but Q4 asks for XLOOKUP or INDEX and MATCH.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, "VLOOKUP(N2,$B$2:$E$9,3,FALSE)") });
    case "typed-quantity":
      // The Jumlah typed into K2 (6) instead of I2: the right value for K2, not the requested reference.
      return FIXTURE.build({ ...correct(), ...FIXTURE.perCell(2, (row) => (row === 2 ? "6*_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)" : `I${row}*_xlfn.XLOOKUP(H${row},$A$2:$A$9,$E$2:$E$9)`)) });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "O2", "P2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "index-match": { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "vlookup-by-name": { score: 75, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di P2 belum memakai XLOOKUP atau INDEX.")] },
  "typed-quantity": {
    score: 75,
    correctCount: 3,
    questions: [RIGHT, wrong("Rumus di K2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin."), RIGHT, RIGHT],
  },
};
