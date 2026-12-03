import { DATA_SHEET } from "@/core/content/level-module";
import { TEST_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { filesPresent, generatedCells, readExcelFile, typedKey, typedRows } from "./shared";

/**
 * Test only: the golden fixtures of L05-T. Seed 7, `minuman-segar-abadi`: 8
 * log rows in A2:G9 (6 batches; rows 8 and 9 are copies). Expected: H2
 * `=PROPER(TRIM(B2))`, I2 `=LEFT(A2,FIND("-",A2)-1)`, J2 `=DATE(C2,D2,E2)`,
 * K2 `=EDATE(J2,F2)`, L2 `=COUNTIF($A$2:$A$9,A2)`, each filled to row 9;
 * N2:O7 the 6 batches' Kode Batch and Jumlah as values (copied, then Remove
 * Duplicates), N8:O9 empty. The Excel 2021 files (level-5-fixture-panduan.md ›
 * L05-T) skip until the user commits them.
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L05-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...TEST_TIPS];

export const VARIANTS = ["blank", "formulas-only", "correct", "typed-values", "copied-not-removed"] as const;
export type Variant = (typeof VARIANTS)[number];

/** Questions 1–5 as formulas filled down (what the prefilled files hold). */
export function formulas(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "PROPER(TRIM(B2))"),
    ...FIXTURE.filled(2, 1, 'LEFT(A2,FIND("-",A2)-1)'),
    ...FIXTURE.filled(3, 2, "DATE(C2,D2,E2)"),
    ...FIXTURE.filled(4, 3, "EDATE(J2,F2)"),
    ...FIXTURE.filled(5, 4, "COUNTIF($A$2:$A$9,A2)"),
  };
}

/** A2:A9 and G2:G9 copied to N2 and O2, before Remove Duplicates. */
export function copied(): Cells {
  const data = FIXTURE.cells()[DATA_SHEET];
  return typedRows("N", Array.from({ length: 8 }, (_, r) => [data[`A${r + 2}`], data[`G${r + 2}`]]));
}

export const correct = (): Cells => ({ ...formulas(), ...typedKey(FIXTURE, 6) });

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "formulas-only":
      return FIXTURE.build(formulas());
    case "correct":
      return FIXTURE.build(correct());
    case "typed-values":
      return FIXTURE.build({ ...correct(), ...typedKey(FIXTURE, 1) });
    case "copied-not-removed":
      return FIXTURE.build({ ...formulas(), ...copied() });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT];
const TYPED: ExpectedGrade = { score: 85, correctCount: 5, questions: [wrong("Sel H2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] };
const NOT_REMOVED: ExpectedGrade = { score: 80, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, wrong("Sel N8 seharusnya kosong: masih ada baris dobel yang belum terhapus.")] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "I2", "J2", "K2", "L2", "N2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  "formulas-only": { score: 80, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, wrong("Sel N2 masih kosong.")] },
  correct: { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "typed-values": TYPED,
  "copied-not-removed": NOT_REMOVED,
};

// ---------------------------------------------------------------------------
// Excel 2021 files (level-5-fixture-panduan.md › L05-T): the prefilled files
// recalculated in Excel 2021, with the copy and Remove Duplicates done there.

export const EXCEL_FIXTURES = ["l05-t-correct", "l05-t-typed-values", "l05-t-belum-dihapus"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l05-t-correct": EXPECTED.correct,
  "l05-t-typed-values": TYPED,
  "l05-t-belum-dihapus": NOT_REMOVED,
};

/** The prefilled files (questions 1–5 filled by code); `l05-t-belum-dihapus` already holds the copy, the other two get it in Excel. */
export const PREFILLED: Readonly<Record<ExcelFixture, () => Promise<Uint8Array>>> = {
  "l05-t-correct": () => FIXTURE.build(formulas()),
  "l05-t-typed-values": () => FIXTURE.build({ ...formulas(), ...typedKey(FIXTURE, 1) }),
  "l05-t-belum-dihapus": () => FIXTURE.build({ ...formulas(), ...copied() }),
};

/** How each prefilled file grades before the user's Excel steps (question 6 still empty in two of them). */
export const EXPECTED_PREFILLED: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l05-t-correct": EXPECTED["formulas-only"],
  "l05-t-typed-values": { score: 65, correctCount: 4, questions: [wrong("Sel H2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT, RIGHT, RIGHT, wrong("Sel N2 masih kosong.")] },
  "l05-t-belum-dihapus": NOT_REMOVED,
};

export const excelFixturesPresent = () => filesPresent("L05-T", EXCEL_FIXTURES);
export const readExcelFixture = (name: ExcelFixture) => readExcelFile(name);

/** The log A1:G9 and the copy headers N1:O1, as generated now. */
export const driftGuardCells = () => generatedCells(FIXTURE, ["A1:G9", "N1:O1"]);
