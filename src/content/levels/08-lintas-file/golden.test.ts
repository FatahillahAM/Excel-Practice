import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { lintasFile } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l08p1 from "./__fixtures__/l08-p1";
import * as l08p2 from "./__fixtures__/l08-p2";
import * as l08p3 from "./__fixtures__/l08-p3";
import * as l08p4 from "./__fixtures__/l08-p4";
import * as l08p5 from "./__fixtures__/l08-p5";
import * as l08t from "./__fixtures__/l08-t";
import { P1_FILE } from "./practice-1";
import { P2_FILE } from "./practice-2";
import { P3_FILE } from "./practice-3";
import { P4_FILE } from "./practice-4";
import { P5_FILE } from "./practice-5";
import { T_FILE } from "./test";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 8 (spine › fixtures): every code-built variant
// cuts the log out of Data and writes what the learner did as Excel 2021
// saves it (external links modeled on the spike file `link.xlsm`, a
// PivotTable over a connection, a Power Query DataMashup and its Table),
// reads it back with readWorkbook and grades it; score, correct count and
// every reason are pinned in EXPECTED. The Excel 2021 files skip until the
// user commits them (_bmad-output/.../level-8-fixture-panduan.md), then must
// pass; only some of an item's files committed fails the suite.

interface Golden<V extends string> {
  id: string;
  FIXTURE: ItemFixture;
  TIPS_IN_ORDER: readonly Tip[];
  VARIANTS: readonly V[];
  EXPECTED: Readonly<Record<V, ExpectedGrade>>;
  buildFixture(variant: V): Promise<Uint8Array>;
}

interface ExcelModule<N extends string> {
  EXCEL_FIXTURES: readonly N[];
  EXPECTED_EXCEL: Readonly<Record<N, ExpectedGrade>>;
  FIXTURE: ItemFixture;
  FIXTURE_TOKEN: string;
  TIPS_IN_ORDER: readonly Tip[];
  excelFixturesPresent(): boolean;
  readExcelFixture(name: N): Promise<Uint8Array>;
  driftGuardCells(): Record<string, number | string>;
}

const ITEMS = [
  { id: "L08-P1", ...l08p1 },
  { id: "L08-P2", ...l08p2 },
  { id: "L08-P3", ...l08p3 },
  { id: "L08-P4", ...l08p4 },
  { id: "L08-P5", ...l08p5 },
  { id: "L08-T", ...l08t },
] as (Golden<string> & ExcelModule<string>)[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points with the hint quota of Level 8 (1)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: lintasFile.contentVersion, hintQuota: 1, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L08 code-built fixtures read as Excel 2021 saves them", () => {
  it("L08-P1: the link keeps only the file name; the formulas keep [1] and their cached values; the log is cut out of Data", async () => {
    const reading = await readWorkbook(await l08p1.buildFixture("dipindah"));
    expect(reading.externalLinks).toEqual([{ index: 1, file: P1_FILE, sheets: ["Sumber"] }]);
    expect(reading.sheets.Data.I7.formula).toMatch(/^SUM\(\[1\]SUMBER!\$E\$2:\$E\$\d+\)$/);
    expect(reading.sheets.Data.A2).toBeUndefined();
  });

  it("L08-P4: the PivotTable's source is the connection's file", async () => {
    const reading = await readWorkbook(await l08p4.buildFixture("correct"));
    expect(reading.pivots!.tables[0].source).toEqual({ kind: "external", file: P4_FILE });
  });
});

/**
 * The source file may have any name (story level-8-nama-file-bebas-teks): each
 * item's correct code-built fixture, read back, with the source renamed to
 * `data-batch.xlsx` and its sheet to `Sheet1` (links, formulas, PivotTable
 * cache source, Power Query M), still grades to 100.
 */
function renamedSource(reading: WorkbookReading, file: string): WorkbookReading {
  const NEW_FILE = "data-batch.xlsx";
  const NEW_SHEET = "Sheet1";
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const sheets = Object.fromEntries(
    Object.entries(reading.sheets).map(([name, cells]) => [
      name,
      Object.fromEntries(
        Object.entries(cells).map(([ref, cell]) => [ref, cell.formula === null ? cell : { ...cell, formula: cell.formula.replace(new RegExp(escaped, "gi"), NEW_FILE).replace(/SUMBER!/gi, `${NEW_SHEET}!`) }]),
      ),
    ]),
  );
  return {
    ...reading,
    sheets,
    externalLinks: reading.externalLinks?.map((link) => ({ ...link, file: link.file === null ? null : NEW_FILE, sheets: link.sheets.map(() => NEW_SHEET) })),
    pivots: reading.pivots && {
      ...reading.pivots,
      tables: reading.pivots.tables.map((table) => (table.source?.file ? { ...table, source: { ...table.source, file: NEW_FILE } } : table)),
    },
    powerQuery: reading.powerQuery?.replace(new RegExp(escaped, "gi"), NEW_FILE).replace(/Item="Sumber"/g, `Item="${NEW_SHEET}"`),
  };
}

