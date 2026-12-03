import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { grade } from "@/core/grading";
import * as l07p1 from "./l07-p1";
import * as l07p2 from "./l07-p2";
import * as l07p3 from "./l07-p3";
import * as l07p4 from "./l07-p4";
import * as l07p5 from "./l07-p5";
import * as l07t from "./l07-t";

/**
 * The files the user opens in Excel 2021 for the Level 7 Excel fixtures
 * (_bmad-output/initiative-excel-practice/epic-level-5-9/level-7-fixture-panduan.md):
 * each is the item's exam (seed 7) generated from template v1 as Start does,
 * nothing done yet; the user makes the PivotTable (PivotChart, Slicer) and
 * saves. Not written in a normal run; to write them:
 *
 *   WRITE_L07_FILES=src/content/levels/07-pivot/__fixtures__/bahan npx vitest run src/content/levels/07-pivot/__fixtures__/write-blanks.test.ts
 */

const MODULES = [l07p1, l07p2, l07p3, l07p4, l07p5, l07t] as const;

export const FILES: Readonly<Record<string, () => Promise<Uint8Array>>> = Object.fromEntries(
  MODULES.flatMap((module) => Object.entries(module.PREFILLED as Record<string, () => Promise<Uint8Array>>)).map(([name, build]) => [`${name}.xlsm`, build]),
);

export async function writeFiles(dir: string): Promise<string[]> {
  await mkdir(dir, { recursive: true });
  const written: string[] = [];
  for (const [name, build] of Object.entries(FILES)) {
    const file = path.join(dir, name);
    await writeFile(file, await build());
    written.push(file);
  }
  return written;
}

const target = process.env.WRITE_L07_FILES;
const CASES = MODULES.flatMap((module) => (module.EXCEL_FIXTURES as readonly string[]).map((name) => [name, module] as const));

describe("L07 files for Excel", () => {
  it("names the files as the Excel fixtures", () => {
    expect(Object.keys(FILES)).toEqual(CASES.map(([name]) => `${name}.xlsm`));
  });

  it.each(CASES)("%s grades as nothing done yet (no PivotTable)", async (name, module) => {
    const result = grade(module.FIXTURE.snapshot(), await readWorkbook(await FILES[`${name}.xlsm`]()), 0);
    const expected = (module.EXPECTED_PREFILLED as Record<string, unknown>)[name];
    expect({ score: result.score, correctCount: result.correctCount, questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })) }).toEqual(expected);
  });

  it.runIf(target !== undefined && target !== "")("writes the files into WRITE_L07_FILES", async () => {
    const files = await writeFiles(path.resolve(target!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(CASES.length);
  });
});
