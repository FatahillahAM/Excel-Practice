import { P3_PIVOT, P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-P3 (Rows Mesin, Count of Kode Batch,
 * Average of Cacat). Seed 7, `minuman-segar-abadi`: 20 batches (Data A1:F21).
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L07-P3 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P3_TIPS];

export const VARIANTS = ["blank", "correct", "cacat-sum"] as const;
export type Variant = (typeof VARIANTS)[number];

const CACAT_SUM = [
  { field: "Kode Batch", aggregation: "count" },
  { field: "Cacat", aggregation: "sum" },
] as const;

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(P3_PIVOT));
    case "cacat-sum":
      // Cacat left as Sum (Value Field Settings not changed).
      return FIXTURE.build(FIXTURE.pivotOf(P3_PIVOT, { values: [...CACAT_SUM] }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const LAYOUT = "Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.";
const CACAT = "Cacat di Values masih dihitung dengan Sum, seharusnya Average. Ubah lewat Value Field Settings.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "cacat-sum": { score: 0, correctCount: 0, questions: [wrong(CACAT), wrong(LAYOUT)] },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-P3).
const files = excelFiles("L07-P3", FIXTURE, ["l07-p3-correct", "l07-p3-cacat-sum"] as const, ["A1:F21"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p3-correct": EXPECTED.correct, "l07-p3-cacat-sum": EXPECTED["cacat-sum"] };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p3-correct": EXPECTED.blank, "l07-p3-cacat-sum": EXPECTED.blank };
