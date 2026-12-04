import { TEST_TIPS, levelTest, testPivot } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-T (Rows Produk, Columns Shift,
 * Filters Mesin = O2, Average of Cacat in this draw, Clustered Column
 * PivotChart, Slicer Produk). Seed 7, `minuman-segar-abadi`: 18 batches
 * (Data A1:F19), O2 "Filler A".
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L07-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...TEST_TIPS];
const PIVOT = testPivot("average");
const MACHINE = "Filler A";
const PRODUCTS = ["Jus Jambu 250 ml", "Soda Jeruk 330 ml", "Susu Coklat 200 ml", "Teh Lemon 350 ml"];

export const VARIANTS = ["blank", "correct", "count-bukan-average", "tanpa-grafik-slicer"] as const;
export type Variant = (typeof VARIANTS)[number];

const complete = { filters: [{ field: "Mesin", item: MACHINE }], chart: { type: "col" as const }, slicer: { field: "Produk", selected: PRODUCTS } };

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(PIVOT, complete));
    case "count-bukan-average":
      return FIXTURE.build(FIXTURE.pivotOf(PIVOT, { ...complete, values: [{ field: "Cacat", aggregation: "count" }] }));
    case "tanpa-grafik-slicer":
      return FIXTURE.build(FIXTURE.pivotOf(PIVOT, { filters: complete.filters }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: Array.from({ length: 6 }, () => wrong(NO_PIVOT)) },
  correct: { score: 100, correctCount: 6, questions: Array.from({ length: 6 }, () => RIGHT) },
  "count-bukan-average": {
    score: 60,
    correctCount: 4,
    questions: [
      RIGHT,
      wrong("Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal."),
      wrong("Cacat di Values masih dihitung dengan Count, seharusnya Average. Ubah lewat Value Field Settings."),
      RIGHT,
      RIGHT,
      RIGHT,
    ],
  },
  "tanpa-grafik-slicer": {
    score: 75,
    correctCount: 4,
    questions: [
      RIGHT,
      RIGHT,
      RIGHT,
      RIGHT,
      wrong("Belum ada PivotChart dari PivotTable ini. Klik PivotTable → PivotTable Analyze → PivotChart."),
      wrong("Belum ada Slicer Produk yang tersambung ke PivotTable. Klik PivotTable → PivotTable Analyze → Insert Slicer."),
    ],
  },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-T).
const files = excelFiles("L07-T", FIXTURE, ["l07-t-correct"] as const, ["A1:F19", "N2:O2"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-t-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-t-correct": EXPECTED.blank };
