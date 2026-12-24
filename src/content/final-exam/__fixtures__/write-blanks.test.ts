import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { grade } from "@/core/grading";
import { SOURCE_SHEETS } from "../parts";
import * as ua from "./ua";

/**
 * The file the user opens in Excel 2021 for the Ujian Akhir Excel fixture
 * (_bmad-output/initiative-excel-practice/epic-ujian-akhir/ujian-akhir-fixture-panduan.md):
 * the exam (seed 7) generated from template v2 as Start does, with its three
 * data sheets, nothing done yet; the user does the exam and saves. Not
 * written in a normal run; to write it:
 *
 *   WRITE_UA_FILES=src/content/final-exam/__fixtures__/bahan npx vitest run src/content/final-exam/__fixtures__/write-blanks.test.ts
 */

export const FILES: Readonly<Record<string, () => Promise<Uint8Array>>> = Object.fromEntries(
  Object.entries(ua.PREFILLED).map(([name, build]) => [`${name}.xlsm`, build]),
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

const target = process.env.WRITE_UA_FILES;

describe("UA file for Excel", () => {
  it("names the file as the Excel fixture", () => {
    expect(Object.keys(FILES)).toEqual(ua.EXCEL_FIXTURES.map((name) => `${name}.xlsm`));
  });

  it.each(ua.EXCEL_FIXTURES)("%s grades as nothing done yet and carries the three data sheets", async (name) => {
    const reading = await readWorkbook(await FILES[`${name}.xlsm`]());
    const result = grade(ua.FIXTURE.snapshot(), reading, 0);
    expect({ score: result.score, correctCount: result.correctCount, questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })) }).toEqual(ua.EXPECTED_PREFILLED[name]);
    expect(Object.keys(reading.sheets)).toEqual(["Instructions", "Data", ...SOURCE_SHEETS]);
  });

  it.runIf(target !== undefined && target !== "")("writes the file into WRITE_UA_FILES", async () => {
    const files = await writeFiles(path.resolve(target!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(ua.EXCEL_FIXTURES.length);
  });
});
