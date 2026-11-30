import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWorkbook } from "@/adapters/workbook/read";
import { buildFixture as buildP2 } from "./l03-p2";
import { buildFixture as buildT } from "./l03-t";

/**
 * The files the user opens in Excel 2021 for the hitl fixtures (README.md ›
 * L03-P2 and L03-T): `buildFixture("blank")` of each item, as Start would
 * generate it. Not written in a normal run; to write them:
 *
 *   WRITE_L03_BLANKS=/path/to/dir npx vitest run src/content/levels/03-hitung-bersyarat/__fixtures__/write-blanks.test.ts
 *
 * writes `l03-p2-blank.xlsm` and `l03-t-blank.xlsm` into that directory (never into the repo).
 */

export const BLANKS = { "l03-p2-blank.xlsm": () => buildP2("blank"), "l03-t-blank.xlsm": () => buildT("blank") } as const;

/** Writes every blank into `dir`; returns the written paths. */
export async function writeBlankFixtures(dir: string): Promise<string[]> {
  await mkdir(dir, { recursive: true });
  const written: string[] = [];
  for (const [name, build] of Object.entries(BLANKS)) {
    const file = path.join(dir, name);
    await writeFile(file, await build());
    written.push(file);
  }
  return written;
}

const target = process.env.WRITE_L03_BLANKS;

describe("L03 blank fixtures for Excel", () => {
  it.each(Object.keys(BLANKS))("%s is a readable workbook without answers", async (name) => {
    const reading = await readWorkbook(await BLANKS[name as keyof typeof BLANKS]());
    expect(reading.sheets.Data.A1).toMatchObject({ value: "Kode Batch" });
    expect(reading.sheets.Data.I2).toMatchObject({ value: "Lini 1" });
    expect(reading.sheets.Data.O2).toMatchObject({ value: name === "l03-p2-blank.xlsm" ? "Siang" : "Malam" });
    expect(reading.sheets.Data.J2).toBeUndefined();
  });

  it.runIf(target !== undefined && target !== "")("writes them into WRITE_L03_BLANKS", async () => {
    const files = await writeBlankFixtures(path.resolve(target!));
    console.log(`wrote ${files.join(", ")}`);
    expect(files).toHaveLength(2);
  });
});
