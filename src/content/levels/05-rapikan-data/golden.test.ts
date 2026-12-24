import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { rapikanData } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l05p1 from "./__fixtures__/l05-p1";
import * as l05p2 from "./__fixtures__/l05-p2";
import * as l05p3 from "./__fixtures__/l05-p3";
import * as l05p4 from "./__fixtures__/l05-p4";
import * as l05p5 from "./__fixtures__/l05-p5";
import * as l05t from "./__fixtures__/l05-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 5 (spine › fixtures): every code-built variant is
// written into template v1 as Excel saves it (Power Query: values, the result
// Table and the DataMashup), read back with readWorkbook and graded; score,
// correct count and every reason are pinned in EXPECTED. The Excel 2021 files
// of L05-P5 and L05-T skip until the user commits them
// (_bmad-output/.../level-5-fixture-panduan.md), then must pass; only some of
// them committed fails the suite.

interface Golden<V extends string> {
  id: string;
  FIXTURE: ItemFixture;
  TIPS_IN_ORDER: readonly Tip[];
  VARIANTS: readonly V[];
  EXPECTED: Readonly<Record<V, ExpectedGrade>>;
  buildFixture(variant: V): Promise<Uint8Array>;
}

const ITEMS = [
  { id: "L05-P1", ...l05p1 },
  { id: "L05-P2", ...l05p2 },
  { id: "L05-P3", ...l05p3 },
  { id: "L05-P4", ...l05p4 },
  { id: "L05-P5", ...l05p5 },
  { id: "L05-T", ...l05t },
] as Golden<string>[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points with the hint quota of Level 5 (2)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: rapikanData.contentVersion, hintQuota: 2, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L05 code-built fixtures read as Excel saves them", () => {
  it("L05-P1: the raw text keeps its spaces and line breaks; TRIM(CLEAN()) reads back", async () => {
    const data = (await readWorkbook(await l05p1.buildFixture("correct"))).sheets.Data;
    expect(data.A2).toMatchObject({ value: " maya   sari" });
    expect(data.B4.value).toContain("\n");
    expect(data.E4).toMatchObject({ formula: "TRIM(CLEAN(B4))", value: "Teh Melati 350 ml" });
  });

  it("L05-P5: the ranges are G2:H6 and I2:J6 under a Table G1:J6, and the M is read from the DataMashup", async () => {
    expect(l05p5.FIXTURE.snapshot().questions.map((q) => q.range)).toEqual(["G2:H6", "I2:J6"]);
    const reading = await readWorkbook(await l05p5.buildFixture("correct"));
    expect(reading.tables?.Data.map((table) => table.ref)).toEqual(["A1:D8", "G1:J6"]);
    expect(reading.powerQuery).toContain("Table.Distinct");
  });

  it("L05-T: the copy block N2:O9 is keyed 6 batches then empty", () => {
    const key = l05t.FIXTURE.keyOf(6);
    expect(Object.keys(key)).toHaveLength(16);
    expect([key.N7 !== "", key.N8, key.O9]).toEqual([true, "", ""]);
  });
});

/** The Excel 2021 suite of one item: graded, and the drift guard. */
function excelSuite<N extends string>(
  id: string,
  module: {
    EXCEL_FIXTURES: readonly N[];
    EXPECTED_EXCEL: Readonly<Record<N, ExpectedGrade>>;
    FIXTURE: ItemFixture;
    FIXTURE_TOKEN: string;
    TIPS_IN_ORDER: readonly Tip[];
    excelFixturesPresent(): boolean;
    readExcelFixture(name: N): Promise<Uint8Array>;
    driftGuardCells(): Record<string, number | string>;
  },
  savedAsAsked: (readings: Map<N, WorkbookReading>) => void,
) {
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see level-5-fixture-panduan.md › ${id}`;
  const present = module.excelFixturesPresent();
  if (!present) console.warn(`skipped: ${reason}`);

  describe.skipIf(!present)(`${id} golden fixtures (saved by Excel 2021)${present ? "" : ` — skipped: ${reason}`}`, () => {
    const readings = new Map<N, WorkbookReading>();
    beforeAll(async () => {
      for (const name of module.EXCEL_FIXTURES) readings.set(name, await readWorkbook(await module.readExcelFixture(name)));
    });

    it.each(module.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
      const result = grade(module.FIXTURE.snapshot(), readings.get(name)!, 0);
      expect(summary(result)).toEqual(module.EXPECTED_EXCEL[name]);
      expect(result).toEqual(module.FIXTURE.resultOf(module.EXPECTED_EXCEL[name], module.TIPS_IN_ORDER));
    });

    it("Excel saved the answers as the guide asks", () => savedAsAsked(readings));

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

excelSuite("L05-P5", l05p5, (readings) => {
  const correct = readings.get("l05-p5-correct")!;
  for (const step of ["Text.Trim", "Text.Upper", "Text.Proper", "Table.Distinct"]) expect(correct.powerQuery).toContain(step);
  expect(correct.tables?.Data.some((table) => table.ref === "G1:J6")).toBe(true);
  expect(correct.sheets.Data.G2.formula).toBeNull();
  expect(readings.get("l05-p5-tanpa-upper")!.powerQuery).not.toContain("Text.Upper");
});

excelSuite("L05-T", l05t, (readings) => {
  const correct = readings.get("l05-t-correct")!.sheets.Data;
  expect(correct.H9?.formula?.toUpperCase()).toBe("PROPER(TRIM(B9))");
  expect(correct.K9?.formula?.toUpperCase()).toBe("EDATE(J9,F9)");
  expect(correct.N2.formula).toBeNull();
  expect(correct.N8).toBeUndefined();
  expect(readings.get("l05-t-typed-values")!.sheets.Data.H2.formula).toBeNull();
  expect(readings.get("l05-t-belum-dihapus")!.sheets.Data.N9).toBeDefined();
});
