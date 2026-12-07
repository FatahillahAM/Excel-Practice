import { P3_FILE, P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, sourceLink, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor, rowOf } from "./shared";

/**
 * Test only: the golden fixtures of L08-P3 (XLOOKUP Produk in I, INDEX/MATCH
 * Cacat in J, over `sumber-l08-p3.xlsx`). Seed 7, `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L08-P3 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P3_TIPS];

export const VARIANTS = ["blank", "correct", "vlookup"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key);
const S = "[1]Sumber!";
const last = () => FIXTURE.records().length + 1;
const xlookup = (ref: string) => `_xlfn.XLOOKUP(H${rowOf(ref)},${S}$A$2:$A$${last()},${S}$C$2:$C$${last()})`;
const indexMatch = (ref: string) => `INDEX(${S}$F$2:$F$${last()},MATCH(H${rowOf(ref)},${S}$A$2:$A$${last()},0))`;
const vlookup = (ref: string) => `VLOOKUP(H${rowOf(ref)},${S}$A$2:$F$${last()},3,FALSE)`;
const link = [sourceLink(P3_FILE)];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ links: link, cells: { ...formulasFor(keys()[0], xlookup), ...formulasFor(keys()[1], indexMatch) } });
    case "vlookup":
      return FIXTURE.build({ links: link, cells: { ...formulasFor(keys()[0], vlookup), ...formulasFor(keys()[1], indexMatch) } });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Sel J2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  vlookup: { score: 60, correctCount: 1, questions: [wrong("Rumus di I2 tidak memakai fungsi XLOOKUP."), RIGHT] },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-P3).
const files = excelFiles("L08-P3", FIXTURE, ["l08-p3-correct"] as const, ["H1:J1", "H2:H5"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p3-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p3-correct": EXPECTED.blank };
