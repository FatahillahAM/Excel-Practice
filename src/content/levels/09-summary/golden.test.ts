import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { summary } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l09p1 from "./__fixtures__/l09-p1";
import * as l09p2 from "./__fixtures__/l09-p2";
import * as l09p3 from "./__fixtures__/l09-p3";
import * as l09p4 from "./__fixtures__/l09-p4";
import * as l09p5 from "./__fixtures__/l09-p5";
import * as l09t from "./__fixtures__/l09-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 9 (spine › fixtures): every code-built variant
// writes what the learner did as Excel 2021 saves it (formulas with cached
// values, a chart through a drawing and conditional formatting modeled on
// the spike file `chart-cf.xlsm`), reads it back with readWorkbook and
// grades it; score, correct count and every reason are pinned in EXPECTED.
// The Excel 2021 files skip until the user commits them
// (_bmad-output/.../level-9-fixture-panduan.md), then must pass; only some of
// an item's files committed fails the suite.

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
  { id: "L09-P1", ...l09p1 },
  { id: "L09-P2", ...l09p2 },
  { id: "L09-P3", ...l09p3 },
  { id: "L09-P4", ...l09p4 },
  { id: "L09-P5", ...l09p5 },
  { id: "L09-T", ...l09t },
] as (Golden<string> & ExcelModule<string>)[];

const summaryOf = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points with the hint quota of Level 9 (1)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: summary.contentVersion, hintQuota: 1, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summaryOf(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L09 code-built fixtures read as Excel 2021 saves them", () => {
  it("L09-P4: the Line Chart on Data, its series over the totals per date with the dates as labels", async () => {
    const reading = await readWorkbook(await l09p4.buildFixture("correct"));
    const last = Object.keys(l09p4.FIXTURE.snapshot().questions[0].key).length + 1;
    expect(reading.charts).toEqual([{ sheet: "Data", pivot: false, plots: [{ type: "line", grouping: "standard", series: [{ values: `Data!$I$2:$I$${last}`, categories: `Data!$H$2:$H$${last}` }] }] }]);
  });

  it("L09-P5: both rules on Data, the Data Bars' x14 copy left out", async () => {
    const reading = await readWorkbook(await l09p5.buildFixture("correct"));
    const end = l09p5.FIXTURE.records().length + 1;
    expect(reading.conditionalFormats!.Data.map((rule) => [rule.ranges, rule.type, rule.operator])).toEqual([
      [[`C2:C${end}`], "cellIs", "lessThan"],
      [[`E2:E${end}`], "dataBar", null],
    ]);
    expect(reading.conditionalFormats!.Instructions).toEqual([]);
  });
});

/** The Excel 2021 suite of one item: graded, and the drift guard. */
function excelSuite(id: string, module: ExcelModule<string>, savedAsAsked: (readings: Map<string, WorkbookReading>) => void) {
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see level-9-fixture-panduan.md › ${id}`;
  const present = module.excelFixturesPresent();
  if (!present) console.warn(`skipped: ${reason}`);

  describe.skipIf(!present)(`${id} golden fixtures (saved by Excel 2021)${present ? "" : ` — skipped: ${reason}`}`, () => {
    const readings = new Map<string, WorkbookReading>();
    beforeAll(async () => {
      for (const name of module.EXCEL_FIXTURES) readings.set(name, await readWorkbook(await module.readExcelFixture(name)));
    });

    it.each(module.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
      const result = grade(module.FIXTURE.snapshot(), readings.get(name)!, 0);
      expect(summaryOf(result)).toEqual(module.EXPECTED_EXCEL[name]);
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

const noObjects = (name: string) => (readings: Map<string, WorkbookReading>) => {
  expect(readings.get(name)!.charts).toEqual([]);
};

excelSuite("L09-P1", l09p1 as ExcelModule<string>, noObjects("l09-p1-correct"));
excelSuite("L09-P2", l09p2 as ExcelModule<string>, noObjects("l09-p2-correct"));
excelSuite("L09-P3", l09p3 as ExcelModule<string>, noObjects("l09-p3-correct"));
excelSuite("L09-P4", l09p4 as ExcelModule<string>, (readings) => {
  expect(readings.get("l09-p4-correct")!.charts!.flatMap((chart) => chart.plots.map((plot) => plot.type))).toEqual(["line"]);
  expect(readings.get("l09-p4-column")!.charts!.flatMap((chart) => chart.plots.map((plot) => plot.type))).toEqual(["column"]);
});
excelSuite("L09-P5", l09p5 as ExcelModule<string>, (readings) => {
  expect(readings.get("l09-p5-correct")!.conditionalFormats!.Data.map((rule) => rule.type).sort()).toEqual(["cellIs", "dataBar"]);
});
excelSuite("L09-T", l09t as ExcelModule<string>, (readings) => {
  expect(readings.get("l09-t-correct")!.charts!.length).toBe(1);
  expect(readings.get("l09-t-correct")!.conditionalFormats!.Data.map((rule) => rule.operator)).toEqual(["lessThan"]);
});
