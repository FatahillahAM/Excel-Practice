import { beforeAll, describe, expect, it } from "vitest";
import { readWorkbook, type WorkbookReading } from "@/adapters/workbook/read";
import { expandRange } from "@/core/content/a1";
import type { CheckName } from "@/core/content/checks";
import { REASON_TEMPLATES, grade, runCheck, shiftedReference, type AnswerCell } from "@/core/grading";
import { matchesTemplate } from "@/adapters/workbook/templates";
import {
  EXCEL_FIXTURES,
  EXPECTED,
  EXPECTED_EXCEL,
  FIXTURE_TOKEN,
  VARIANTS,
  buildFixture,
  driftGuardCells,
  expectedResult,
  fillOffset,
  fixtureSnapshot,
  readExcelFixture,
  resultOf,
  type ExcelFixture,
  type Variant,
} from "./__fixtures__/l01-p1";
import { fondasi } from ".";
import * as l01t from "./__fixtures__/l01-t";
import { DATA_HEADERS } from "./practice-1";
import * as l01p2 from "./__fixtures__/l01-p2";
import * as l01p3 from "./__fixtures__/l01-p3";
import * as l01p4 from "./__fixtures__/l01-p4";
import * as l01p5 from "./__fixtures__/l01-p5";
import type { ExpectedGrade, ItemFixture } from "./__fixtures__/item-fixture";
import type { Tip } from "@/core/content/level-module";

// The committed Excel-saved files were made from template v1 and are graded as
// attempts that recorded template_version 1, whatever CURRENT_TEMPLATE_VERSION is.
const FIXTURE_TEMPLATE_VERSION = 1;

// Golden fixtures of L01-P1 (spine › fixtures): every code-built variant is
// written into template v1 as Excel saves it, read back with readWorkbook and
// graded; score, correct count and every reason are pinned in EXPECTED.

const snapshot = fixtureSnapshot();
const readings = new Map<Variant, WorkbookReading>();
const excelReadings = new Map<ExcelFixture, WorkbookReading>();

beforeAll(async () => {
  for (const variant of VARIANTS) readings.set(variant, await readWorkbook(await buildFixture(variant)));
  for (const name of EXCEL_FIXTURES) excelReadings.set(name, await readWorkbook(await readExcelFixture(name)));
});

/** The name of the check that decided each wrong question (the first failing one), as grade() runs them. */
function decidingChecks(reading: WorkbookReading): CheckName[] {
  const names: CheckName[] = [];
  for (const question of snapshot.questions) {
    const sheet = reading.sheets[question.sheet] ?? {};
    const cells: AnswerCell[] = expandRange(question.range)!.map((ref) => ({ ref, reading: sheet[ref] }));
    const failing = question.checks.find((check) => !runCheck(check, question, cells).ok);
    if (failing !== undefined) names.push(failing.name);
  }
  return names;
}

