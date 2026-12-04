import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import { formulaCell, typedValue, type FixtureCell, type FixtureValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import type { ItemFixture } from "./item-fixture";

/**
 * Test only: what the L08 fixture files share: the Excel 2021 files on disk
 * and the drift guard cells. The Excel-saved files go in `__fixtures__/`
 * (read here); `bahan/` holds the generated workbooks the user opens in
 * Excel 2021 to cut the log into the source file and do the item (never read by tests).
 */

const excelPath = (name: string) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved file of an item is committed: `false` (golden tests skip) when none is; throws when only some are. */
export function filesPresent(id: string, names: readonly string[]): boolean {
  const present = names.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < names.length) {
    const missing = names.filter((name) => !present.includes(name));
    throw new Error(`${id} Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (level-8-fixture-panduan.md)`);
  }
  return true;
}

export async function readExcelFile(name: string): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}

/** The generated Data cells of `ranges`, for the drift guard (throws when one is not generated). */
export function generatedCells(fixture: ItemFixture, ranges: readonly string[]): Record<string, number | string> {
  const data = fixture.cells()[DATA_SHEET];
  return Object.fromEntries(
    ranges.flatMap((range) => expandRange(range)!).map((ref) => {
      const value = data[ref];
      if (value === undefined) throw new Error(`generatedCells: generated Data has no ${ref}`);
      return [ref, value];
    }),
  );
}

/** Every item's Excel-file module exports this: the files, their grades, and the blank workbook each is made from. */
export function excelFiles<N extends string>(id: string, fixture: ItemFixture, names: readonly N[], ranges: readonly string[]) {
  return {
    EXCEL_FIXTURES: names,
    excelFixturesPresent: () => filesPresent(id, names),
    readExcelFixture: (name: N) => readExcelFile(name),
    driftGuardCells: () => generatedCells(fixture, ranges),
    /** The workbook the user opens for each file: the generated exam, nothing done yet (the log still on Data). */
    PREFILLED: Object.fromEntries(names.map((name) => [name, () => fixture.build({ cut: false })])) as Record<N, () => Promise<Uint8Array>>,
  };
}

/** Per answer cell of `key`, a formula (`formulaOf(ref)`) with the key as its cached value. */
export function formulasFor(key: Readonly<Record<string, number | string>>, formulaOf: (ref: string) => string, valueOf: (ref: string, key: number | string) => FixtureValue = (_ref, value) => value): Record<string, FixtureCell> {
  return Object.fromEntries(Object.entries(key).map(([ref, value]) => [ref, formulaCell(formulaOf(ref), valueOf(ref, value))]));
}

/** Per answer cell of `key`, its value typed in (or loaded by a query). */
export function valuesFor(key: Readonly<Record<string, number | string>>): Record<string, FixtureCell> {
  return Object.fromEntries(Object.entries(key).map(([ref, value]) => [ref, typedValue(value)]));
}

/** The row number of an A1 reference. */
export const rowOf = (ref: string) => Number(/\d+$/.exec(ref)![0]);
