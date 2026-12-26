import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import { finalExam } from ".";
import * as ua from "./__fixtures__/ua";
import { DOWNTIME_SHEET, MASTER_SHEET, PRODUKSI_SHEET, SOURCE_SHEETS } from "./parts";

// The Ujian Akhir is generated from template v2 (7.3: the timer); the Excel-saved file is made from it too.
const FIXTURE_TEMPLATE_VERSION = 2;

// Golden fixtures of the Ujian Akhir (spine › fixtures): every code-built
// variant writes what the learner did as Excel 2021 saves it (the data sheets
// moved out, external links with cached values, a PivotTable over a
// connection, a Column chart and conditional formatting), reads it back with
// readWorkbook and grades it; score, correct count and every reason are
// pinned in EXPECTED. The Excel 2021 file skips until the user commits it
// (_bmad-output/initiative-excel-practice/epic-ujian-akhir/ujian-akhir-fixture-panduan.md), then must pass.

const summaryOf = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe("UA golden fixtures (code-built)", () => {
  it("the snapshot is seed 7, minuman-segar-abadi, 100 points, hint quota 0, 60 minutes", () => {
    const snapshot = ua.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: finalExam.contentVersion, hintQuota: 0, timeLimitS: 3600, scenarioId: "minuman-segar-abadi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(ua.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(ua.FIXTURE.snapshot(), await readWorkbook(await ua.buildFixture(variant)), 0);
    expect(summaryOf(result)).toEqual(ua.EXPECTED[variant]);
    expect(result).toEqual(ua.FIXTURE.resultOf(ua.EXPECTED[variant], ua.TIPS_IN_ORDER));
  });
});

describe("UA code-built fixtures read as Excel 2021 saves them", () => {
  it("the downloaded exam has Instructions, Data and the three data sheets with their cells", async () => {
    const reading = await readWorkbook(await ua.buildFixture("blank"));
    expect(Object.keys(reading.sheets)).toEqual(["Instructions", "Data", ...SOURCE_SHEETS]);
    const exam = ua.FIXTURE.exam();
    for (const sheet of SOURCE_SHEETS) {
      for (const [ref, value] of Object.entries(exam.cells[sheet])) {
        expect(reading.sheets[sheet][ref], `${sheet}!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
      }
    }
    expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
  });

  it("correct: the sheets moved out, three links, the PivotTable over a connection, one Column chart, one Greater Than rule", async () => {
    const reading = await readWorkbook(await ua.buildFixture("correct"));
    expect(Object.keys(reading.sheets)).toEqual(["Instructions", "Data"]);
    expect(reading.externalLinks!.map((link) => link.file)).toEqual(["master-mesin.xlsx", "produksi.xlsx", "downtime.xlsx"]);
    expect(reading.charts!.flatMap((chart) => chart.plots.map((plot) => plot.type))).toEqual(["column"]);
    expect(reading.conditionalFormats!.Data.map((rule) => [rule.type, rule.operator])).toEqual([["cellIs", "greaterThan"]]);
    expect(reading.pivots!.tables).toHaveLength(1);
    expect([MASTER_SHEET, PRODUKSI_SHEET, DOWNTIME_SHEET].some((sheet) => sheet in reading.sheets)).toBe(false);
  });
});

/** The Excel 2021 suite: graded, and the drift guard. */
const reason = `UA Excel 2021 fixture (${ua.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) is not committed yet: see ujian-akhir-fixture-panduan.md`;
const present = ua.excelFixturesPresent();
if (!present) console.warn(`skipped: ${reason}`);

describe.skipIf(!present)(`UA golden fixtures (saved by Excel 2021)${present ? "" : ` — skipped: ${reason}`}`, () => {
  const readings = new Map<string, WorkbookReading>();
  beforeAll(async () => {
    for (const name of ua.EXCEL_FIXTURES) readings.set(name, await readWorkbook(await ua.readExcelFixture(name)));
  });

  it.each(ua.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
    const result = grade(ua.FIXTURE.snapshot(), readings.get(name)!, 0);
    expect(summaryOf(result)).toEqual(ua.EXPECTED_EXCEL[name]);
    expect(result).toEqual(ua.FIXTURE.resultOf(ua.EXPECTED_EXCEL[name], ua.TIPS_IN_ORDER));
  });

  it("Excel saved the work as the guide asks: the data sheets moved out, three links, one Column chart, one Greater Than rule, a PivotTable", () => {
    const reading = readings.get("ua-correct")!;
    expect(SOURCE_SHEETS.some((sheet) => sheet in reading.sheets)).toBe(false);
    expect(reading.externalLinks!.length).toBe(3);
    expect(reading.charts!.flatMap((chart) => chart.plots.map((plot) => plot.type))).toEqual(["column"]);
    expect(reading.conditionalFormats!.Data.map((rule) => rule.operator)).toEqual(["greaterThan"]);
    expect(reading.pivots!.tables.length).toBe(1);
  });

  // Drift guard: fix the content or the fixture snapshot, never the file.
  it.each(ua.EXCEL_FIXTURES)("%s still holds the generated Data cells and template v2's fingerprint", (name) => {
    const reading = readings.get(name)!;
    for (const [ref, value] of Object.entries(ua.driftGuardCells())) {
      expect(reading.sheets.Data[ref], `${name} Data!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
    }
    expect(reading.properties.WHE_AttemptToken).toBe(ua.FIXTURE_TOKEN);
    expect(reading.properties.WHE_TemplateVersion).toBe(String(FIXTURE_TEMPLATE_VERSION));
    expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
  });
});
