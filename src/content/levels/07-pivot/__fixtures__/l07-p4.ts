import { P4_PIVOT, P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L07-P4 (Rows Produk, Sum of Cacat,
 * Clustered Column PivotChart). Seed 7, `minuman-segar-abadi`: 20 batches
 * (Data A1:F21).
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L07-P4 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P4_TIPS];

export const VARIANTS = ["blank", "correct", "tanpa-grafik", "grafik-garis", "bar"] as const;
export type Variant = (typeof VARIANTS)[number];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(FIXTURE.pivotOf(P4_PIVOT, { chart: { type: "col" } }));
    case "tanpa-grafik":
      return FIXTURE.build(FIXTURE.pivotOf(P4_PIVOT));
    case "grafik-garis":
      return FIXTURE.build(FIXTURE.pivotOf(P4_PIVOT, { chart: { type: "line" } }));
    case "bar":
      return FIXTURE.build(FIXTURE.pivotOf(P4_PIVOT, { chart: { type: "bar" } }));
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const TYPE = "PivotChart sudah ada, tapi jenisnya belum Clustered Column.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "tanpa-grafik": { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Belum ada PivotChart dari PivotTable ini. Klik PivotTable → PivotTable Analyze → PivotChart.")] },
  "grafik-garis": { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong(TYPE)] },
  bar: { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong(TYPE)] },
};

// Excel 2021 files (level-7-fixture-panduan.md › L07-P4).
const files = excelFiles("L07-P4", FIXTURE, ["l07-p4-correct"] as const, ["A1:F21"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p4-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l07-p4-correct": EXPECTED.blank };
