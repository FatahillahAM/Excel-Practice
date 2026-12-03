import { P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { typedKey } from "./shared";

/**
 * Test only: the golden fixtures of L05-P1 (TRIM, PROPER, CLEAN, UPPER).
 * Seed 7, `minuman-segar-abadi`: 6 rows (Data A1:C7). Expected: D2
 * `=PROPER(TRIM(A2))`, E2 `=TRIM(CLEAN(B2))`, F2 `=UPPER(TRIM(C2))`, filled to row 7.
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L05-P1 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P1_TIPS];

export const VARIANTS = ["blank", "correct", "typed-values", "upper-not-proper"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "PROPER(TRIM(A2))"),
    ...FIXTURE.filled(2, 1, "TRIM(CLEAN(B2))"),
    ...FIXTURE.filled(3, 2, "UPPER(TRIM(C2))"),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "typed-values":
      return FIXTURE.build({ ...correct(), ...typedKey(FIXTURE, 1) });
    case "upper-not-proper": {
      // The same letters in capitals: text compares case-insensitively, so only the missing PROPER fails.
      const upper = Object.fromEntries(Object.entries(FIXTURE.keyOf(1)).map(([ref, value]) => [ref, String(value).toUpperCase()]));
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "UPPER(TRIM(A2))", upper) });
    }
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["D2", "E2", "F2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "typed-values": { score: 65, correctCount: 2, questions: [wrong("Sel D2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT] },
  "upper-not-proper": { score: 65, correctCount: 2, questions: [wrong("Rumus di D2 tidak memakai fungsi PROPER."), RIGHT, RIGHT] },
};
