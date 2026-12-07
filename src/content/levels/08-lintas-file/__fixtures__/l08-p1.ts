import { DATA_SHEET } from "@/core/content/level-module";
import { P1_FILE, P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, sourceLink, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor, valuesFor } from "./shared";

/**
 * Test only: the golden fixtures of L08-P1 (direct links I2:I4, SUM totals
 * I7:I8 over `sumber-l08-p1.xlsx`). Seed 7, `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L08-P1 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P1_TIPS];

export const VARIANTS = ["blank", "correct", "salinan-internal", "file-lain", "dipindah", "nilai-diketik"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key as Record<string, number>);
const last = () => FIXTURE.records().length + 1;
/** The source row of the batch named in H of `ref`'s row. */
const sourceRow = (ref: string) => {
  const code = FIXTURE.cells()[DATA_SHEET][ref.replace(/^I/, "H")];
  return FIXTURE.records().findIndex((record) => record[0] === code) + 2;
};
/** The formulas a learner writes, with `book` the workbook prefix (`[1]Sumber!`, or `` for this sheet's copy). */
const formulas = (book: string) => ({
  ...formulasFor(keys()[0], (ref) => `${book}E${sourceRow(ref)}`),
  ...formulasFor(keys()[1], (ref) => (ref === "I7" ? `SUM(${book}$E$2:$E$${last()})` : `SUM(${book}$F$2:$F$${last()})`)),
});

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ links: [sourceLink(P1_FILE)], cells: formulas("[1]Sumber!") });
    case "salinan-internal":
      // Copy instead of Cut: the log stays on Data and the formulas read it there.
      return FIXTURE.build({ cut: false, cells: formulas("") });
    case "file-lain":
      return FIXTURE.build({ links: [sourceLink("sumber.xlsx")], cells: formulas("[1]Sumber!") });
    case "dipindah":
      // The source moved to another folder after saving: the link is broken, the cached values remain.
      return FIXTURE.build({ links: [sourceLink(P1_FILE, { target: "../Arsip/sumber-l08-p1.xlsx", absolute: "D:\\Arsip\\sumber-l08-p1.xlsx" })], cells: formulas("[1]Sumber!") });
    case "nilai-diketik":
      return FIXTURE.build({ cells: { ...valuesFor(keys()[0]), ...valuesFor(keys()[1]) } });
  }
}

const NOT_LINKED = (ref: string) => `Rumus di ${ref} belum merujuk file lain. Data sumbernya harus diambil dari file ${P1_FILE}, bukan dari sheet di file ini.`;
const OTHER_FILE = (ref: string) => `Rumus di ${ref} sudah merujuk file lain, tapi file yang dirujuk bukan ${P1_FILE}.`;

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Sel I7 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "salinan-internal": { score: 0, correctCount: 0, questions: [wrong(NOT_LINKED("I2")), wrong(NOT_LINKED("I7"))] },
  "file-lain": { score: 0, correctCount: 0, questions: [wrong(OTHER_FILE("I2")), wrong(OTHER_FILE("I7"))] },
  dipindah: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "nilai-diketik": { score: 0, correctCount: 0, questions: [wrong("Sel I2 berisi nilai yang diketik, bukan rumus."), wrong("Sel I7 berisi nilai yang diketik, bukan rumus.")] },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-P1).
const files = excelFiles("L08-P1", FIXTURE, ["l08-p1-correct", "l08-p1-salinan", "l08-p1-dipindah"] as const, ["H1:I1", "H2:H4", "H6:H8"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = {
  "l08-p1-correct": EXPECTED.correct,
  "l08-p1-salinan": EXPECTED["salinan-internal"],
  "l08-p1-dipindah": EXPECTED.dipindah,
};
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = {
  "l08-p1-correct": EXPECTED.blank,
  "l08-p1-salinan": EXPECTED.blank,
  "l08-p1-dipindah": EXPECTED.blank,
};
