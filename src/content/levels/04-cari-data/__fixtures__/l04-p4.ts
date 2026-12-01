import { P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L04-P4 (INDEX and MATCH). Seed
 * 7, `mesin-press-sentosa`: 8 parts (Data A1:E9), requested codes H2:H7,
 * names N2:N6; answers I2:K7 and O2:O6. I2 = 2.
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L04-P4 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P4_TIPS.match, P4_TIPS.indexMatch, P4_TIPS.swap, P4_TIPS.left];

export const VARIANTS = ["blank", "correct", "xlookup", "from-position", "approximate"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "MATCH(H2,$A$2:$A$9,0)"),
    ...FIXTURE.filled(2, 1, "INDEX($B$2:$B$9,MATCH(H2,$A$2:$A$9,0))"),
    ...FIXTURE.filled(3, 2, "INDEX($E$2:$E$9,MATCH(H2,$A$2:$A$9,0))"),
    ...FIXTURE.filled(4, 3, "INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "xlookup":
      // XLOOKUP gives the same codes, but this practice asks for INDEX and MATCH.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, "_xlfn.XLOOKUP(N2,$B$2:$B$9,$A$2:$A$9)") });
    case "from-position":
      // INDEX over Q1's positions in I: the right names, but MATCH and the code cell are not used.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, "INDEX($B$2:$B$9,I2)") });
    case "approximate":
      // MATCH without 0 on the unsorted codes: I2 lands on position 3 (PS-361), I3 on no row (#N/A).
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "MATCH(H2,$A$2:$A$9)", { I2: 3, I3: { error: "#N/A" }, I4: 1, I5: 3, I6: 7, I7: 6 }) });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["I2", "J2", "K2", "O2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  xlookup: { score: 75, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di O2 tidak memakai fungsi INDEX.")] },
  "from-position": { score: 75, correctCount: 3, questions: [RIGHT, wrong("Rumus di J2 tidak memakai fungsi MATCH."), RIGHT, RIGHT] },
  approximate: { score: 75, correctCount: 3, questions: [wrong("Hasil di I2 belum sesuai."), RIGHT, RIGHT, RIGHT] },
};
