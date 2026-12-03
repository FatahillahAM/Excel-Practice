import { P2_PIVOT, P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-P2 (Rows Mesin, Columns Shift,
 * Filters Produk = O2, Sum of Jumlah). Seed 7, `minuman-segar-abadi`: 16
 * batches (Data A1:F17), O2 "Soda Jeruk 330 ml".
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L07-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P2_TIPS];
const PRODUCT = "Soda Jeruk 330 ml";

export const VARIANTS = ["blank", "correct", "filter-all", "item-lain", "shift-di-rows"] as const;
export type Variant = (typeof VARIANTS)[number];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(P2_PIVOT, { filters: [{ field: "Produk", item: PRODUCT }] }));
    case "filter-all":
      return FIXTURE.build(FIXTURE.pivotOf(P2_PIVOT));
    case "item-lain":
      return FIXTURE.build(FIXTURE.pivotOf(P2_PIVOT, { filters: [{ field: "Produk", item: "Jus Jambu 250 ml" }] }));
    case "shift-di-rows":
      // Rows and Columns swapped.
      return FIXTURE.build(FIXTURE.pivotOf(P2_PIVOT, { rows: ["Shift"], columns: ["Mesin"], filters: [{ field: "Produk", item: PRODUCT }] }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const WRONG_VALUE = (label: string) => `Nilai PivotTable untuk ${label} belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.`;

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "filter-all": {
    score: 35,
    correctCount: 1,
    questions: [RIGHT, wrong("Filter Produk di PivotTable masih (All); pilih item sesuai sel patokan."), wrong(WRONG_VALUE("Capper 1 / Siang"))],
  },
  "item-lain": {
    score: 35,
    correctCount: 1,
    questions: [RIGHT, wrong("Item yang dipilih di Filter Produk belum sama dengan sel patokan."), wrong(WRONG_VALUE("Capper 1 / Siang"))],
  },
  "shift-di-rows": {
    score: 25,
    correctCount: 1,
    questions: [wrong("Mesin ada di Columns, seharusnya di Rows."), RIGHT, wrong("Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.")],
  },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-P2).
const files = excelFiles("L07-P2", FIXTURE, ["l07-p2-correct"] as const, ["A1:F17", "N2:O2"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p2-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p2-correct": EXPECTED.blank };
