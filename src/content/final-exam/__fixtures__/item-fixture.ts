import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import { writeChart, writeConditionalFormats, type FixtureChart, type FixtureConditionalFormat } from "@/adapters/workbook/__fixtures__/chart-cf-parts";
import { writeExternalLinks, type FixtureExternalLink } from "@/adapters/workbook/__fixtures__/external-link-part";
import { writeFormulaCells, type FixtureCells } from "@/adapters/workbook/__fixtures__/formula-cells";
import { writePivot, type FixturePivot } from "@/adapters/workbook/__fixtures__/pivot-parts";
import { generateExamWorkbook } from "@/adapters/workbook/generate";
import type { PivotSpec } from "@/core/content/checks";
import { DATA_SHEET, SNAPSHOT_VERSION, examSnapshotSchema, generatedExamSchema, type ExamSnapshot, type GeneratedExam, type Tip } from "@/core/content/level-module";
import { RESULT_VERSION, type Result } from "@/core/grading";
import { finalExam } from "..";

/**
 * Test only: the golden fixture of the Ujian Akhir (the pattern of L08's and
 * L09's `item-fixture.ts`): the exam (seed 7, scenario
 * `minuman-segar-abadi`, a fixed token that belongs to no attempt) generated
 * live from the current template (v2) as Start does, its three data sheets
 * added, then what the learner does, written as Excel 2021 saves it: the
 * data sheets moved out (`removeSheets`), external links to the three files
 * (`external-link-part.ts`) with the formulas that use them, a PivotTable
 * over a connection to the downtime file, a Column chart and conditional
 * formatting on Data.
 */

export const FIXTURE_SEED = 7;
export const FIXTURE_SCENARIO_ID = "minuman-segar-abadi";
export const FIXTURE_SERVER_URL = "https://example.invalid";

/** What a variant grades to: score, correct count and, per question, `correct` and the exact reason. */
export interface ExpectedGrade {
  score: number;
  correctCount: number;
  questions: { correct: boolean; reasonText: string | null }[];
}

export const RIGHT = { correct: true, reasonText: null };
export const wrong = (reasonText: string) => ({ correct: false, reasonText });

/** A PivotTable of the fixture: the fields of a spec and where it starts; `connection` reads the downtime file. */
export type PivotOptions = Omit<FixturePivot, "sheet" | "headers" | "records">;

/** What the learner did, in the order it is written. */
export interface Work {
  /** Move the data sheets out of the exam file (default `true`: the first step). */
  move?: boolean;
  links?: readonly FixtureExternalLink[];
  cells?: FixtureCells;
  pivot?: PivotOptions & { headers: readonly string[]; records: readonly (readonly (string | number)[])[] };
  chart?: FixtureChart;
  formats?: readonly FixtureConditionalFormat[];
}

export interface ItemFixture {
  readonly token: string;
  snapshot(): ExamSnapshot;
  exam(): GeneratedExam;
  /** A data sheet's rows 2… (`width` columns). */
  rows(sheet: string, width: number): (string | number)[][];
  pivotOf(spec: PivotSpec, anchor: string, extra?: Partial<PivotOptions>): Omit<PivotOptions, "source">;
  /** The exam file generated as Start does, then `work` written into it. */
  build(work?: Work): Promise<Uint8Array>;
  resultOf(expected: ExpectedGrade, tips: readonly Tip[]): Result;
}

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * `bytes` without the worksheets `names`: what Move or Copy → (new book)
 * leaves in the exam file (the sheet entry, its relationship, its part and
 * its content type gone).
 */
