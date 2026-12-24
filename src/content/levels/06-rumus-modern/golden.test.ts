import { beforeAll, describe, expect, it } from "vitest";
import JSZip from "jszip";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { rumusModern } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l06p1 from "./__fixtures__/l06-p1";
import * as l06p2 from "./__fixtures__/l06-p2";
import * as l06p3 from "./__fixtures__/l06-p3";
import * as l06p4 from "./__fixtures__/l06-p4";
import * as l06p5 from "./__fixtures__/l06-p5";
import * as l06t from "./__fixtures__/l06-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 6 (spine › fixtures): every code-built variant is
// written into template v1 as Excel 2021 saves dynamic arrays (anchor formula
// with `cm="1"`, spilled values in the other cells), read back with
// readWorkbook and graded; score, correct count and every reason are pinned
// in EXPECTED. The Excel 2021 files of L06-P5 and L06-T skip until the user
// commits them (_bmad-output/.../level-6-fixture-panduan.md), then must pass;
// only some of them committed fails the suite.

interface Golden<V extends string> {
  id: string;
  FIXTURE: ItemFixture;
  TIPS_IN_ORDER: readonly Tip[];
  VARIANTS: readonly V[];
  EXPECTED: Readonly<Record<V, ExpectedGrade>>;
  buildFixture(variant: V): Promise<Uint8Array>;
}

const ITEMS = [
  { id: "L06-P1", ...l06p1 },
  { id: "L06-P2", ...l06p2 },
  { id: "L06-P3", ...l06p3 },
  { id: "L06-P4", ...l06p4 },
  { id: "L06-P5", ...l06p5 },
  { id: "L06-T", ...l06t },
] as Golden<string>[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points with the hint quota of Level 6 (2)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: rumusModern.contentVersion, hintQuota: 2, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L06 code-built fixtures read as Excel 2021 saves dynamic arrays", () => {
  it("L06-P1: the UNIQUE spill reads as one formula over H2:H5, the other cells its values", async () => {
    const data = (await readWorkbook(await l06p1.buildFixture("correct"))).sheets.Data;
    expect(data.H2).toMatchObject({ formula: "UNIQUE(B2:B15)", value: "Labeler 2", arrayRef: "H2:H5" });
    expect(data.H5).toMatchObject({ formula: null, value: "Labeler 1" });
    expect(data.O2).toMatchObject({ formula: "COUNTA(UNIQUE(C2:C15))", value: 4 });
  });

  it("every array formula is marked dynamic (cm=\"1\") and the workbook has Excel's XLDAPR metadata", async () => {
    const zip = await JSZip.loadAsync(await l06t.buildFixture("correct"));
    const sheets = await Promise.all(Object.keys(zip.files).filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).map((name) => zip.file(name)!.async("string")));
    const anchors = sheets.flatMap((xml) => Array.from(xml.matchAll(/<c r="([A-Z]+\d+)"[^>]*cm="1"[^>]*><f t="array"/g), (m) => m[1]));
    expect(anchors.sort()).toEqual(["H2", "J2", "L2", "N2", "P2", "R2"]);
    expect(await zip.file("xl/metadata.xml")!.async("string")).toContain('fDynamic="1"');
    expect(await zip.file("[Content_Types].xml")!.async("string")).toContain("/xl/metadata.xml");
    expect(await zip.file("xl/_rels/workbook.xml.rels")!.async("string")).toContain('Target="metadata.xml"');
  });

  it("L06-P4: LET names are written with Excel's _xlpm. prefix and read back without it", async () => {
    const bytes = await l06p4.buildFixture("correct");
    const zip = await JSZip.loadAsync(bytes);
    const sheets = await Promise.all(Object.keys(zip.files).filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).map((name) => zip.file(name)!.async("string")));
    expect(sheets.join("")).toContain("_xlfn.LET(_xlpm.cacat,");
    const data = (await readWorkbook(bytes)).sheets.Data;
    expect(data.H2.formula).toBe("LET(CACAT,SUMIFS(F2:F15,B2:B15,N2),JUMLAH,SUMIFS(E2:E15,B2:B15,N2),CACAT/JUMLAH)");
    expect(data.K2).toMatchObject({ arrayRef: "K2:K3" });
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
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see level-6-fixture-panduan.md › ${id}`;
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

excelSuite("L06-P5", l06p5, (readings) => {
  const correct = readings.get("l06-p5-correct")!.sheets.Data;
  expect(correct.H2).toMatchObject({ arrayRef: "H2:H4" });
  expect(correct.J2).toMatchObject({ arrayRef: "J2:J12" });
  expect(readings.get("l06-p5-tanpa-sort")!.sheets.Data.H2.formula?.toUpperCase()).not.toContain("SORT(");
});

excelSuite("L06-T", l06t, (readings) => {
  const correct = readings.get("l06-t-correct")!.sheets.Data;
  expect(correct.N2).toMatchObject({ arrayRef: "N2:N15" });
  expect(correct.P2.formula).toMatch(/^LET\(/);
  expect(readings.get("l06-t-typed-values")!.sheets.Data.N2.formula).toBeNull();
  expect(readings.get("l06-t-terhalang")!.sheets.Data.H2).toMatchObject({ type: "error" });
});
