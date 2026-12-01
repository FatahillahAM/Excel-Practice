import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { typedValue, type FixtureValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import { approximateIndex } from "../parts";
import { TEST_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the golden fixtures of L04-T. Seed 7, `mesin-press-sentosa`:
 * 8 parts (Data A1:E9), ordered codes H2:H7 with Jumlah I2:I7, names N2:N6,
 * checked codes Q2:Q6 (PS-678 and PS-893 are not in the master). Expected:
 * J2 `=VLOOKUP(H2,$A$2:$E$9,2,FALSE)`, K2 `=XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)`,
 * L2 `=I2*XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)`, M2 `=MATCH(H2,$A$2:$A$9,0)`,
 * O2 `=INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))`,
 * R2 `=XLOOKUP(Q2,$A$2:$A$9,$B$2:$B$9,"Tidak ada")`.
 * The Excel-saved files (README.md › L04-T) skip until the user commits them.
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L04-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = Object.values(TEST_TIPS);

export const VARIANTS = ["blank", "correct", "alternatives", "typed-values", "wrong-function", "approximate"] as const;
export type Variant = (typeof VARIANTS)[number];

export function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,2,FALSE)"),
    ...FIXTURE.filled(2, 1, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)"),
    ...FIXTURE.filled(3, 2, "I2*_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)"),
    ...FIXTURE.filled(4, 3, "MATCH(H2,$A$2:$A$9,0)"),
    ...FIXTURE.filled(5, 4, "INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))"),
    ...FIXTURE.filled(6, 5, '_xlfn.XLOOKUP(Q2,$A$2:$A$9,$B$2:$B$9,"Tidak ada")'),
  };
}

/** Paste Values over J2:J7 (the typed-values file). */
export const typedNames = (): Cells => Object.fromEntries(Object.entries(FIXTURE.keyOf(1)).map(([ref, value]) => [ref, typedValue(value)]));
/** VLOOKUP where XLOOKUP is asked (K2:K7): the right prices, the wrong function (the wrong-function file). */
export const vlookupPrices = (): Cells => FIXTURE.filled(2, 1, "VLOOKUP(H2,$A$2:$E$9,5,FALSE)");

/** The positions an approximate MATCH (no `0`) gives on the unsorted codes, `#N/A` where it lands on no row. */
function approximatePositions(): Record<string, FixtureValue> {
  const data = FIXTURE.cells()[DATA_SHEET];
  const codes = Array.from({ length: 8 }, (_, i) => String(data[`A${i + 2}`]));
  return Object.fromEntries(
    Object.keys(FIXTURE.keyOf(4)).map((ref) => {
      const row = approximateIndex(codes, String(data[`H${ref.slice(1)}`]));
      return [ref, row < 0 ? { error: "#N/A" } : row + 1];
    }),
  );
}

/** The fixture workbook of `variant`. `blank` is the file sent for Excel (no answers). */
export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "alternatives":
      // Any lookup where the question allows one: VLOOKUP for the order value, XLOOKUP looking left, 0 for FALSE.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,2,0)"),
        ...FIXTURE.filled(3, 2, "VLOOKUP(H2,$A$2:$E$9,5,FALSE)*I2"),
        ...FIXTURE.filled(5, 4, "_xlfn.XLOOKUP(N2,$B$2:$B$9,$A$2:$A$9)"),
      });
    case "typed-values":
      return FIXTURE.build({ ...correct(), ...typedNames() });
    case "wrong-function":
      return FIXTURE.build({ ...correct(), ...vlookupPrices() });
    case "approximate":
      // MATCH without 0 on the unsorted codes: M2 lands on another position (cached as Excel would compute it).
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(4, 3, "MATCH(H2,$A$2:$A$9)", approximatePositions()) });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT];
const TYPED: ExpectedGrade = { score: 85, correctCount: 5, questions: [wrong("Sel J2 berisi nilai yang diketik, bukan rumus."), RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] };
const WRONG_FUNCTION: ExpectedGrade = { score: 80, correctCount: 5, questions: [RIGHT, wrong("Rumus di K2 tidak memakai fungsi XLOOKUP."), RIGHT, RIGHT, RIGHT, RIGHT] };

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["J2", "K2", "L2", "M2", "O2", "R2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 6, questions: ALL_RIGHT },
  alternatives: { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "typed-values": TYPED,
  "wrong-function": WRONG_FUNCTION,
  approximate: { score: 85, correctCount: 5, questions: [RIGHT, RIGHT, RIGHT, wrong("Hasil di M2 belum sesuai."), RIGHT, RIGHT] },
};

// ---------------------------------------------------------------------------
// Excel 2021 files (README.md › L04-T): opened, recalculated and saved by
// Excel 2021, committed as they are. Never written by code into the repo.

export const EXCEL_FIXTURES = ["l04-t-correct", "l04-t-typed-values", "l04-t-wrong-function"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l04-t-correct": { score: 100, correctCount: 6, questions: ALL_RIGHT },
  "l04-t-typed-values": TYPED,
  "l04-t-wrong-function": WRONG_FUNCTION,
};

/** The prefilled files the user only recalculates in Excel (write-blanks.test.ts), named as the Excel fixtures. */
export const PREFILLED: Readonly<Record<ExcelFixture, () => Promise<Uint8Array>>> = {
  "l04-t-correct": () => FIXTURE.build(correct()),
  "l04-t-typed-values": () => FIXTURE.build({ ...correct(), ...typedNames() }),
  "l04-t-wrong-function": () => FIXTURE.build({ ...correct(), ...vlookupPrices() }),
};

const excelPath = (name: ExcelFixture) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved L04-T file is committed: `false` (golden tests skip) when none is; throws (the suite fails) when only some are. */
export function excelFixturesPresent(): boolean {
  const present = EXCEL_FIXTURES.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < EXCEL_FIXTURES.length) {
    const missing = EXCEL_FIXTURES.filter((name) => !present.includes(name));
    throw new Error(`L04-T Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (README.md › L04-T)`);
  }
  return true;
}

export async function readExcelFixture(name: ExcelFixture): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}

/** The Data cells the drift guard compares: the master A1:E9, the orders H1:I7, the names N1:N6 and the checked codes Q1:Q6, as generated now. */
export function driftGuardCells(): Record<string, number | string> {
  const data = FIXTURE.cells()[DATA_SHEET];
  return Object.fromEntries(
    [...expandRange("A1:E9")!, ...expandRange("H1:I7")!, ...expandRange("N1:N6")!, ...expandRange("Q1:Q6")!].map((ref) => {
      const value = data[ref];
      if (value === undefined) throw new Error(`driftGuardCells: generated Data has no ${ref}`);
      return [ref, value];
    }),
  );
}