export async function removeSheets(bytes: Uint8Array, names: readonly string[]): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(bytes);
  let workbook = await zip.file("xl/workbook.xml")!.async("string");
  let rels = await zip.file("xl/_rels/workbook.xml.rels")!.async("string");
  let types = await zip.file("[Content_Types].xml")!.async("string");
  for (const name of names) {
    const sheet = new RegExp(`<sheet name="${escapeRe(escapeXml(name))}"[^>]*?\\br:id="([^"]+)"[^>]*/>`).exec(workbook);
    if (sheet === null) throw new Error(`removeSheets: no sheet ${name}`);
    workbook = workbook.replace(sheet[0], "");
    const rel = new RegExp(`<Relationship\\b[^>]*\\bId="${escapeRe(sheet[1])}"[^>]*/>`).exec(rels);
    if (rel === null) throw new Error(`removeSheets: no relationship ${sheet[1]}`);
    rels = rels.replace(rel[0], "");
    const target = /\bTarget="([^"]+)"/.exec(rel[0])![1];
    const part = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
    zip.remove(part);
    types = types.replace(new RegExp(`<Override PartName="/${escapeRe(part)}"[^>]*/>`), "");
  }
  zip.file("xl/workbook.xml", workbook);
  zip.file("xl/_rels/workbook.xml.rels", rels);
  zip.file("[Content_Types].xml", types);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export function itemFixture(token: string): ItemFixture {
  const generated = (): { exam: GeneratedExam; snapshot: ExamSnapshot } => {
    const scenario = finalExam.scenarios.find((candidate) => candidate.id === FIXTURE_SCENARIO_ID);
    if (scenario === undefined) throw new Error(`Scenario ${FIXTURE_SCENARIO_ID} is gone`);
    const exam = generatedExamSchema.parse(finalExam.item.generate(FIXTURE_SEED, scenario));
    const snapshot = examSnapshotSchema.parse({
      version: SNAPSHOT_VERSION,
      contentVersion: finalExam.contentVersion,
      scenarioId: scenario.id,
      seed: FIXTURE_SEED,
      hintQuota: finalExam.hintQuota,
      timeLimitS: finalExam.timeLimitS,
      questions: exam.questions,
    } satisfies ExamSnapshot);
    return { exam, snapshot };
  };
  const rows = (sheet: string, width: number) => {
    const cells = generated().exam.cells[sheet];
    const out: (string | number)[][] = [];
    for (let row = 2; cells[`A${row}`] !== undefined; row++) out.push(Array.from({ length: width }, (_, c) => cells[`${String.fromCharCode(65 + c)}${row}`]));
    return out;
  };

  return {
    token,
    snapshot: () => generated().snapshot,
    exam: () => generated().exam,
    rows,
    pivotOf: (spec, anchor, extra = {}) => ({ anchor, rows: spec.rows, columns: spec.columns, filters: spec.filters.map((field) => ({ field })), values: spec.values, ...extra }),
    async build(work = {}) {
      const { exam } = generated();
      let { bytes } = await generateExamWorkbook({ token, serverUrl: FIXTURE_SERVER_URL, cells: exam.cells, addSheets: exam.sourceSheets });
      if (work.move !== false) bytes = await removeSheets(bytes, exam.sourceSheets ?? []);
      if (work.links !== undefined) bytes = await writeExternalLinks(bytes, work.links);
      if (work.cells !== undefined) bytes = await writeFormulaCells(bytes, DATA_SHEET, work.cells);
      if (work.pivot !== undefined) bytes = await writePivot(bytes, { ...work.pivot, sheet: DATA_SHEET });
      if (work.formats !== undefined) bytes = await writeConditionalFormats(bytes, DATA_SHEET, work.formats);
      if (work.chart !== undefined) bytes = await writeChart(bytes, DATA_SHEET, work.chart);
      return bytes;
    },
    resultOf(expected, tips) {
      const snapshot = generated().snapshot;
      const pointsEarned = snapshot.questions.reduce((sum, q, i) => sum + (expected.questions[i].correct ? q.points : 0), 0);
      return {
        version: RESULT_VERSION,
        contentVersion: snapshot.contentVersion,
        scenarioId: snapshot.scenarioId,
        hintsUsed: 0,
        hintPenalty: 0,
        pointsEarned,
        score: expected.score,
        correctCount: expected.correctCount,
        questionCount: snapshot.questions.length,
        questions: snapshot.questions.map((q, i) => ({
          number: q.number,
          points: q.points,
          pointsAwarded: expected.questions[i].correct ? q.points : 0,
          correct: expected.questions[i].correct,
          reasonText: expected.questions[i].reasonText,
          tip: { ...tips[i], shortcuts: [...tips[i].shortcuts] },
        })),
      };
    },
  };
}

/** A 32-byte text in base64url: a `WHE_AttemptToken` no attempt has. */
export function fixtureToken(text: string): string {
  if (new TextEncoder().encode(text).length !== 32) throw new Error(`fixtureToken: "${text}" is not 32 bytes`);
  return Buffer.from(text, "utf8").toString("base64url");
}

// The Excel 2021 files (ujian-akhir-fixture-panduan.md): the saved exam files go in `__fixtures__/`
// (read here); `bahan/` holds the generated exam the user opens in Excel 2021 (never read by tests).
const excelPath = (name: string) => fileURLToPath(new URL(`./${name}.xlsm`, import.meta.url));

/** Whether every Excel-saved file is committed: `false` (golden tests skip) when none is; throws when only some are. */
export function filesPresent(names: readonly string[]): boolean {
  const present = names.filter((name) => existsSync(excelPath(name)));
  if (present.length === 0) return false;
  if (present.length < names.length) {
    const missing = names.filter((name) => !present.includes(name));
    throw new Error(`UA Excel fixtures are incomplete: ${present.join(", ")} committed, ${missing.join(", ")} missing (ujian-akhir-fixture-panduan.md)`);
  }
  return true;
}

export async function readExcelFile(name: string): Promise<Uint8Array> {
  return Uint8Array.from(await readFile(excelPath(name)));
}
