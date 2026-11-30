import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import { P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L03-P2 (SUMIFS). Seed 7,
 * `plastik-sinar-jaya`: 19 batches (Data A1:G20), lines in I2:I4, O2 =
 * Siang, O3 = Wadah 2 L. Expected: J2 `=SUMIFS($E$2:$E$20,$B$2:$B$20,I2)`, K2
 * `=SUMIFS($F$2:$F$20,$B$2:$B$20,I2)`, L2
 * `=SUMIFS($E$2:$E$20,$B$2:$B$20,I2,$C$2:$C$20,$O$2)`, M2
 * `=SUMIFS($G$2:$G$20,$B$2:$B$20,I2,$D$2:$D$20,$O$3)`, each filled to row 4.
 * The Excel-saved files (README.md › L03-P2) skip until the user commits them.
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L03-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [P2_TIPS.order, P2_TIPS.check, P2_TIPS.twoCriteria, P2_TIPS.textCell];

export const VARIANTS = ["blank", "correct", "sumif", "intersection", "typed-values", "typed-shift", "wrong-function"] as const;
export type Variant = (typeof VARIANTS)[number];

/** As the README asks: one formula per column, filled down (Excel saves a fill as a shared formula). */
function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "SUMIFS($E$2:$E$20,$B$2:$B$20,I2)"),
    ...FIXTURE.filled(2, 1, "SUMIFS($F$2:$F$20,$B$2:$B$20,I2)"),
    ...FIXTURE.filled(3, 2, "SUMIFS($E$2:$E$20,$B$2:$B$20,I2,$C$2:$C$20,$O$2)"),
    ...FIXTURE.filled(4, 3, "SUMIFS($G$2:$G$20,$B$2:$B$20,I2,$D$2:$D$20,$O$3)"),
  };
}

/** The fixture workbook of `variant`. `blank` is the file sent for Excel (no answers). */
export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "sumif":
      // One criterion: SUMIF (sum range last), bounded or whole columns, is accepted.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "SUMIF($B$2:$B$20,I2,$E$2:$E$20)"), ...FIXTURE.filled(2, 1, "SUMIF(B:B,I2,F:F)") });
    case "intersection":
      // The space operator: $E$2:$E$20 intersected with $E:$E is still the declared reference (5.4).
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, "SUMIFS($E$2:$E$20 $E:$E,$B$2:$B$20,I2,$C$2:$C$20,$O$2 $O:$O)") });
    case "typed-values":
      // Paste Values over K2:K4.
      return FIXTURE.build({ ...correct(), ...Object.fromEntries(Object.entries(FIXTURE.keyOf(2)).map(([ref, value]) => [ref, typedValue(value)])) });
    case "typed-shift":
      // "Siang" typed instead of the monitored-shift cell: the right values, not the requested reference.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, 'SUMIFS($E$2:$E$20,$B$2:$B$20,I2,$C$2:$C$20,"Siang")') });
    case "wrong-function":
      // SUMPRODUCT gives the same downtimes without SUMIFS.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, "SUMPRODUCT(($B$2:$B$20=I2)*($D$2:$D$20=$O$3)*$G$2:$G$20)") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT];
const TYPED: ExpectedGrade = { score: 75, correctCount: 3, questions: [RIGHT, wrong("Sel K2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2", "M2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  sumif: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  intersection: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "typed-values": TYPED,
  "typed-shift": {
    score: 75,
    correctCount: 3,
    questions: [RIGHT, RIGHT, wrong("Rumus di L2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin."), RIGHT],
  },
  "wrong-function": { score: 75, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong("Rumus di M2 tidak memakai fungsi SUMIFS.")] },
};

// ---------------------------------------------------------------------------
// Excel 2021 files (README.md › L03-P2): `buildFixture("blank")` opened,
// answered and saved by Excel 2021, committed as they are. Never written by code.

export const EXCEL_FIXTURES = ["l03-p2-correct", "l03-p2-typed-values"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l03-p2-correct": { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "l03-p2-typed-values": TYPED,
};

const excelPath = (name: ExcelFixture) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved L03-P2 file is committed: `false` (golden tests skip) when none is; throws (the suite fails) when only some are. */
export function excelFixturesPresent(): boolean {
  const present = EXCEL_FIXTURES.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < EXCEL_FIXTURES.length) {
    const missing = EXCEL_FIXTURES.filter((name) => !present.includes(name));
    throw new Error(`L03-P2 Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (README.md › L03-P2)`);
  }
  return true;
}

export async function readExcelFixture(name: ExcelFixture): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}

/** The Data cells the drift guard compares: the batches A1:G20, the lines I1:I4 and the parameters N2:O3, as generated now. */
export function driftGuardCells(): Record<string, number | string> {
  const data = FIXTURE.cells()[DATA_SHEET];
  return Object.fromEntries(
    [...expandRange("A1:G20")!, ...expandRange("I1:I4")!, ...expandRange("N2:O3")!].map((ref) => {
      const value = data[ref];
      if (value === undefined) throw new Error(`driftGuardCells: generated Data has no ${ref}`);
      return [ref, value];
    }),
  );
}
