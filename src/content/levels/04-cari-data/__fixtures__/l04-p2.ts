import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import { P2_TIPS, practice2 } from "../practice-2";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L04-P2 (XLOOKUP). Seed 7,
 * `mesin-press-sentosa`: 8 parts (Data A1:E9), ordered codes in H2:H7 with
 * Jumlah in I2:I7. Expected: J2 `=XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9)`, K2
 * `=XLOOKUP(H2,$A$2:$A$9,$D$2:$D$9)`, L2 `=XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)`,
 * M2 `=I2*XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)`, each filled to row 7 (Excel
 * saves XLOOKUP as `_xlfn.XLOOKUP`; the reader drops the prefix).
 * The Excel-saved files (README.md › L04-P2) skip until the user commits them.
 */

export const FIXTURE = itemFixture(practice2, fixtureToken("L04-P2 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [P2_TIPS.xlookup, P2_TIPS.sameHeight, P2_TIPS.anyColumn, P2_TIPS.inFormula];

export const VARIANTS = ["blank", "correct", "whole-columns", "typed-values", "typed-code", "vlookup"] as const;
export type Variant = (typeof VARIANTS)[number];

/** As the README asks: one formula per column, filled down (Excel saves a fill as a shared formula). */
export function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9)"),
    ...FIXTURE.filled(2, 1, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$D$2:$D$9)"),
    ...FIXTURE.filled(3, 2, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)"),
    ...FIXTURE.filled(4, 3, "I2*_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)"),
  };
}

/** Paste Values over K2:K7 (the typed-values file). */
export const typedStock = (): Cells => Object.fromEntries(Object.entries(FIXTURE.keyOf(2)).map(([ref, value]) => [ref, typedValue(value)]));

/** The fixture workbook of `variant`. `blank` is the file sent for Excel (no answers). */
export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "whole-columns":
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.filled(1, 0, "_xlfn.XLOOKUP(H2,A:A,B:B)"),
        ...FIXTURE.filled(4, 3, "_xlfn.XLOOKUP($H2,$A:$A,$E:$E)*$I2"),
      });
    case "typed-values":
      return FIXTURE.build({ ...correct(), ...typedStock() });
    case "typed-code":
      // Each row's code typed into its own formula instead of the code cell: the right names, not the requested reference.
      return FIXTURE.build({ ...correct(), ...FIXTURE.perCell(1, (row) => `_xlfn.XLOOKUP("${String(FIXTURE.cells()[DATA_SHEET][`H${row}`])}",$A$2:$A$9,$B$2:$B$9)`) });
    case "vlookup":
      // VLOOKUP gives the same names, but this practice asks for XLOOKUP.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,2,FALSE)") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT];
const TYPED: ExpectedGrade = { score: 75, correctCount: 3, questions: [RIGHT, wrong("Sel K2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2", "M2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "whole-columns": { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "typed-values": TYPED,
  "typed-code": {
    score: 75,
    correctCount: 3,
    questions: [wrong("Rumus di J2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin."), RIGHT, RIGHT, RIGHT],
  },
  vlookup: { score: 75, correctCount: 3, questions: [wrong("Rumus di J2 tidak memakai fungsi XLOOKUP."), RIGHT, RIGHT, RIGHT] },
};

// ---------------------------------------------------------------------------
// Excel 2021 files (README.md › L04-P2): opened, recalculated and saved by
// Excel 2021, committed as they are. Never written by code into the repo.

export const EXCEL_FIXTURES = ["l04-p2-correct", "l04-p2-typed-values"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l04-p2-correct": { score: 100, correctCount: 4, questions: ALL_RIGHT },
  "l04-p2-typed-values": TYPED,
};

/** The prefilled files the user only recalculates in Excel (write-blanks.test.ts), named as the Excel fixtures. */
export const PREFILLED: Readonly<Record<ExcelFixture, () => Promise<Uint8Array>>> = {
  "l04-p2-correct": () => FIXTURE.build(correct()),
  "l04-p2-typed-values": () => FIXTURE.build({ ...correct(), ...typedStock() }),
};

const excelPath = (name: ExcelFixture) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved L04-P2 file is committed: `false` (golden tests skip) when none is; throws (the suite fails) when only some are. */
export function excelFixturesPresent(): boolean {
  const present = EXCEL_FIXTURES.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < EXCEL_FIXTURES.length) {
    const missing = EXCEL_FIXTURES.filter((name) => !present.includes(name));
    throw new Error(`L04-P2 Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (README.md › L04-P2)`);
  }
  return true;
}

export async function readExcelFixture(name: ExcelFixture): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}

/** The Data cells the drift guard compares: the master A1:E9 and the orders H1:I7, as generated now. */
export function driftGuardCells(): Record<string, number | string> {
  const data = FIXTURE.cells()[DATA_SHEET];
  return Object.fromEntries(
    [...expandRange("A1:E9")!, ...expandRange("H1:I7")!].map((ref) => {
      const value = data[ref];
      if (value === undefined) throw new Error(`driftGuardCells: generated Data has no ${ref}`);
      return [ref, value];
    }),
  );
}
