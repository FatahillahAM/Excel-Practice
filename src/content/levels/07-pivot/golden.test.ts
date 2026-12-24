import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { pivot } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l07p1 from "./__fixtures__/l07-p1";
import * as l07p2 from "./__fixtures__/l07-p2";
import * as l07p3 from "./__fixtures__/l07-p3";
import * as l07p4 from "./__fixtures__/l07-p4";
import * as l07p5 from "./__fixtures__/l07-p5";
import * as l07t from "./__fixtures__/l07-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 7 (spine › fixtures): every code-built variant
// writes a PivotTable (PivotChart, Slicer) into template v1 as Excel 2021
// saves one (`pivot-parts.ts`, modeled on the spike file `pivot.xlsm`), reads
// it back with readWorkbook and grades it; score, correct count and every
// reason are pinned in EXPECTED. The Excel 2021 files skip until the user
// commits them (_bmad-output/.../level-7-fixture-panduan.md), then must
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
  { id: "L07-P1", ...l07p1 },
  { id: "L07-P2", ...l07p2 },
  { id: "L07-P3", ...l07p3 },
  { id: "L07-P4", ...l07p4 },
  { id: "L07-P5", ...l07p5 },
  { id: "L07-T", ...l07t },
] as (Golden<string> & ExcelModule<string>)[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points with the hint quota of Level 7 (2)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: pivot.contentVersion, hintQuota: 2, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L07 code-built fixtures read as Excel 2021 saves a PivotTable", () => {
  it("L07-P2: Rows, Columns, the selected Filters item and the cross table's cells (Grand Totals left out)", async () => {
    const reading = await readWorkbook(await l07p2.buildFixture("correct"));
    const [table] = reading.pivots!.tables;
    expect(table).toMatchObject({ sheet: "Data", rows: ["Mesin"], columns: ["Shift"], filters: [{ field: "Produk", selected: ["Soda Jeruk 330 ml"] }], values: [{ field: "Jumlah", aggregation: "sum" }] });
    expect(table.ref.startsWith("H3:")).toBe(true);
    expect(table.cells.filter((cell) => cell.value !== null)).toHaveLength(4);
    expect(reading.sheets.Data.H1).toMatchObject({ value: "Produk" });
  });

  it("L07-P5: the Slicer is linked to the PivotTable through the sheet's sheetId", async () => {
    const reading = await readWorkbook(await l07p5.buildFixture("correct"));
    expect(reading.pivots!.slicers).toEqual([{ field: "Shift", pivots: [{ sheet: "Data", name: "PivotTable1" }], selected: ["Pagi"] }]);
  });
});

/** The Excel 2021 suite of one item: graded, and the drift guard. */
function excelSuite(id: string, module: ExcelModule<string>, savedAsAsked: (readings: Map<string, WorkbookReading>) => void) {
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see level-7-fixture-panduan.md › ${id}`;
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

    it("Excel saved the PivotTable as the guide asks", () => savedAsAsked(readings));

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

/** The correct file's PivotTable starts at H3 on Data, as the prompts ask. */
const atH3 = (name: string) => (readings: Map<string, WorkbookReading>) => {
  const tables = readings.get(name)!.pivots!.tables;
  expect(tables).toHaveLength(1);
  expect(tables[0]).toMatchObject({ sheet: "Data" });
  expect(tables[0].ref).toMatch(/^H3:/);
};

excelSuite("L07-P1", l07p1 as ExcelModule<string>, (readings) => {
  atH3("l07-p1-correct")(readings);
  expect(readings.get("l07-p1-jumlah-di-rows")!.pivots!.tables[0].rows).toEqual(["Produk", "Jumlah"]);
});
excelSuite("L07-P2", l07p2 as ExcelModule<string>, atH3("l07-p2-correct"));
excelSuite("L07-P3", l07p3 as ExcelModule<string>, (readings) => {
  atH3("l07-p3-correct")(readings);
  expect(readings.get("l07-p3-cacat-sum")!.pivots!.tables[0].values.map((value) => value.aggregation).sort()).toEqual(["count", "sum"]);
});
excelSuite("L07-P4", l07p4 as ExcelModule<string>, (readings) => {
  atH3("l07-p4-correct")(readings);
  expect(readings.get("l07-p4-correct")!.pivots!.charts).toMatchObject([{ type: "column", grouping: "clustered" }]);
});
excelSuite("L07-P5", l07p5 as ExcelModule<string>, (readings) => {
  atH3("l07-p5-correct")(readings);
  expect(readings.get("l07-p5-correct")!.pivots!.slicers).toMatchObject([{ field: "Shift", selected: ["Pagi"] }]);
});
excelSuite("L07-T", l07t as ExcelModule<string>, atH3("l07-t-correct"));
