import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { grade } from "@/core/grading";
import * as l06p5 from "./l06-p5";
import * as l06t from "./l06-t";

/**
 * The prefilled files the user opens in Excel 2021 for the Level 6 Excel
 * fixtures (_bmad-output/initiative-excel-practice/epic-level-5-9/level-6-fixture-panduan.md).
 * Every answer is already written by code as a dynamic array (`cm="1"`); the
 * user only recalculates (Ctrl+Alt+F9) and saves. Not written in a normal
 * run; to write them:
 *
 *   WRITE_L06_FILES=src/content/levels/06-rumus-modern/__fixtures__/bahan npx vitest run src/content/levels/06-rumus-modern/__fixtures__/write-blanks.test.ts
 */

export const FILES: Readonly<Record<string, () => Promise<Uint8Array>>> = Object.fromEntries(
  [...Object.entries(l06p5.PREFILLED), ...Object.entries(l06t.PREFILLED)].map(([name, build]) => [`${name}.xlsm`, build]),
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

const target = process.env.WRITE_L06_FILES;

describe("L06 files for Excel", () => {
  it("names the prefilled files as the Excel fixtures", () => {
    expect(Object.keys(FILES)).toEqual([...l06p5.EXCEL_FIXTURES, ...l06t.EXCEL_FIXTURES].map((name) => `${name}.xlsm`));
  });

  it.each([...l06p5.EXCEL_FIXTURES.map((name) => [name, l06p5] as const), ...l06t.EXCEL_FIXTURES.map((name) => [name, l06t] as const)])(
    "prefilled %s already grades as the Excel-saved file must",
    async (name, module) => {
      const result = grade(module.FIXTURE.snapshot(), await readWorkbook(await FILES[`${name}.xlsm`]()), 0);
      const expected = (module.EXPECTED_PREFILLED as Record<string, unknown>)[name];
      expect({ score: result.score, correctCount: result.correctCount, questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })) }).toEqual(expected);
    },
  );

  it.runIf(target !== undefined && target !== "")("writes the files into WRITE_L06_FILES", async () => {
    const files = await writeFiles(path.resolve(target!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(5);
  });
});