describe("L01-P1 golden fixtures (code-built)", () => {
  it("the snapshot is seed 7, baut-sinar-presisi, with the plan's keys", () => {
    expect(snapshot).toMatchObject({ version: 2, contentVersion: fondasi.contentVersion, hintQuota: 3, scenarioId: "baut-sinar-presisi", seed: 7 });
    expect(snapshot.questions.map((q) => q.range)).toEqual(["H2:H13", "I2:I13", "J2:J13", "O2:R5"]);
    const [q1, q2, q3, q4] = snapshot.questions;
    expect(q1.key.H2).toBeCloseTo(1302148.09, 6);
    expect(q2.key.I2).toBe(149511);
    expect(q3.key.J2).toBeCloseTo(0.092461, 6);
    expect(q4.key.O2).toBeCloseTo(1168.4504, 9);
    expect(q4.key.R5).toBeCloseTo(1318.394, 9);
  });

  it.each(VARIANTS)("%s grades to its expected score and reasons", (variant) => {
    const result = grade(snapshot, readings.get(variant)!, 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(EXPECTED[variant]);
    expect(result).toEqual(expectedResult(variant, snapshot));
    expect(result.questions.map((q) => q.tip?.id)).toEqual(["l01-isi-rumus-sekaligus", "l01-kunci-sel-f4", "l01-format-persen", "l01-referensi-campuran"]);
  });

  it("the correct variant is read as shared formulas filled down and right", () => {
    const data = readings.get("correct")!.sheets.Data;
    expect(data.H13).toMatchObject({ formula: "E13*G13", type: "number" });
    expect(data.J13).toMatchObject({ formula: "E13/SUM($E$2:$E$13)" });
    expect(data.R5).toMatchObject({ formula: "$N5*(1+R$1)" });
  });

  it("each of the five checkers decides at least one variant", () => {
    const decided = new Set(VARIANTS.flatMap((variant) => decidingChecks(readings.get(variant)!)));
    expect([...decided].sort()).toEqual(["formula_present", "not_hard_coded", "uses_functions", "uses_reference", "value_equals_key"]);
  });

  it("no reason names a declared reference, a key value or a declared function beyond its {function} slot", () => {
    const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // A reference as a whole token: not inside a longer cell name (`O1` is not in `O12`).
    const containsRef = (text: string, ref: string) => new RegExp(`(?<![A-Z0-9$])${escape(ref)}(?![0-9])`, "i").test(text);
    const keyForms = (value: number | string): string[] => {
      if (typeof value === "string") return [value];
      const forms = [String(value), value.toLocaleString("id-ID"), value.toLocaleString("en-US")];
      for (const digits of [2, 4, 6]) forms.push(value.toFixed(digits), value.toFixed(digits).replace(".", ","));
      return forms;
    };
    let checked = 0;
    for (const variant of VARIANTS) {
      const result = grade(snapshot, readings.get(variant)!, 0);
      result.questions.forEach(({ reasonText }, i) => {
        if (reasonText === null) return;
        checked += 1;
        const question = snapshot.questions[i];
        const refs = expandRange(question.range)!;
        // Declared references: as declared, without `$`, and shifted to every cell of the range.
        for (const check of question.checks) {
          if (check.name !== "uses_reference") continue;
          const forms = new Set([check.ref, check.ref.replace(/\$/g, "")]);
          for (const ref of refs) {
            const shifted = shiftedReference(check.ref, question.range, ref);
            if (shifted !== null) forms.add(shifted).add(shifted.replace(/\$/g, ""));
          }
          for (const form of forms) expect(containsRef(reasonText, form), `${variant} Q${i + 1}: ${form}`).toBe(false);
        }
        // Key values, as the reader, Excel or an Indonesian display would write them.
        for (const value of Object.values(question.key)) {
          for (const form of keyForms(value)) expect(reasonText, `${variant} Q${i + 1}: key`).not.toContain(form);
        }
        // Declared functions: only the one named in the {function} slot.
        const slot = /tidak memakai fungsi ([A-Z0-9.]+)\.$/.exec(reasonText);
        const rest = slot === null ? reasonText : reasonText.slice(0, slot.index);
        for (const check of question.checks) {
          if (check.name !== "uses_functions") continue;
          for (const name of check.functions) expect(rest, `${variant} Q${i + 1}: ${name}`).not.toMatch(new RegExp(`\\b${name}\\b`, "i"));
        }
      });
    }
    expect(checked).toBeGreaterThan(10);
  });

  it("the reason templates name only the cell and the function", () => {
    for (const template of Object.values(REASON_TEMPLATES)) {
      // "Excel 2021" (unknown_function, 5.3) names the product, not a value.
      // The pivot reasons (6.4) also name a field, an area and what is expected.
      expect(template.replace("{ref}", "").replace("{function}", "").replace("{field}", "").replace("{area}", "").replace("{expected}", "").replace("Excel 2021", "Excel")).not.toMatch(/[{}$]|\d/);
    }
  });

  it("fillOffset counts columns by their full letters", () => {
    expect(fillOffset("O2", "R5")).toEqual({ dRow: 3, dCol: 3 });
    expect(fillOffset("Z2", "AA3")).toEqual({ dRow: 1, dCol: 1 });
    expect(fillOffset("AZ2", "BA2")).toEqual({ dRow: 0, dCol: 1 });
  });

  it("valid-variants writes Q2 with reversed operands and with the sheet prefix", () => {
    const data = readings.get("valid-variants")!.sheets.Data;
    expect(data.I2.formula).toBe("$L$2*E2");
    expect(data.I13.formula).toBe("DATA!E13*DATA!$L$2");
  });

  it("the array variant reads H2:H13 as one array formula", () => {
    const data = readings.get("array")!.sheets.Data;
    expect(data.H2).toMatchObject({ formula: "E2:E13*G2:G13", array: true });
    expect(data.H13).toMatchObject({ formula: null, array: true });
  });
});

// The three files Excel 2021 saved from `buildFixture("blank")` (README.md),
// graded through the same reader and grade() as the code-built variants.
describe("L01-P1 golden fixtures (saved by Excel 2021)", () => {
  it.each(EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
    const result = grade(snapshot, excelReadings.get(name)!, 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(EXPECTED_EXCEL[name]);
    expect(result).toEqual(resultOf(EXPECTED_EXCEL[name], snapshot));
  });

  it("Excel saved the answers as the README asks: fill as shared formulas, typed values without formulas", () => {
    const correct = excelReadings.get("l01-p1-correct")!.sheets.Data;
    expect(correct.H13.formula).toBe("E13*G13");
    expect(correct.I13.formula).toBe("E13*$L$2");
    expect(correct.J13.formula).toBe("E13/SUM($E$2:$E$13)");
    expect(correct.R5.formula).toBe("$N5*(1+R$1)");
    expect(excelReadings.get("l01-p1-typed-values")!.sheets.Data.H2.formula).toBeNull();
    expect(excelReadings.get("l01-p1-wrong-function")!.sheets.Data.J13.formula).toBe("E13/(AVERAGE($E$2:$E$13)*COUNT($E$2:$E$13))");
  });

  // Drift guard: content or the template changing under the committed files
  // would make them grade a different exam. Fix fixtureSnapshot(), never the files.
  it.each(EXCEL_FIXTURES)("%s still holds the generated Data cells and template v1's fingerprint", (name) => {
    const reading = excelReadings.get(name)!;
    const data = reading.sheets.Data;
    for (const [ref, value] of Object.entries(driftGuardCells())) {
      expect(data[ref], `${name} Data!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
    }
    expect(reading.properties.WHE_AttemptToken).toBe(FIXTURE_TOKEN);
    expect(reading.properties.WHE_TemplateVersion).toBe(String(FIXTURE_TEMPLATE_VERSION));
    expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
  });
});

// L01-T (README.md › L01-T): the code-built variants run now; the three
// Excel 2021 files skip until the user commits the files re-saved for the
// 5.2 layout (hitl; the 5.1 files count as not committed), then must pass.
describe("L01-T golden fixtures (code-built)", () => {
  const testSnapshot = l01t.fixtureSnapshot();

  it("the snapshot is seed 7, baut-sinar-presisi, with six questions and the plan's keys", () => {
    expect(testSnapshot).toMatchObject({ version: 2, contentVersion: fondasi.contentVersion, hintQuota: 3, scenarioId: "baut-sinar-presisi", seed: 7 });
    expect(testSnapshot.questions.map((q) => q.range)).toEqual(["I2:I13", "J2:J13", "K2:K13", "L2:L13", "S2:V5", "O4"]);
    const [q1, q2, q3, q4, q5, q6] = testSnapshot.questions;
    expect(q1.key.I2).toBe(688);
    expect(q2.key.J2).toBe(-272);
    expect(q3.key.K2).toBeCloseTo(0.059707, 6);
    expect(q4.key.L2).toBe(11);
    expect(q5.key.S2).toBeCloseTo(1168.4504, 9);
    expect(q5.key.V5).toBeCloseTo(1426.2626, 9);
    expect(q6.key.O4).toBe(1505);
    expect(q6.checks[0]).toMatchObject({ name: "is_table", ref: "A1:G13" });
  });

  it.each(l01t.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(testSnapshot, await readWorkbook(await l01t.buildFixture(variant)), 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(l01t.EXPECTED[variant]);
    expect(result).toEqual(l01t.resultOf(l01t.EXPECTED[variant], testSnapshot));
  });
});

const L01T_SKIP_REASON =
  "L01-T Excel 2021 fixtures re-saved for 5.2 (l01-t-correct/typed-values/wrong-function.xlsm) are not committed yet: see __fixtures__/README.md › L01-T";
const l01tExcelPresent = l01t.excelFixturesPresent();
if (!l01tExcelPresent) console.warn(`skipped: ${L01T_SKIP_REASON}`);

describe.skipIf(!l01tExcelPresent)(`L01-T golden fixtures (saved by Excel 2021)${l01tExcelPresent ? "" : ` — skipped: ${L01T_SKIP_REASON}`}`, () => {
  const testSnapshot = l01t.fixtureSnapshot();
  const testReadings = new Map<l01t.ExcelFixture, WorkbookReading>();

  beforeAll(async () => {
    for (const name of l01t.EXCEL_FIXTURES) testReadings.set(name, await readWorkbook(await l01t.readExcelFixture(name)));
  });

  it.each(l01t.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
    const result = grade(testSnapshot, testReadings.get(name)!, 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(l01t.EXPECTED_EXCEL[name]);
    expect(result).toEqual(l01t.resultOf(l01t.EXPECTED_EXCEL[name], testSnapshot));
  });

  it("Excel saved the answers as the README asks", () => {
    const reading = testReadings.get("l01-t-correct")!;
    const correct = reading.sheets.Data;
    expect(correct.I13.formula).toBe("E13-F13");
    expect(correct.J13.formula).toBe("I13-$O$2");
    expect(correct.K13.formula).toBe("I13/SUM($I$2:$I$13)");
    expect(correct.V5.formula).toBe("$R5*(1+V$1)");
    expect(reading.tables?.Data.map((table) => table.ref)).toEqual(["A1:G13"]);
    expect(testReadings.get("l01-t-typed-values")!.sheets.Data.I2.formula).toBeNull();
    expect(testReadings.get("l01-t-wrong-function")!.sheets.Data.O4.formula).toBe("LARGE(I2:I13,1)");
  });

  // Drift guard: fix fixtureSnapshot(), never the files.
  it.each(l01t.EXCEL_FIXTURES)("%s still holds the generated Data cells and template v1's fingerprint", (name) => {
    const reading = testReadings.get(name)!;
    for (const [ref, value] of Object.entries(l01t.driftGuardCells())) {
      expect(reading.sheets.Data[ref], `${name} Data!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
    }
    expect(reading.properties.WHE_AttemptToken).toBe(l01t.FIXTURE_TOKEN);
    expect(reading.properties.WHE_TemplateVersion).toBe(String(FIXTURE_TEMPLATE_VERSION));
    expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// L01-P2..P5 (5.2): code-built variants for every practice; L01-P2 also has
// Excel 2021 files (README.md › L01-P2) that skip until the user commits them.

interface PracticeGolden<V extends string> {
  id: string;
  FIXTURE: ItemFixture;
  TIPS_IN_ORDER: readonly Tip[];
  VARIANTS: readonly V[];
  EXPECTED: Readonly<Record<V, ExpectedGrade>>;
  buildFixture(variant: V): Promise<Uint8Array>;
}

const PRACTICES = [
  { id: "L01-P2", ...l01p2 },
  { id: "L01-P3", ...l01p3 },
  { id: "L01-P4", ...l01p4 },
  { id: "L01-P5", ...l01p5 },
] as PracticeGolden<string>[];

describe.each(PRACTICES)("$id golden fixtures (code-built)", (practice) => {
  it("the snapshot is seed 7, baut-sinar-presisi, 100 points with the hint quota of Level 1", () => {
    const snapshot = practice.FIXTURE.snapshot();
    expect(snapshot).toMatchObject({ version: 2, contentVersion: fondasi.contentVersion, hintQuota: 3, scenarioId: "baut-sinar-presisi", seed: 7 });
    expect(snapshot.questions.reduce((sum, q) => sum + q.points, 0)).toBe(100);
  });

  it.each(practice.VARIANTS)("%s grades to its expected score and reasons", async (variant) => {
    const result = grade(practice.FIXTURE.snapshot(), await readWorkbook(await practice.buildFixture(variant)), 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(practice.EXPECTED[variant]);
    expect(result).toEqual(practice.FIXTURE.resultOf(practice.EXPECTED[variant], practice.TIPS_IN_ORDER));
  });
});

describe("L01-P2..P5 code-built fixtures read as Excel saves them", () => {
  it("L01-P2 correct: Table1 over A1:G13 and structured references in K2:K5", async () => {
    const reading = await readWorkbook(await l01p2.buildFixture("correct"));
    expect(reading.tables?.Data).toEqual([{ name: "Table1", ref: "A1:G13", headerRow: true, totalsRow: false, columns: [...DATA_HEADERS] }]);
    expect(reading.sheets.Data.K2).toMatchObject({ formula: "SUM(TABLE1[UNIT DIPRODUKSI])", value: 11788 });
  });

  it("L01-P3 correct: SORT and SORTBY spilled with cached values, prefixes dropped", async () => {
    const data = (await readWorkbook(await l01p3.buildFixture("correct"))).sheets.Data;
    expect(data.I2).toMatchObject({ formula: "SORT(E2:E13,1,-1)", value: 1545, arrayRef: "I2:I13" });
    expect(data.K2).toMatchObject({ formula: "SORTBY(A2:A13,E2:E13,-1)", value: "SBP-11", arrayRef: "K2:K13" });
    expect(data.S13).toMatchObject({ formula: null, array: true });
  });

  it("L01-P4 correct: FILTER spills of 4 and 10 codes", async () => {
    const data = (await readWorkbook(await l01p4.buildFixture("correct"))).sheets.Data;
    expect(data.I2).toMatchObject({ formula: "FILTER(A2:A13,B2:B13=N2)", arrayRef: "I2:I5" });
    expect(data.K2).toMatchObject({ formula: "FILTER(A2:A13,E2:E13>N3)", arrayRef: "K2:K11" });
  });

  it("L01-P5 correct: fills read back as shifted mixed references", async () => {
    const data = (await readWorkbook(await l01p5.buildFixture("correct"))).sheets.Data;
    expect(data.F5.formula).toBe("$B5*F$1");
    expect(data.K5.formula).toBe("F5/MAX(F$2:F$5)");
    expect(data.O7.formula).toBe("SUM($N$2:N7)");
  });
});

const L01P2_SKIP_REASON =
  "L01-P2 Excel 2021 fixtures (l01-p2-correct/typed-values.xlsm) are not committed yet: see __fixtures__/README.md › L01-P2";
const l01p2ExcelPresent = l01p2.excelFixturesPresent();
if (!l01p2ExcelPresent) console.warn(`skipped: ${L01P2_SKIP_REASON}`);

describe.skipIf(!l01p2ExcelPresent)(`L01-P2 golden fixtures (saved by Excel 2021)${l01p2ExcelPresent ? "" : ` — skipped: ${L01P2_SKIP_REASON}`}`, () => {
  const snapshot = l01p2.FIXTURE.snapshot();
  const p2Readings = new Map<l01p2.ExcelFixture, WorkbookReading>();

  beforeAll(async () => {
    for (const name of l01p2.EXCEL_FIXTURES) p2Readings.set(name, await readWorkbook(await l01p2.readExcelFixture(name)));
  });

  it.each(l01p2.EXCEL_FIXTURES)("%s grades to its expected score and reasons", (name) => {
    const result = grade(snapshot, p2Readings.get(name)!, 0);
    expect({
      score: result.score,
      correctCount: result.correctCount,
      questions: result.questions.map(({ correct, reasonText }) => ({ correct, reasonText })),
    }).toEqual(l01p2.EXPECTED_EXCEL[name]);
    expect(result).toEqual(l01p2.FIXTURE.resultOf(l01p2.EXPECTED_EXCEL[name], l01p2.TIPS_IN_ORDER));
  });

  it("Excel saved the answers as the README asks: Table1 over A1:G13, structured references", () => {
    const reading = p2Readings.get("l01-p2-correct")!;
    expect(reading.tables?.Data.map((table) => ({ ref: table.ref, headerRow: table.headerRow }))).toEqual([{ ref: "A1:G13", headerRow: true }]);
    expect(reading.sheets.Data.K2.formula).toBe("SUM(TABLE1[UNIT DIPRODUKSI])");
    expect(p2Readings.get("l01-p2-typed-values")!.sheets.Data.K2.formula).toBeNull();
  });

  // Drift guard: fix the content or fixtureSnapshot(), never the files.
  it.each(l01p2.EXCEL_FIXTURES)("%s still holds the generated Data cells and template v1's fingerprint", (name) => {
    const reading = p2Readings.get(name)!;
    for (const [ref, value] of Object.entries(l01p2.driftGuardCells())) {
      expect(reading.sheets.Data[ref], `${name} Data!${ref}`).toEqual({ formula: null, value, type: typeof value === "number" ? "number" : "string" });
    }
    expect(reading.properties.WHE_AttemptToken).toBe(l01p2.FIXTURE_TOKEN);
    expect(reading.properties.WHE_TemplateVersion).toBe(String(FIXTURE_TEMPLATE_VERSION));
    expect(matchesTemplate(reading.vbaModuleHashes, FIXTURE_TEMPLATE_VERSION)).toBe(true);
  });
});
