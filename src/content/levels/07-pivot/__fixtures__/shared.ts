import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import type { ItemFixture } from "./item-fixture";

/**
 * Test only: what the L07 fixture files share: the Excel 2021 files on disk
 * and the drift guard cells. The Excel-saved files go in `__fixtures__/`
 * (read here); `bahan/` holds the generated workbooks the user opens in
 * Excel 2021 to make the PivotTable (never read by tests).
 */

const excelPath = (name: string) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved file of an item is committed: `false` (golden tests skip) when none is; throws when only some are. */
export function filesPresent(id: string, names: readonly string[]): boolean {
  const present = names.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < names.length) {
    const missing = names.filter((name) => !present.includes(name));
    throw new Error(`${id} Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (level-7-fixture-panduan.md)`);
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
    /** The workbook the user opens for each file: the generated exam, nothing done yet. */
    PREFILLED: Object.fromEntries(names.map((name) => [name, () => fixture.build()])) as Record<N, () => Promise<Uint8Array>>,
  };
}
