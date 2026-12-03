import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { typedValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET } from "@/core/content/level-module";
import type { Cells, ItemFixture } from "./item-fixture";

/**
 * Test only: what the L05 fixture files share: typed values (Paste Values,
 * Remove Duplicates, a Power Query load), the Excel 2021 files on disk and the
 * drift guard cells.
 */

/** Question `number`'s key as typed values (a key of `""` leaves the cell empty, as Remove Duplicates does). */
export function typedKey(fixture: ItemFixture, number: number, override: Record<string, number | string> = {}): Cells {
  const key = { ...fixture.keyOf(number), ...override };
  return Object.fromEntries(Object.entries(key).filter(([, value]) => value !== "").map(([ref, value]) => [ref, typedValue(value)]));
}

/** Typed values from `rows` (from row 2) in the columns from `column`. */
export function typedRows(column: string, rows: readonly (readonly (number | string)[])[]): Cells {
  const cells: Cells = {};
  rows.forEach((row, r) => row.forEach((value, c) => (cells[`${String.fromCharCode(column.charCodeAt(0) + c)}${r + 2}`] = typedValue(value))));
  return cells;
}

const excelPath = (name: string) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved file of an item is committed: `false` (golden tests skip) when none is; throws when only some are. */
export function filesPresent(id: string, names: readonly string[]): boolean {
  const present = names.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < names.length) {
    const missing = names.filter((name) => !present.includes(name));
    throw new Error(`${id} Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (level-5-fixture-panduan.md)`);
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
