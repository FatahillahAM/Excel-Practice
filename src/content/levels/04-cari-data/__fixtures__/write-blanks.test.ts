import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { grade } from "@/core/grading";
import * as l04p2 from "./l04-p2";
import * as l04t from "./l04-t";

/**
 * The files the user opens in Excel 2021 for the hitl fixtures (README.md ›
 * L04-P2 and L04-T). Not written in a normal run; to write them:
 *
 *   WRITE_L04_BLANKS=/path/to/dir npx vitest run src/content/levels/04-cari-data/__fixtures__/write-blanks.test.ts
 *     writes `l04-p2-blank.xlsm` and `l04-t-blank.xlsm` (as Start would generate them);
 *   WRITE_L04_PREFILLED=/path/to/dir npx vitest run src/content/levels/04-cari-data/__fixtures__/write-blanks.test.ts
 *     writes the answered files, named as the Excel fixtures (`l04-p2-correct.xlsm`, …), formulas
 *     filled by code: the user only opens each in Excel 2021, presses Ctrl+Alt+F9 and saves.
 *
 * Never into the repo.
 */

export const BLANKS = { "l04-p2-blank.xlsm": () => l04p2.buildFixture("blank"), "l04-t-blank.xlsm": () => l04t.buildFixture("blank") } as const;

export const PREFILLED: Readonly<Record<string, () => Promise<Uint8Array>>> = Object.fromEntries(
  [...Object.entries(l04p2.PREFILLED), ...Object.entries(l04t.PREFILLED)].map(([name, build]) => [`${name}.xlsm`, build]),
);

async function writeAll(dir: string, files: Readonly<Record<string, () => Promise<Uint8Array>>>): Promise<string[]> {
  await mkdir(dir, { recursive: true });
  const written: string[] = [];
  for (const [name, build] of Object.entries(files)) {
    const file = path.join(dir, name);
    await writeFile(file, await build());
    written.push(file);
  }
  return written;
}

/** Writes every blank into `dir`; returns the written paths. */
export const writeBlankFixtures = (dir: string) => writeAll(dir, BLANKS);
/** Writes every prefilled file into `dir`; returns the written paths. */
export const writePrefilledFixtures = (dir: string) => writeAll(dir, PREFILLED);

const blanksTarget = process.env.WRITE_L04_BLANKS;
const prefilledTarget = process.env.WRITE_L04_PREFILLED;

describe("L04 blank and prefilled fixtures for Excel", () => {
  it.each(Object.keys(BLANKS))("%s is a readable workbook without answers", async (name) => {
    const reading = await readWorkbook(await BLANKS[name as keyof typeof BLANKS]());
    expect(reading.sheets.Data.A1).toMatchObject({ value: "Kode Part" });
    expect(reading.sheets.Data.H2).toMatchObject({ value: "PS-428" });
    expect(reading.sheets.Data.J2).toBeUndefined();
  });

  it("names the prefilled files exactly as the Excel fixtures", () => {
    expect(Object.keys(PREFILLED)).toEqual([...l04p2.EXCEL_FIXTURES, ...l04t.EXCEL_FIXTURES].map((name) => `${name}.xlsm`));
  });

  it.each([
    ...l04p2.EXCEL_FIXTURES.map((name) => [name, l04p2.FIXTURE, l04p2.EXPECTED_EXCEL[name]] as const),
    ...l04t.EXCEL_FIXTURES.map((name) => [name, l04t.FIXTURE, l04t.EXPECTED_EXCEL[name]] as const),
  ])("prefilled %s already grades as its Excel fixture is expected to", async (name, fixture, expected) => {
    const result = grade(fixture.snapshot(), await readWorkbook(await PREFILLED[`${name}.xlsm`]()), 0);
    expect({ score: result.score, correctCount: result.correctCount, questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })) }).toEqual(expected);
  });

  it.runIf(blanksTarget !== undefined && blanksTarget !== "")("writes the blanks into WRITE_L04_BLANKS", async () => {
    const files = await writeBlankFixtures(path.resolve(blanksTarget!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(2);
  });

  it.runIf(prefilledTarget !== undefined && prefilledTarget !== "")("writes the prefilled files into WRITE_L04_PREFILLED", async () => {
    const files = await writePrefilledFixtures(path.resolve(prefilledTarget!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(5);
  });
});
