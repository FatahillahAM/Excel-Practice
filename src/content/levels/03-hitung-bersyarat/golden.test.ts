import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { hitungBersyarat } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l03p1 from "./__fixtures__/l03-p1";
import * as l03p2 from "./__fixtures__/l03-p2";
import * as l03p3 from "./__fixtures__/l03-p3";
import * as l03p4 from "./__fixtures__/l03-p4";
import * as l03p5 from "./__fixtures__/l03-p5";
import * as l03t from "./__fixtures__/l03-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 3 (spine › fixtures): every code-built variant is
// written into template v1 as Excel saves it, read back with readWorkbook and
// graded; score, correct count and every reason are pinned in EXPECTED. The
// Excel 2021 files of L03-P2 and L03-T skip until the user commits them
// (README.md), then must pass; only some of them committed fails the suite.

interface Golden<V extends string> {
  id: string;
  FIXTURE: ItemFixture;
  TIPS_IN_ORDER: readonly Tip[];
  VARIANTS: readonly V[];
  EXPECTED: Readonly<Record<V, ExpectedGrade>>;
  buildFixture(variant: V): Promise<Uint8Array>;
}

const ITEMS = [
  { id: "L03-P1", ...l03p1 },
  { id: "L03-P2", ...l03p2 },
  { id: "L03-P3", ...l03p3 },
  { id: "L03-P4", ...l03p4 },
  { id: "L03-P5", ...l03p5 },
  { id: "L03-T", ...l03t },
] as Golden<string>[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, plastik-sinar-jaya, 100 points with the hint quota of Level 3", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: hitungBersyarat.contentVersion, hintQuota: 1, scenarioId: "plastik-sinar-jaya", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L03 code-built fixtures read as Excel saves them", () => {
  it("L03-P2 correct: the seed-7 keys over the lines table J2:M4", async () => {
    const snapshot = l03p2.FIXTURE.snapshot();
    expect(snapshot.questions.map((q) => q.range)).toEqual(["J2:J4", "K2:K4", "L2:L4", "M2:M4"]);
    expect(l03p2.FIXTURE.cells().Data).toMatchObject({ A20: "PSJ-19", I2: "Lini 1", I4: "Lini 3", O2: "Siang", O3: "Wadah 2 L" });
    const data = (await readWorkbook(await l03p2.buildFixture("correct"))).sheets.Data;
    expect(data.J2).toMatchObject({ formula: "SUMIFS($E$2:$E$20,$B$2:$B$20,I2)", value: 3595 });
    expect(data.J4).toMatchObject({ formula: "SUMIFS($E$2:$E$20,$B$2:$B$20,I4)", value: 12659 });
    expect(data.M3).toMatchObject({ value: 61 });
  });

  it("L03-P2 intersection: the space operator is read as one space between the two references (5.4)", async () => {
    const data = (await readWorkbook(await l03p2.buildFixture("intersection"))).sheets.Data;
    expect(data.L2.formula).toBe("SUMIFS($E$2:$E$20 $E:$E,$B$2:$B$20,I2,$C$2:$C$20,$O$2 $O:$O)");
    expect(data.L3.formula).toBe("SUMIFS($E$2:$E$20 $E:$E,$B$2:$B$20,I3,$C$2:$C$20,$O$2 $O:$O)");
  });

  it("L03-T correct: MAXIFS with its _xlfn. prefix dropped, the products table in R2:S5", async () => {
    const data = (await readWorkbook(await l03t.buildFixture("correct"))).sheets.Data;
    expect(data.M2.formula).toBe("MAXIFS($E$2:$E$13,$B$2:$B$13,I2)");
    expect(data.R3).toMatchObject({ formula: "AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q3)", value: 1151.25 });
    expect(data.S5).toMatchObject({ value: 68 });
  });
});

/**
 * A cell holds `expected` as a formula, compared case-insensitively (string
 * literals included): text answers compare as Excel's `=` does (user, 2026-11-30),
 * so "Cek Mesin" typed for "Cek mesin" is the README's formula.
 */
function expectFormula(cell: { formula: string | null } | undefined, expected: string) {
  expect(cell?.formula?.toUpperCase() ?? null).toBe(expected.toUpperCase());
}

/** The Excel 2021 suite of one item: graded, saved as the README asks, and the drift guard. */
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
  const reason = `${id} Excel 2021 fixtures (${module.EXCEL_FIXTURES.map((name) => `${name}.xlsm`).join(", ")}) are not committed yet: see __fixtures__/README.md › ${id}`;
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

    it("Excel saved the answers as the README asks", () => savedAsAsked(readings));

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

excelSuite("L03-P2", l03p2, (readings) => {
  const correct = readings.get("l03-p2-correct")!.sheets.Data;
  expectFormula(correct.J4, "SUMIFS($E$2:$E$20,$B$2:$B$20,I4)");
  expectFormula(correct.K4, "SUMIFS($F$2:$F$20,$B$2:$B$20,I4)");
  expectFormula(correct.L4, "SUMIFS($E$2:$E$20,$B$2:$B$20,I4,$C$2:$C$20,$O$2)");
  expectFormula(correct.M4, "SUMIFS($G$2:$G$20,$B$2:$B$20,I4,$D$2:$D$20,$O$3)");
  expect(readings.get("l03-p2-typed-values")!.sheets.Data.K2.formula).toBeNull();
});

excelSuite("L03-T", l03t, (readings) => {
  const correct = readings.get("l03-t-correct")!.sheets.Data;
  expectFormula(correct.K4, 'COUNTIFS($B$2:$B$13,I4,$G$2:$G$13,">"&$O$3)');
  expectFormula(correct.M4, "MAXIFS($E$2:$E$13,$B$2:$B$13,I4)");
  expectFormula(correct.R5, "AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q5)");
  expect(readings.get("l03-t-typed-values")!.sheets.Data.J2.formula).toBeNull();
  expectFormula(readings.get("l03-t-wrong-function")!.sheets.Data.L2, "SUMPRODUCT(($B$2:$B$13=I2)*($C$2:$C$13=$O$2)*$E$2:$E$13)");
});
