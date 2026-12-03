import { P5_PIVOT, P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-P5 (Rows Mesin, Sum of Jumlah,
 * Slicer Shift = O2). Seed 7, `minuman-segar-abadi`: 22 batches (Data
 * A1:F23), O2 "Pagi".
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L07-P5 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P5_TIPS];

export const VARIANTS = ["blank", "correct", "tanpa-slicer", "slicer-semua", "slicer-siang"] as const;
export type Variant = (typeof VARIANTS)[number];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(P5_PIVOT, { slicer: { field: "Shift", selected: ["Pagi"] } }));
    case "tanpa-slicer":
      return FIXTURE.build(FIXTURE.pivotOf(P5_PIVOT));
    case "slicer-semua":
      return FIXTURE.build(FIXTURE.pivotOf(P5_PIVOT, { slicer: { field: "Shift", selected: ["Pagi", "Siang", "Malam"] } }));
    case "slicer-siang":
      return FIXTURE.build(FIXTURE.pivotOf(P5_PIVOT, { slicer: { field: "Shift", selected: ["Siang"] } }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const NO_SLICER = "Belum ada Slicer Shift yang tersambung ke PivotTable. Klik PivotTable → PivotTable Analyze → Insert Slicer.";
const SLICER_ITEM = "Item yang dipilih di Slicer Shift belum sama dengan sel patokan; pilih satu item itu saja.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "tanpa-slicer": { score: 30, correctCount: 1, questions: [RIGHT, wrong(NO_SLICER), wrong(NO_SLICER)] },
  "slicer-semua": { score: 65, correctCount: 2, questions: [RIGHT, RIGHT, wrong(SLICER_ITEM)] },
  "slicer-siang": { score: 65, correctCount: 2, questions: [RIGHT, RIGHT, wrong(SLICER_ITEM)] },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-P5).
const files = excelFiles("L07-P5", FIXTURE, ["l07-p5-correct"] as const, ["A1:F23", "N2:O2"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p5-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p5-correct": EXPECTED.blank };
