import type { FixtureChart } from "@/adapters/workbook/__fixtures__/chart-cf-parts";
import { P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor } from "./shared";

/** Test only: the golden fixtures of L09-P4 (SUMIFS per date I2:I{k+1}, Line Chart over H1:I{k+1}). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(practice4, fixtureToken("L09-P4 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P4_TIPS];

export const VARIANTS = ["blank", "correct", "column-chart", "kurang-satu-baris", "tanpa-label", "grafik-dari-log"] as const;
export type Variant = (typeof VARIANTS)[number];

const key = () => FIXTURE.snapshot().questions[0].key as Record<string, number>;
const end = () => FIXTURE.records().length + 1;
const last = () => Object.keys(key()).length + 1;
const sumifs = () => formulasFor(key(), (ref) => `SUMIFS($C$2:$C$${end()},$A$2:$A$${end()},H${ref.slice(1)})`);
/** The chart Excel 2021 makes from H1:I{k+1}: the series named by I1, values I, labels H. */
const chart = (extra: Partial<FixtureChart> = {}): FixtureChart => ({ type: "line", name: "Data!$I$1", values: `Data!$I$2:$I$${last()}`, categories: `Data!$H$2:$H$${last()}`, ...extra });

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ cells: sumifs(), chart: chart() });
    case "column-chart":
      return FIXTURE.build({ cells: sumifs(), chart: chart({ type: "column" }) });
    case "kurang-satu-baris":
      return FIXTURE.build({ cells: sumifs(), chart: chart({ values: `Data!$I$2:$I$${last() - 1}`, categories: `Data!$H$2:$H$${last() - 1}` }) });
    case "tanpa-label":
      // Only I1:I{k+1} selected: Excel numbers the axis 1, 2, 3 (no categories).
      return FIXTURE.build({ cells: sumifs(), chart: chart({ categories: undefined }) });
    case "grafik-dari-log":
      // A Line Chart straight from the log (Output by row), not the totals per date.
      return FIXTURE.build({ cells: sumifs(), chart: chart({ name: "Data!$C$1", values: `Data!$C$2:$C$${end()}`, categories: `Data!$A$2:$A$${end()}` }) });
  }
}

const VALUES = "Grafik Line sudah ada, tapi nilai seri-nya belum diambil dari range yang diminta soal (mulai I2). Cek lewat klik kanan grafik → Select Data.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Belum ada grafik di file ini untuk data mulai I2. Blok datanya, lalu Insert → Charts.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "column-chart": { score: 50, correctCount: 1, questions: [RIGHT, wrong("Sudah ada grafik, tapi belum ada grafik Line untuk data mulai I2.")] },
  "kurang-satu-baris": { score: 50, correctCount: 1, questions: [RIGHT, wrong(VALUES)] },
  "tanpa-label": {
    score: 50,
    correctCount: 1,
    questions: [RIGHT, wrong("Nilai grafik Line (mulai I2) sudah benar, tapi label sumbunya belum dari range yang diminta soal. Cek lewat Select Data → Horizontal (Category) Axis Labels → Edit.")],
  },
  "grafik-dari-log": { score: 50, correctCount: 1, questions: [RIGHT, wrong(VALUES)] },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-P4).
const files = excelFiles("L09-P4", FIXTURE, ["l09-p4-correct", "l09-p4-column"] as const, ["A1:F2", "H1:I1", "H2:H3"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p4-correct": EXPECTED.correct, "l09-p4-column": EXPECTED["column-chart"] };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p4-correct": EXPECTED.blank, "l09-p4-column": EXPECTED.blank };
