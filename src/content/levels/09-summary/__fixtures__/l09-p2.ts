import { P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor } from "./shared";

/** Test only: the golden fixtures of L09-P2 (before vs after: AVERAGEIFS, SUMIFS, selisih, % perubahan). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(practice2, fixtureToken("L09-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P2_TIPS];

export const VARIANTS = ["blank", "correct", "average-biasa", "pembagi-sesudah"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key as Record<string, number>);
const end = () => FIXTURE.records().length + 1;
const column = (ref: string) => ref.replace(/\d+$/, "");
const formulas = ({ average = true, divisor = "I" } = {}) => ({
  ...formulasFor(keys()[0], (ref) => (average ? `AVERAGEIFS($C$2:$C$${end()},$F$2:$F$${end()},${column(ref)}$1)` : `AVERAGE(C2:C${end()})`)),
  ...formulasFor(keys()[1], (ref) => `SUMIFS($E$2:$E$${end()},$F$2:$F$${end()},${column(ref)}$1)`),
  ...formulasFor(keys()[2], (ref) => `J${ref.slice(1)}-I${ref.slice(1)}`),
  ...formulasFor(
    keys()[3],
    (ref) => `K${ref.slice(1)}/${divisor}${ref.slice(1)}`,
    (ref, value) => {
      if (divisor === "I") return value;
      const row = ref.slice(1);
      const k = keys()[2][`K${row}`];
      return k / (keys()[row === "2" ? 0 : 1][`J${row}`]);
    },
  ),
});

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ cells: formulas() });
    case "average-biasa":
      // AVERAGE over the whole column, its cached value set to the key: the function check fails first.
      return FIXTURE.build({ cells: formulas({ average: false }) });
    case "pembagi-sesudah":
      return FIXTURE.build({ cells: formulas({ divisor: "J" }) });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Sel I3 masih kosong."), wrong("Sel K2 masih kosong."), wrong("Sel L2 masih kosong.")] },
  correct: { score: 100, correctCount: 4, questions: [RIGHT, RIGHT, RIGHT, RIGHT] },
  "average-biasa": { score: 75, correctCount: 3, questions: [wrong("Rumus di I2 tidak memakai fungsi AVERAGEIFS."), RIGHT, RIGHT, RIGHT] },
  "pembagi-sesudah": { score: 70, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Hasil di L2 belum sesuai.")] },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-P2).
const files = excelFiles("L09-P2", FIXTURE, ["l09-p2-correct"] as const, ["A1:F2", "H1:L1", "H2:H3"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p2-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p2-correct": EXPECTED.blank };
