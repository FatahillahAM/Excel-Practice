import { P2_FILE, P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, sourceLink, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, formulasFor, rowOf } from "./shared";

/**
 * Test only: the golden fixtures of L08-P2 (SUMIFS per machine in I, COUNTIFS
 * per machine in the M2 shift in J, over `sumber-l08-p2.xlsx`). Seed 7,
 * `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L08-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P2_TIPS];

export const VARIANTS = ["blank", "correct", "tanpa-countifs", "value-error"] as const;
export type Variant = (typeof VARIANTS)[number];

const keys = () => FIXTURE.snapshot().questions.map((q) => q.key as Record<string, number>);
const S = "[1]Sumber!";
const sumifs = (ref: string) => `SUMIFS(${S}$E:$E,${S}$B:$B,H${rowOf(ref)})`;
const countifs = (ref: string) => `COUNTIFS(${S}$B:$B,H${rowOf(ref)},${S}$D:$D,$M$2)`;
const link = [sourceLink(P2_FILE)];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ links: link, cells: { ...formulasFor(keys()[0], sumifs), ...formulasFor(keys()[1], countifs) } });
    case "tanpa-countifs": {
      const last = FIXTURE.records().length + 1;
      const sumproduct = (ref: string) => `SUMPRODUCT((${S}$B$2:$B$${last}=H${rowOf(ref)})*(${S}$D$2:$D$${last}=$M$2))`;
      return FIXTURE.build({ links: link, cells: { ...formulasFor(keys()[0], sumifs), ...formulasFor(keys()[1], sumproduct) } });
    }
    case "value-error":
      // Recalculated with the source file closed: SUMIFS over another file gives #VALUE!.
      return FIXTURE.build({ links: link, cells: { ...formulasFor(keys()[0], sumifs, () => ({ error: "#VALUE!" })), ...formulasFor(keys()[1], countifs) } });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel I2 masih kosong."), wrong("Sel J2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "tanpa-countifs": { score: 40, correctCount: 1, questions: [RIGHT, wrong("Rumus di J2 tidak memakai fungsi COUNTIFS.")] },
  "value-error": { score: 60, correctCount: 1, questions: [wrong("Rumus di I2 menghasilkan error."), RIGHT] },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-P2).
const files = excelFiles("L08-P2", FIXTURE, ["l08-p2-correct"] as const, ["H1:J1", "L2:M2"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p2-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p2-correct": EXPECTED.blank };
