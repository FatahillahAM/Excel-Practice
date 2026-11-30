import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import { TEST_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L03-T. Seed 7, `plastik-sinar-jaya`:
 * 12 batches (Data A1:G13), lines in I2:I4, products in Q2:Q5, O2 = Malam,
 * O3 = 16. Expected: J2 `=COUNTIFS($B$2:$B$13,I2)`, K2
 * `=COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)`, L2
 * `=SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)`, M2
 * `=MAXIFS($E$2:$E$13,$B$2:$B$13,I2)`, R2 `=AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)`,
 * S2 `=SUMIFS($F$2:$F$13,$D$2:$D$13,Q2)`.
 * The Excel-saved files (README.md › L03-T) skip until the user commits them.
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L03-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = Object.values(TEST_TIPS);

export const VARIANTS = ["blank", "correct", "single-criterion", "whole-columns", "typed-values", "wrong-function"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "COUNTIFS($B$2:$B$13,I2)"),
    ...FIXTURE.filled(2, 1, 'COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)'),
    ...FIXTURE.filled(3, 2, "SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)"),
    ...FIXTURE.filled(4, 3, "_xlfn.MAXIFS($E$2:$E$13,$B$2:$B$13,I2)"),
    ...FIXTURE.filled(5, 4, "AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)"),
    ...FIXTURE.filled(6, 5, "SUMIFS($F$2:$F$13,$D$2:$D$13,Q2)"),
  };
}

/** The fixture workbook of `variant`. `blank` is the file sent for Excel (no answers). */
export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "single-criterion":
      // COUNTIF, AVERAGEIF and SUMIF where one criterion suffices.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.filled(1, 0, "COUNTIF($B$2:$B$13,I2)"),
        ...FIXTURE.filled(5, 4, "AVERAGEIF($D$2:$D$13,Q2,$E$2:$E$13)"),
        ...FIXTURE.filled(6, 5, "SUMIF($D$2:$D$13,Q2,$F$2:$F$13)"),
      });
    case "whole-columns":
      return FIXTURE.build({
        ...FIXTURE.filled(1, 0, "COUNTIFS(B:B,I2)"),
        ...FIXTURE.filled(2, 1, 'COUNTIFS(B:B,I2,G:G,">"&$O$3)'),
        ...FIXTURE.filled(3, 2, "SUMIFS(E:E,B:B,I2,C:C,$O$2)"),
        ...FIXTURE.filled(4, 3, "_xlfn.MAXIFS(E:E,B:B,I2)"),
        ...FIXTURE.filled(5, 4, "AVERAGEIFS(E:E,D:D,Q2)"),
        ...FIXTURE.filled(6, 5, "SUMIFS(F:F,D:D,Q2)"),
      });
    case "typed-values":
      // Paste Values over J2:J4.
      return FIXTURE.build({ ...correct(), ...Object.fromEntries(Object.entries(FIXTURE.keyOf(1)).map(([ref, value]) => [ref, typedValue(value)])) });
    case "wrong-function":
      // The right totals in L, but through SUMPRODUCT instead of SUMIFS.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(3, 2, "SUMPRODUCT(($B$2:$B$13=I2)*($C$2:$C$13=$O$2)*$E$2:$E$13)") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT];
const TYPED: ExpectedGrade = { score: 85, correctCount: 5, questions: [wrong("Sel J2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] };
const WRONG_FUNCTION: ExpectedGrade = { score: 85, correctCount: 5, questions: [RIGHT, RIGHT, wrong("Rumus di L2 tidak memakai fungsi SUMIFS."), RIGHT, RIGHT, RIGHT] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2", "M2", "R2", "S2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "single-criterion": { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "whole-columns": { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "typed-values": TYPED,
  "wrong-function": WRONG_FUNCTION,
};

// ---------------------------------------------------------------------------
// Excel 2021 files (README.md › L03-T): `buildFixture("blank")` opened,
// answered and saved by Excel 2021, committed as they are. Never written by code.

export const EXCEL_FIXTURES = ["l03-t-correct", "l03-t-typed-values", "l03-t-wrong-function"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l03-t-correct": { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "l03-t-typed-values": TYPED,
  "l03-t-wrong-function": WRONG_FUNCTION,
};

const excelPath = (name: ExcelFixture) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved L03-T file is committed: `false` (golden tests skip) when none is; throws (the suite fails) when only some are. */
export function excelFixturesPresent(): boolean {
  const present = EXCEL_FIXTURES.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < EXCEL_FIXTURES.length) {
    const missing = EXCEL_FIXTURES.filter((name) => !present.includes(name));
    throw new Error(`L03-T Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (README.md › L03-T)`);
  }
  return true;
}

export async function readExcelFixture(name: ExcelFixture): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}

/** The Data cells the drift guard compares: the batches A1:G13, the lines I1:I4, the products Q1:Q5 and the parameters N2:O3, as generated now. */
export function driftGuardCells(): Record<string, number | string> {
  const data = FIXTURE.cells()[DATA_SHEET];
  return Object.fromEntries(
    [...expandRange("A1:G13")!, ...expandRange("I1:I4")!, ...expandRange("Q1:Q5")!, ...expandRange("N2:O3")!].map((ref) => {
      const value = data[ref];
      if (value === undefined) throw new Error(`driftGuardCells: generated Data has no ${ref}`);
      return [ref, value];
    }),
  );
}
