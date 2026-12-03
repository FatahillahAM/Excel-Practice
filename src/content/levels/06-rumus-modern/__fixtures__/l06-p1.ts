import { P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { typedKey } from "./shared";

/**
 * Test only: the golden fixtures of L06-P1 (UNIQUE, COUNTA). Seed 7,
 * `minuman-segar-abadi`: 14 batches (Data A1:F15), 4 machines (H2:H5), 4
 * products (J2:J5), 11 machine–product pairs (L2:M12), O2 4.
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L06-P1 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P1_TIPS];

export const VARIANTS = ["blank", "correct", "typed-values", "count-without-unique"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.spill(1, "_xlfn.UNIQUE(B2:B15)"),
    ...FIXTURE.spill(2, "_xlfn.UNIQUE(C2:C15)"),
    ...FIXTURE.spill(3, "_xlfn.UNIQUE(B2:C15)"),
    ...FIXTURE.single(4, "COUNTA(_xlfn.UNIQUE(C2:C15))"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "typed-values":
      // Paste Values over H2:H5.
      return FIXTURE.build({ ...correct(), ...typedKey(FIXTURE, 1) });
    case "count-without-unique":
      // Every row counted (14), and the function the question asks for is missing.
      return FIXTURE.build({ ...correct(), ...FIXTURE.single(4, "COUNTA(C2:C15)", 14) });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "J2", "L2", "O2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT] },
  "typed-values": { score: 75, correctCount: 3, questions: [wrong("Sel H2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT, RIGHT] },
  "count-without-unique": { score: 75, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di O2 tidak memakai fungsi UNIQUE.")] },
};
