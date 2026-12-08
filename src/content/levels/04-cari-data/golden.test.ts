import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { matchesTemplate } from "@/adapters/workbook/templates";
import { grade } from "@/core/grading";
import type { Tip } from "@/core/content/level-module";
import { cariData } from ".";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import * as l04p1 from "./__fixtures__/l04-p1";
import * as l04p2 from "./__fixtures__/l04-p2";
import * as l04p3 from "./__fixtures__/l04-p3";
import * as l04p4 from "./__fixtures__/l04-p4";
import * as l04p5 from "./__fixtures__/l04-p5";
import * as l04t from "./__fixtures__/l04-t";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of Level 4 (spine › fixtures): every code-built variant is
// written into template v1 as Excel saves it, read back with readWorkbook and
// graded; score, correct count and every reason are pinned in EXPECTED. The
// Excel 2021 files of L04-P2 and L04-T skip until the user commits them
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
  { id: "L04-P1", ...l04p1 },
  { id: "L04-P2", ...l04p2 },
  { id: "L04-P3", ...l04p3 },
  { id: "L04-P4", ...l04p4 },
  { id: "L04-P5", ...l04p5 },
  { id: "L04-T", ...l04t },
] as Golden<string>[];

const summary = (result: ReturnType<typeof grade>) => ({
  score: result.score,
  correctCount: result.correctCount,
  questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
});

describe.each(ITEMS)("$id golden fixtures (code-built)", (item) => {
  it("the snapshot is seed 7, mesin-press-sentosa, 100 points with the hint quota of Level 4 (0)", () => {
    const snapshot = item.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: cariData.contentVersion, hintQuota: 0, scenarioId: "mesin-press-sentosa", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(item.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(item.FIXTURE.snapshot(), await readWorkbook(await item.buildFixture(variant)), 0);
    expect(summary(result)).toEqual(item.EXPECTED[variant]);
    expect(result).toEqual(item.FIXTURE.resultOf(item.EXPECTED[variant], item.TIPS_IN_ORDER));
  });
});

describe("L04 code-built fixtures read as Excel saves them", () => {
  it("L04-P2 correct: the seed-7 keys over the orders table J2:M7, XLOOKUP with its _xlfn. prefix dropped", async () => {
    const snapshot = l04p2.FIXTURE.snapshot();
    expect(snapshot.questions.map((q) => q.range)).toEqual(["J2:J7", "K2:K7", "L2:L7", "M2:M7"]);
    expect(l04p2.FIXTURE.cells().Data).toMatchObject({ A2: "PS-576", A9: "PS-321", H2: "PS-428", I4: 37 });
    const data = (await readWorkbook(await l04p2.buildFixture("correct"))).sheets.Data;
    expect(data.J2).toMatchObject({ formula: "XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9)", value: "Kontaktor 25A" });
    expect(data.M4).toMatchObject({ formula: "I4*XLOOKUP(H4,$A$2:$A$9,$E$2:$E$9)", value: 60883500 });
  });

  it("L04-T correct: the not-found text in R2, INDEX with MATCH looking left in O", async () => {
    const data = (await readWorkbook(await l04t.buildFixture("correct"))).sheets.Data;
    expect(data.R2).toMatchObject({ formula: 'XLOOKUP(Q2,$A$2:$A$9,$B$2:$B$9,"Tidak ada")', value: "Tidak ada" });
    expect(data.O2).toMatchObject({ formula: "INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))", value: "PS-276" });
    expect(data.M2).toMatchObject({ value: 2 });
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

excelSuite("L04-P2", l04p2, (readings) => {
  const correct = readings.get("l04-p2-correct")!.sheets.Data;
  expectFormula(correct.J7, "XLOOKUP(H7,$A$2:$A$9,$B$2:$B$9)");
  expectFormula(correct.K7, "XLOOKUP(H7,$A$2:$A$9,$D$2:$D$9)");
  expectFormula(correct.L7, "XLOOKUP(H7,$A$2:$A$9,$E$2:$E$9)");
  expectFormula(correct.M7, "I7*XLOOKUP(H7,$A$2:$A$9,$E$2:$E$9)");
  expect(readings.get("l04-p2-typed-values")!.sheets.Data.K2.formula).toBeNull();
});

excelSuite("L04-T", l04t, (readings) => {
  const correct = readings.get("l04-t-correct")!.sheets.Data;
  expectFormula(correct.J7, "VLOOKUP(H7,$A$2:$E$9,2,FALSE)");
  expectFormula(correct.M7, "MATCH(H7,$A$2:$A$9,0)");
  expectFormula(correct.O6, "INDEX($A$2:$A$9,MATCH(N6,$B$2:$B$9,0))");
  expectFormula(correct.R6, 'XLOOKUP(Q6,$A$2:$A$9,$B$2:$B$9,"Tidak ada")');
  expect(readings.get("l04-t-typed-values")!.sheets.Data.J2.formula).toBeNull();
  expectFormula(readings.get("l04-t-wrong-function")!.sheets.Data.K2, "VLOOKUP(H2,$A$2:$E$9,5,FALSE)");
});
