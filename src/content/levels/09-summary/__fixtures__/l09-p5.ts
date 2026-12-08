import type { FixtureConditionalFormat } from "@/adapters/workbook/__fixtures__/chart-cf-parts";
import { P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/** Test only: the golden fixtures of L09-P5 (Less Than on C2:C{n+1}, Data Bars on E2:E{n+1}). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(practice5, fixtureToken("L09-P5 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P5_TIPS];

export const VARIANTS = ["blank", "correct", "dengan-judul", "angka-lain", "greater-than", "color-scale", "setengah-range"] as const;
export type Variant = (typeof VARIANTS)[number];

const end = () => FIXTURE.records().length + 1;
const threshold = () => {
  const check = FIXTURE.snapshot().questions[0].checks[0];
  if (check.name !== "conditional_format" || check.rule.type !== "cellIs") throw new Error("L09-P5 Q1 is a Less Than rule");
  return check.rule.value;
};
const lessThan = (sqref: string, value = threshold(), operator = "lessThan"): FixtureConditionalFormat => ({ sqref, rules: [{ type: "cellIs", operator, formula: String(value) }] });
const bars = (sqref: string): FixtureConditionalFormat => ({ sqref, rules: [{ type: "dataBar" }] });

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  const c = `C2:C${end()}`;
  const e = `E2:E${end()}`;
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ formats: [lessThan(c), bars(e)] });
    case "dengan-judul":
      // The header selected too: the rule still covers the data.
      return FIXTURE.build({ formats: [lessThan(`C1:C${end()}`), bars(`E1:E${end()}`)] });
    case "angka-lain":
      return FIXTURE.build({ formats: [lessThan(c, threshold() + 10), bars(e)] });
    case "greater-than":
      return FIXTURE.build({ formats: [lessThan(c, threshold(), "greaterThan"), bars(e)] });
    case "color-scale":
      return FIXTURE.build({ formats: [lessThan(c), { sqref: e, rules: [{ type: "colorScale" }] }] });
    case "setengah-range":
      return FIXTURE.build({ formats: [lessThan(`C2:C${end() - 5}`), bars(e)] });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: {
    score: 0,
    correctCount: 0,
    questions: [
      wrong("Belum ada Conditional Formatting di range yang diminta soal (mulai C2). Blok range-nya, lalu Home → Conditional Formatting."),
      wrong("Belum ada Conditional Formatting di range yang diminta soal (mulai E2). Blok range-nya, lalu Home → Conditional Formatting."),
    ],
  },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "dengan-judul": { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "angka-lain": { score: 50, correctCount: 1, questions: [wrong("Aturan Highlight Cells Rules → Less Than di range mulai C2 sudah ada, tapi angka batasnya belum sesuai soal."), RIGHT] },
  "greater-than": { score: 50, correctCount: 1, questions: [wrong("Conditional Formatting di range mulai C2 belum memakai aturan Highlight Cells Rules → Less Than."), RIGHT] },
  "color-scale": { score: 50, correctCount: 1, questions: [RIGHT, wrong("Conditional Formatting di range mulai E2 belum memakai aturan Data Bars.")] },
  "setengah-range": {
    score: 50,
    correctCount: 1,
    questions: [
      wrong("Aturan Highlight Cells Rules → Less Than belum mencakup semua sel range mulai C2: blok dari baris pertama sampai baris data terakhir, lalu buat aturannya lagi atau ubah Applies to di Manage Rules."),
      RIGHT,
    ],
  },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-P5).
const files = excelFiles("L09-P5", FIXTURE, ["l09-p5-correct"] as const, ["A1:F3"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p5-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p5-correct": EXPECTED.blank };
