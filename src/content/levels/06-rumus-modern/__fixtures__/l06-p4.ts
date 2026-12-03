import { P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L06-P4 (LET). Seed 7,
 * `minuman-segar-abadi`: 14 batches (Data A1:F15); N2 Filler A, N3 Malam, N4
 * 0.042. Answers H2 ≈ 0.016598, I2 7381, K2:K3 (2 batches). `LET` names are
 * saved as Excel saves them (`_xlpm.`).
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L06-P4 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P4_TIPS];

export const VARIANTS = ["blank", "correct", "without-let"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.single(1, "_xlfn.LET(_xlpm.cacat,SUMIFS(F2:F15,B2:B15,N2),_xlpm.jumlah,SUMIFS(E2:E15,B2:B15,N2),_xlpm.cacat/_xlpm.jumlah)"),
    ...FIXTURE.single(2, "_xlfn.LET(_xlpm.d,_xlfn._xlws.FILTER(E2:E15,D2:D15=N3),MAX(_xlpm.d)-MIN(_xlpm.d))"),
    ...FIXTURE.spill(3, "_xlfn.LET(_xlpm.persen,F2:F15/E2:E15,_xlfn._xlws.FILTER(A2:A15,_xlpm.persen>N4))"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "without-let":
      // The same value without LET: the long formula the question asks to name.
      return FIXTURE.build({ ...correct(), ...FIXTURE.single(1, "SUMIFS(F2:F15,B2:B15,N2)/SUMIFS(E2:E15,B2:B15,N2)") });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "I2", "K2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "without-let": { score: 65, correctCount: 2, questions: [wrong("Rumus di H2 tidak memakai fungsi LET."), RIGHT, RIGHT] },
};