describe("L08 the source file may have any name", () => {
  it.each([
    ["L08-P1", l08p1, P1_FILE],
    ["L08-P2", l08p2, P2_FILE],
    ["L08-P3", l08p3, P3_FILE],
    ["L08-P4", l08p4, P4_FILE],
    ["L08-P5", l08p5, P5_FILE],
    ["L08-T", l08t, T_FILE],
  ] as const)("%s: the correct work over data-batch.xlsx (sheet Sheet1) scores 100", async (_id, module, file) => {
    const original = await readWorkbook(await (module.buildFixture as (variant: "correct") => Promise<Uint8Array>)("correct"));
    const reading = renamedSource(original, file);
    // The rename reached every source the checks read.
    const text = JSON.stringify([reading.sheets.Data, reading.externalLinks, reading.pivots?.tables.map((table) => table.source), reading.powerQuery]);
    expect(text.toLowerCase()).not.toContain(file);
    expect(text).toContain("data-batch.xlsx");
    expect(grade(module.FIXTURE.snapshot(), reading, 0).score).toBe(100);
  });
});

/** The Excel 2021 suite of one item: graded, and the drift guard. */
function excelSuite(id: string, module: ExcelModule<string>, savedAsAsked: (readings: Map<string, WorkbookReading>) => void) {
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see level-8-fixture-panduan.md › ${id}`;
  const present = module.excelFixturesPresent();
  if (!present) console.warn(`skipped: ${reason}`);

  describe.skipIf(!present)(`${id} golden fixtures (saved by Excel 2021)${present ? "" : ` — skipped: ${reason}`}`, () => {
    const readings = new Map<string, WorkbookReading>();
    beforeAll(async () => {
      for (const name of module.EXCEL_FIXTURES) readings.set(name, await readWorkbook(await module.readExcelFixture(name)));
    });

    it.each(module.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
      const result = grade(module.FIXTURE.snapshot(), readings.get(name)!, 0);
      expect(summary(result)).toEqual(module.EXPECTED_EXCEL[name]);
      expect(result).toEqual(module.FIXTURE.resultOf(module.EXPECTED_EXCEL[name], module.TIPS_IN_ORDER));
    });

    it("Excel saved the work as the guide asks", () => savedAsAsked(readings));

    // Drift guard: fix the content or the fixture snapshot, never the files.
    it.each(module.EXCEL_FIXTURES)("%s still holds the generated Data cells and template v1's fingerprint", (name) => {
      const reading = readings.get(name)!;
      for (const [ref, value] of Object.entries(module.driftGuardCells())) {
        expect(reading.sheets.Data[ref], `${name} Data!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
      }
      expect(reading.properties.WHE_AttemptToken).toBe(module.FIXTURE_TOKEN);
      expect(reading.properties.WHE_TemplateVersion).toBe(String(FIXTURE_TEMPLATE_VERSION));
      expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
    });
  });
}

/** The formulas link exactly the source file. Whether the log was cut or only copied is not checked: Copy instead of Cut is an accepted gap (plan 6.5), and some Excel fixtures kept the log. */
const cutAndLinked = (name: string, file: string) => (readings: Map<string, WorkbookReading>) => {
  const reading = readings.get(name)!;
  expect(reading.externalLinks?.map((link) => link.file?.toLowerCase())).toEqual([file]);
};

excelSuite("L08-P1", l08p1 as ExcelModule<string>, (readings) => {
  cutAndLinked("l08-p1-correct", P1_FILE)(readings);
  cutAndLinked("l08-p1-dipindah", P1_FILE)(readings);
  // The copy kept in the file: no external link at all.
  expect(readings.get("l08-p1-salinan")!.externalLinks).toEqual([]);
});
excelSuite("L08-P2", l08p2 as ExcelModule<string>, cutAndLinked("l08-p2-correct", P2_FILE));
excelSuite("L08-P3", l08p3 as ExcelModule<string>, cutAndLinked("l08-p3-correct", P3_FILE));
excelSuite("L08-P4", l08p4 as ExcelModule<string>, (readings) => {
  expect(readings.get("l08-p4-correct")!.pivots!.tables[0].source).toMatchObject({ kind: "external" });
  expect(readings.get("l08-p4-correct")!.pivots!.tables[0].ref).toMatch(/^H3:/);
  expect(readings.get("l08-p4-range-internal")!.pivots!.tables[0].source).toEqual({ kind: "worksheet", file: null });
});
excelSuite("L08-P5", l08p5 as ExcelModule<string>, (readings) => {
  expect(readings.get("l08-p5-correct")!.powerQuery).toMatch(/File\.Contents\(/);
  expect(readings.get("l08-p5-correct")!.tables!.Data.map((table) => table.ref)).toContain(`H1:M${l08p5.FIXTURE.records().length + 1}`);
  expect(P5_FILE).toBe("sumber-l08-p5.xlsx");
});
excelSuite("L08-T", l08t as ExcelModule<string>, (readings) => {
  cutAndLinked("l08-t-correct", T_FILE)(readings);
  expect(readings.get("l08-t-correct")!.pivots!.tables[0].source).toMatchObject({ kind: "external", file: expect.stringMatching(/^sumber-l08-t\.xlsx$/i) });
});
