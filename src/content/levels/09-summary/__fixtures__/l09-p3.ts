import { P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor, valuesFor } from "./shared";

/** Test only: the golden fixtures of L09-P3 (Top 5 downtime: LARGE L2:L6, names M2:M6). Seed 7, `minuman-segar-abadi`. */

export const FIXTURE = itemFixture(practice3, fixtureToken("L09-P3 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P3_TIPS];

export const VARIANTS = ["blank", "correct", "xlookup", "nama-diketik"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key as Record<string, number | string>);
/** The last row of the given totals table H:I. */
const last = () => {
  const data = FIXTURE.cells().Data;
  let row = 2;
  while (data[`H${row + 1}`] !== undefined) row++;
  return row;
};
const large = () => formulasFor(keys()[0], (ref) => `LARGE($I$2:$I$${last()},K${ref.slice(1)})`);

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ cells: { ...large(), ...formulasFor(keys()[1], (ref) => `INDEX($H$2:$H$${last()},MATCH(L${ref.slice(1)},$I$2:$I$${last()},0))`) } });
    case "xlookup":
      return FIXTURE.build({ cells: { ...large(), ...formulasFor(keys()[1], (ref) => `_xlfn.XLOOKUP(L${ref.slice(1)},$I$2:$I$${last()},$H$2:$H$${last()})`) } });
    case "nama-diketik":
      return FIXTURE.build({ cells: { ...large(), ...valuesFor(keys()[1]) } });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel L2 masih kosong."), wrong("Sel M2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  xlookup: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "nama-diketik": { score: 50, correctCount: 1, questions: [RIGHT, wrong("Sel M2 berisi nilai yang diketik, bukan rumus.")] },
};

// Excel 2021 files (level-9-fixture-panduan.md › L09-P3).
const files = excelFiles("L09-P3", FIXTURE, ["l09-p3-correct"] as const, ["A1:F2", "H1:I3", "K1:M1"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p3-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l09-p3-correct": EXPECTED.blank };
