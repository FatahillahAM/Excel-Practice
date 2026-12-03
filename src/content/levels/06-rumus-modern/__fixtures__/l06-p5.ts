import { P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { filesPresent, generatedCells, readExcelFile } from "./shared";

/**
 * Test only: the golden fixtures of L06-P5 (SORT(UNIQUE(FILTER())),
 * SEQUENCE). Seed 7, `minuman-segar-abadi`: 11 batches (Data A1:F12); O2
 * Pagi, O3 104. Answers H2:H4 (3 products), J2:J12 (1–11), L2:L5 (4
 * machines). The Excel 2021 files (level-6-fixture-panduan.md › L06-P5) are
 * the prefilled files recalculated and saved by Excel; they skip until the
 * user commits them.
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L06-P5 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P5_TIPS];

export const VARIANTS = ["blank", "correct", "without-sort", "typed-count"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.spill(1, "_xlfn._xlws.SORT(_xlfn.UNIQUE(_xlfn._xlws.FILTER(C2:C12,D2:D12=O2)))"),
    ...FIXTURE.spill(2, "_xlfn.SEQUENCE(COUNTA(A2:A12))"),
    ...FIXTURE.spill(3, "_xlfn._xlws.SORT(_xlfn.UNIQUE(_xlfn._xlws.FILTER(B2:B12,F2:F12>O3)))"),
  };
}

/** Question 1 without `SORT`: the Pagi products in data order. */
export function withoutSort(): Cells {
  const values = { H2: "Soda Jeruk 330 ml", H3: "Susu Coklat 200 ml", H4: "Jus Jambu 250 ml" };
  return { ...correct(), ...FIXTURE.spill(1, "_xlfn.UNIQUE(_xlfn._xlws.FILTER(C2:C12,D2:D12=O2))", values) };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "without-sort":
      return FIXTURE.build(withoutSort());
    case "typed-count":
      // The number of rows typed into SEQUENCE: the right list, but nothing refers to the data.
      return FIXTURE.build({ ...correct(), ...FIXTURE.spill(2, "_xlfn.SEQUENCE(11)") });
  }
}

const WITHOUT_SORT: ExpectedGrade = { score: 65, correctCount: 2, questions: [wrong("Rumus di H2 tidak memakai fungsi SORT."), RIGHT, RIGHT] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "J2", "L2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "without-sort": WITHOUT_SORT,
  "typed-count": { score: 70, correctCount: 2, questions: [RIGHT, wrong("Rumus di J2 hanya berisi angka, tidak merujuk sel."), RIGHT] },
};

// ---------------------------------------------------------------------------
// Excel 2021 files (level-6-fixture-panduan.md › L06-P5): the prefilled files
// opened in Excel 2021, recalculated (Ctrl+Alt+F9) and saved.

export const EXCEL_FIXTURES = ["l06-p5-correct", "l06-p5-tanpa-sort"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l06-p5-correct": EXPECTED.correct,
  "l06-p5-tanpa-sort": WITHOUT_SORT,
};

/** The prefilled files: every formula written by code as a dynamic array; the user only recalculates and saves. */
export const PREFILLED: Readonly<Record<ExcelFixture, () => Promise<Uint8Array>>> = {
  "l06-p5-correct": () => FIXTURE.build(correct()),
  "l06-p5-tanpa-sort": () => FIXTURE.build(withoutSort()),
};

/** How each prefilled file grades before Excel touches it (the cached values are already Excel's). */
export const EXPECTED_PREFILLED = EXPECTED_EXCEL;

export const excelFixturesPresent = () => filesPresent("L06-P5", EXCEL_FIXTURES);
export const readExcelFixture = (name: ExcelFixture) => readExcelFile(name);

/** The log A1:F12 and the criteria N2:O3, as generated now. */
export const driftGuardCells = () => generatedCells(FIXTURE, ["A1:F12", "N2:O3"]);
