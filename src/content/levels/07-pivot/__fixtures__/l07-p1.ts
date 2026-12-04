import { P1_PIVOT, P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-P1 (Rows Produk, Sum of Jumlah).
 * Seed 7, `minuman-segar-abadi`: 20 batches (Data A1:F21), 3 products.
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L07-P1 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P1_TIPS];

export const VARIANTS = ["blank", "correct", "di-sel-lain", "produk-di-values", "count-bukan-sum", "belum-refresh"] as const;
export type Variant = (typeof VARIANTS)[number];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(P1_PIVOT));
    case "di-sel-lain":
      // Position-independent: the same PivotTable made at K10 still grades.
      return FIXTURE.build(FIXTURE.pivotOf(P1_PIVOT, { anchor: "K10" }));
    case "produk-di-values":
      // The two fields swapped: Jumlah in Rows, Produk counted in Values.
      return FIXTURE.build(FIXTURE.pivotOf(P1_PIVOT, { rows: ["Jumlah"], values: [{ field: "Produk", aggregation: "count" }] }));
    case "count-bukan-sum":
      return FIXTURE.build(FIXTURE.pivotOf(P1_PIVOT, { values: [{ field: "Jumlah", aggregation: "count" }] }));
    case "belum-refresh":
      // Data changed after the PivotTable was made, no Refresh: one product's total is the old one.
      return FIXTURE.build(FIXTURE.pivotOf(P1_PIVOT, { cellValue: (cell, computed) => (cell.row === "Susu Coklat 200 ml" ? computed - 500 : computed) }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const LAYOUT = "Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "di-sel-lain": { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "produk-di-values": { score: 0, correctCount: 0, questions: [wrong("Produk ada di Values, seharusnya di Rows."), wrong(LAYOUT)] },
  "count-bukan-sum": { score: 0, correctCount: 0, questions: [wrong("Jumlah di Values masih dihitung dengan Count, seharusnya Sum. Ubah lewat Value Field Settings."), wrong(LAYOUT)] },
  "belum-refresh": {
    score: 50,
    correctCount: 1,
    questions: [RIGHT, wrong("Nilai PivotTable untuk Susu Coklat 200 ml belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.")],
  },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-P1).
const files = excelFiles("L07-P1", FIXTURE, ["l07-p1-correct", "l07-p1-jumlah-di-rows"] as const, ["A1:F21"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = {
  "l07-p1-correct": EXPECTED.correct,
  "l07-p1-jumlah-di-rows": { score: 0, correctCount: 0, questions: [wrong("Jumlah ada di Rows, seharusnya di Values."), wrong(LAYOUT)] },
};
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p1-correct": EXPECTED.blank, "l07-p1-jumlah-di-rows": EXPECTED.blank };
