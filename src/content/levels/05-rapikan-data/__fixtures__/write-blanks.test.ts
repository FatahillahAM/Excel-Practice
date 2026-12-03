import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { grade } from "@/core/grading";
import * as l05p5 from "./l05-p5";
import * as l05t from "./l05-t";

/**
 * The files the user opens in Excel 2021 for the Level 5 Excel fixtures
 * (_bmad-output/initiative-excel-practice/epic-level-5-9/level-5-fixture-panduan.md).
 * Not written in a normal run; to write them:
 *
 *   WRITE_L05_FILES=/path/to/dir npx vitest run src/content/levels/05-rapikan-data/__fixtures__/write-blanks.test.ts
 *
 * writes `l05-p5-blank.xlsm` (Power Query is done in Excel) and the L05-T
 * files named as the Excel fixtures, questions 1–5 filled by code (the copy
 * and Remove Duplicates of question 6 are done in Excel). Never into the repo.
 */

export const FILES: Readonly<Record<string, () => Promise<Uint8Array>>> = Object.fromEntries(
  [...Object.entries(l05p5.BLANKS), ...Object.entries(l05t.PREFILLED)].map(([name, build]) => [`${name}.xlsm`, build]),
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

const target = process.env.WRITE_L05_FILES;

describe("L05 files for Excel", () => {
  it("names the files: the P5 blank and the T prefilled files named as the Excel fixtures", () => {
    expect(Object.keys(FILES)).toEqual(["l05-p5-blank.xlsm", ...l05t.EXCEL_FIXTURES.map((name) => `${name}.xlsm`)]);
  });

  it("the P5 blank is a readable workbook without answers or a query", async () => {
    const reading = await readWorkbook(await FILES["l05-p5-blank.xlsm"]());
    expect(reading.sheets.Data.A1).toMatchObject({ value: "Kode Produk" });
    expect(reading.sheets.Data.G2).toBeUndefined();
    expect(reading.powerQuery).toBeNull();
  });

  it.each(l05t.EXCEL_FIXTURES)("prefilled %s grades as expected before the Excel steps", async (name) => {
    const result = grade(l05t.FIXTURE.snapshot(), await readWorkbook(await FILES[`${name}.xlsm`]()), 0);
    expect({ score: result.score, correctCount: result.correctCount, questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })) }).toEqual(l05t.EXPECTED_PREFILLED[name]);
  });

  it.runIf(target !== undefined && target !== "")("writes the files into WRITE_L05_FILES", async () => {
    const files = await writeFiles(path.resolve(target!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(4);
  });
});
