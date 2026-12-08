import { P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor, valuesFor } from "./shared";

/** Test only: the golden fixtures of L09-P1 (KPI: SUM I2:I3, % capaian I4). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(practice1, fixtureToken("L09-P1 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P1_TIPS];

export const VARIANTS = ["blank", "correct", "nilai-diketik", "persen-dikali-100"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key as Record<string, number>);
const end = () => FIXTURE.records().length + 1;
const formulas = (percent: string) => ({
  ...formulasFor(keys()[0], () => `SUM(C2:C${end()})`),
  ...formulasFor(keys()[1], () => `SUM(D2:D${end()})`),
  ...formulasFor(keys()[2], () => percent, (_ref, value) => (percent.endsWith("*100") ? (value as number) * 100 : value)),
});

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ cells: formulas("I2/I3") });
    case "nilai-diketik":
      return FIXTURE.build({ cells: { ...valuesFor(keys()[0]), ...valuesFor(keys()[1]), ...valuesFor(keys()[2]) } });
    case "persen-dikali-100":
      return FIXTURE.build({ cells: formulas("I2/I3*100") });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Sel I3 masih kosong."), wrong("Sel I4 masih kosong.")] },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "nilai-diketik": {
    score: 0,
    correctCount: 0,
    questions: [wrong("Sel I2 berisi nilai yang diketik, bukan rumus."), wrong("Sel I3 berisi nilai yang diketik, bukan rumus."), wrong("Sel I4 berisi nilai yang diketik, bukan rumus.")],
  },
  "persen-dikali-100": { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Hasil di I4 belum sesuai.")] },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-P1).
const files = excelFiles("L09-P1", FIXTURE, ["l09-p1-correct"] as const, ["A1:F2", "H1:H4"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p1-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p1-correct": EXPECTED.blank };
