import { TEST_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";
import { typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { filesPresent, generatedCells, readExcelFile, typedKey } from "./shared";

/**
 * Test only: the golden fixtures of L06-T. Seed 7, `minuman-segar-abadi`: 14
 * batches (Data A1:F15); V2 Filler A, V3 Malam. Answers H2:H5 (4 machines A
 * to Z), J2 4, L2:L3 (2 batches), N2:N15 (by Cacat), P2 33120, R2:R5 (4
 * products). The Excel 2021 files (level-6-fixture-panduan.md › L06-T) skip
 * until the user commits them.
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L06-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...TEST_TIPS];

export const VARIANTS = ["blank", "correct", "typed-values", "blocked-spill"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.spill(1, "_xlfn._xlws.SORT(_xlfn.UNIQUE(B2:B15))"),
    ...FIXTURE.single(2, "COUNTA(_xlfn.UNIQUE(C2:C15))"),
    ...FIXTURE.spill(3, '_xlfn._xlws.FILTER(A2:A15,(B2:B15=V2)*(D2:D15=V3),"Tidak ada")'),
    ...FIXTURE.spill(4, "_xlfn.SORTBY(A2:A15,F2:F15,-1)"),
    ...FIXTURE.single(5, "_xlfn.LET(_xlpm.jumlah,SUMIFS(E2:E15,B2:B15,V2),_xlpm.cacat,SUMIFS(F2:F15,B2:B15,V2),_xlpm.jumlah-_xlpm.cacat)"),
    ...FIXTURE.spill(6, "_xlfn._xlws.SORT(_xlfn.UNIQUE(_xlfn._xlws.FILTER(C2:C15,B2:B15=V2)))"),
  };
}

/** Question 4 pasted as values over N2:N15. */
export const typedValues = (): Cells => ({ ...correct(), ...typedKey(FIXTURE, 4) });

/** A note typed into H4 blocks question 1's spill: Excel keeps the formula in H2 alone, showing #SPILL!. */
export function blockedSpill(): Cells {
  const cells: Cells = { ...correct() };
  for (const ref of ["H3", "H4", "H5"]) delete cells[ref];
  return { ...cells, H2: { formula: "_xlfn._xlws.SORT(_xlfn.UNIQUE(B2:B15))", array: { ref: "H2" }, value: { error: "#SPILL!" } }, H4: typedValue("cek lagi") };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "typed-values":
      return FIXTURE.build(typedValues());
    case "blocked-spill":
      return FIXTURE.build(blockedSpill());
  }
}

const TYPED: ExpectedGrade = { score: 80, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, wrong("Sel N2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT] };
const BLOCKED: ExpectedGrade = {
  score: 85,
  correctCount: 5,
  questions: [wrong("Hasil rumus di H2 belum mengisi daftar yang diminta: jumlah baris atau kolom hasilnya berbeda."), RIGHT, RIGHT, RIGHT, RIGHT, RIGHT],
};

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["H2", "J2", "L2", "N2", "P2", "R2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 6, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  "typed-values": TYPED,
  "blocked-spill": BLOCKED,
};

// ---------------------------------------------------------------------------
// Excel 2021 files (level-6-fixture-panduan.md › L06-T): the prefilled files
// opened in Excel 2021, recalculated (Ctrl+Alt+F9) and saved.

export const EXCEL_FIXTURES = ["l06-t-correct", "l06-t-typed-values", "l06-t-terhalang"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l06-t-correct": EXPECTED.correct,
  "l06-t-typed-values": TYPED,
  "l06-t-terhalang": BLOCKED,
};

export const PREFILLED: Readonly<Record<ExcelFixture, () => Promise<Uint8Array>>> = {
  "l06-t-correct": () => FIXTURE.build(correct()),
  "l06-t-typed-values": () => FIXTURE.build(typedValues()),
  "l06-t-terhalang": () => FIXTURE.build(blockedSpill()),
};

export const EXPECTED_PREFILLED = EXPECTED_EXCEL;

export const excelFixturesPresent = () => filesPresent("L06-T", EXCEL_FIXTURES);
export const readExcelFixture = (name: ExcelFixture) => readExcelFile(name);

/** The log A1:F15 and the criteria U2:V3, as generated now. */
export const driftGuardCells = () => generatedCells(FIXTURE, ["A1:F15", "U2:V3"]);
