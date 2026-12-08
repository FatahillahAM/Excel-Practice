import { T_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor } from "./shared";

/** Test only: the golden fixtures of L09-T (KPI, % capaian, AVERAGEIFS, Top 3, Line Chart over P:Q, Less Than on C). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L09-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...T_TIPS];

export const VARIANTS = ["blank", "correct", "tanpa-grafik-dan-cf"] as const;
export type Variant = (typeof VARIANTS)[number];

const snapshot = () => FIXTURE.snapshot();
const keys = () => snapshot().questions.map((q) => q.key as Record<string, number | string>);
const end = () => FIXTURE.records().length + 1;
const lastOf = (column: string) => {
  const data = FIXTURE.cells().Data;
  let row = 2;
  while (data[`${column}${row + 1}`] !== undefined) row++;
  return row;
};
const threshold = () => {
  const check = snapshot().questions[5].checks[0];
  if (check.name !== "conditional_format" || check.rule.type !== "cellIs") throw new Error("L09-T Q6 is a Less Than rule");
  return check.rule.value;
};
const cells = () => ({
  ...formulasFor(keys()[0], () => `SUM(C2:C${end()})`),
  ...formulasFor(keys()[1], () => `I2/SUM(D2:D${end()})`),
  ...formulasFor(keys()[2], (ref) => `AVERAGEIFS($C$2:$C$${end()},$F$2:$F$${end()},H${ref.slice(1)})`),
  ...formulasFor(keys()[3], (ref) =>
    ref.startsWith("I") ? `LARGE($N$2:$N$${lastOf("M")},H${ref.slice(1)})` : `INDEX($M$2:$M$${lastOf("M")},MATCH(I${ref.slice(1)},$N$2:$N$${lastOf("M")},0))`,
  ),
});

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({
        cells: cells(),
        chart: { type: "line", name: "Data!$Q$1", values: `Data!$Q$2:$Q$${lastOf("P")}`, categories: `Data!$P$2:$P$${lastOf("P")}` },
        formats: [{ sqref: `C2:C${end()}`, rules: [{ type: "cellIs", operator: "lessThan", formula: String(threshold()) }] }],
      });
    case "tanpa-grafik-dan-cf":
      return FIXTURE.build({ cells: cells() });
  }
}

const NO_CHART = "Belum ada grafik di file ini untuk data mulai Q2. Blok datanya, lalu Insert → Charts.";
const NO_CF = "Belum ada Conditional Formatting di range yang diminta soal (mulai C2). Blok range-nya, lalu Home → Conditional Formatting.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: {
    score: 0,
    correctCount: 0,
    questions: [wrong("Sel I2 masih kosong."), wrong("Sel I3 masih kosong."), wrong("Sel I6 masih kosong."), wrong("Sel I10 masih kosong."), wrong(NO_CHART), wrong(NO_CF)],
  },
  correct: { score: 100, correctCount: 6, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  "tanpa-grafik-dan-cf": { score: 70, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT, wrong(NO_CHART), wrong(NO_CF)] },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-T).
const files = excelFiles("L09-T", FIXTURE, ["l09-t-correct"] as const, ["A1:F2", "M1:N2", "P1:Q2"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-t-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-t-correct": EXPECTED.blank };
