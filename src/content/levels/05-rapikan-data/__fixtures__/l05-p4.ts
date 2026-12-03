import { DATA_SHEET } from "@/core/content/level-module";
import { P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { typedKey, typedRows } from "./shared";

/**
 * Test only: the golden fixtures of L05-P4 (COUNTIF, Remove Duplicates).
 * Seed 7, `minuman-segar-abadi`: 8 log rows in A2:D9, 6 batches (rows 6 and 8
 * are copies). Expected: E2 `=COUNTIF($A$2:$A$9,A2)` filled to E9; H2:K7 the
 * 6 batches as values (A2:D9 copied to H2, then Remove Duplicates), H8:K9 empty.
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L05-P4 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P4_TIPS];

export const VARIANTS = ["blank", "correct", "copied-not-removed", "relative-range"] as const;
export type Variant = (typeof VARIANTS)[number];

const log = () => {
  const data = FIXTURE.cells()[DATA_SHEET];
  return Array.from({ length: 8 }, (_, r) => ["A", "B", "C", "D"].map((column) => data[`${column}${r + 2}`]));
};

export function correct(): Cells {
  return { ...FIXTURE.filled(1, 0, "COUNTIF($A$2:$A$9,A2)"), ...typedKey(FIXTURE, 2) };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "copied-not-removed":
      // Copied, but Remove Duplicates never ran: row 6 is a copy of an earlier row.
      return FIXTURE.build({ ...correct(), ...typedRows("H", log()) });
    case "relative-range": {
      // The range is not locked: each row counts from its own row down only.
      const codes = log().map((row) => row[0]);
      const values = Object.fromEntries(codes.map((code, i) => [`E${i + 2}`, codes.slice(i).filter((other) => other === code).length]));
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "COUNTIF(A2:A9,A2)", values) });
    }
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel E2 masih kosong."), wrong("Sel H2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "copied-not-removed": { score: 40, correctCount: 1, questions: [RIGHT, wrong("Hasil di H6 belum sesuai.")] },
  "relative-range": { score: 60, correctCount: 1, questions: [wrong("Hasil di E6 belum sesuai."), RIGHT] },
};
