import { DATA_SHEET } from "@/core/content/level-module";
import { P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L05-P2 (LEFT, RIGHT, LEN, MID with FIND).
 * Seed 7, `minuman-segar-abadi`: 6 batch codes in A2:A7 (A3 `SA11-143-A` has
 * a two-digit line). Expected: B2 `=LEFT(A2,FIND("-",A2)-1)`, C2
 * `=RIGHT(A2,1)`, D2 `=LEN(A2)`, E2 `=MID(A2,FIND("-",A2)+1,LEN(A2)-FIND("-",A2)-2)`.
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L05-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P2_TIPS];

export const VARIANTS = ["blank", "correct", "fixed-left", "mid-fixed"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, 'LEFT(A2,FIND("-",A2)-1)'),
    ...FIXTURE.filled(2, 1, "RIGHT(A2,1)"),
    ...FIXTURE.filled(3, 2, "LEN(A2)"),
    ...FIXTURE.filled(4, 3, 'MID(A2,FIND("-",A2)+1,LEN(A2)-FIND("-",A2)-2)'),
  };
}

const code = (row: number) => String(FIXTURE.cells()[DATA_SHEET][`A${row}`]);
const valuesOf = (number: number, value: (code: string) => string) => Object.fromEntries(Object.keys(FIXTURE.keyOf(number)).map((ref) => [ref, value(code(Number(ref.slice(1))))]));

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "fixed-left":
      // Three characters for every row: right for SA7, wrong for the two-digit line of A3.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "LEFT(A2,3)", valuesOf(1, (c) => c.slice(0, 3))) });
    case "mid-fixed":
      // MID from position 5 for three characters, without FIND: the line part's length varies.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, "MID(A2,5,3)", valuesOf(4, (c) => c.slice(4, 7))) });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["B2", "C2", "D2", "E2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT] },
  "fixed-left": { score: 75, correctCount: 3, questions: [wrong("Hasil di B3 belum sesuai."), RIGHT, RIGHT, RIGHT] },
  "mid-fixed": { score: 65, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Hasil di E3 belum sesuai.")] },
};
