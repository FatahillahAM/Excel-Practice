import JSZip from "jszip";
import { removeColumns, writeExternalLinks, type FixtureExternalLink } from "@/adapters/workbook/__fixtures__/external-link-part";
import { writeFormulaCells, type FixtureCells } from "@/adapters/workbook/__fixtures__/formula-cells";
import { writeMashupPart } from "@/adapters/workbook/__fixtures__/mashup-part";
import { writePivot, type FixturePivot } from "@/adapters/workbook/__fixtures__/pivot-parts";
import { writeTablePart, type FixtureTable } from "@/adapters/workbook/__fixtures__/table-part";
import { generateExamWorkbook } from "@/adapters/workbook/generate";
import { readSheetParts } from "@/adapters/workbook/template-patch";
import type { PivotSpec } from "@/core/content/checks";
import { DATA_SHEET, SNAPSHOT_VERSION, examSnapshotSchema, generatedExamSchema, type ExamSnapshot, type GeneratedExam, type LevelItem, type Tip } from "@/core/content/level-module";
import { RESULT_VERSION, type Result } from "@/core/grading";
import { lintasFile as level } from "..";
import { LOG_HEADERS, SOURCE_SHEET } from "../parts";
import type { LinkScenario } from "../scenarios";

/**
 * Test only: what the golden fixtures of every L08 item share (the pattern
 * of L07's `item-fixture.ts`): one exam per item (seed 7, scenario
 * `minuman-segar-abadi`, a fixed token that belongs to no attempt) generated
 * live from template v1 as Start does, then what the learner does, written
 * as Excel 2021 saves it: the log cut out of Data (A–F), external links
 * (`external-link-part.ts`, modeled on the spike file `link.xlsm`) with the
 * formulas that use them, a PivotTable over a connection, a Power Query
 * reading the source file and the Table it loads.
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

/** A PivotTable of the fixture: the fields of a spec and where it starts; `connection` reads the source file. */
export type PivotOptions = Omit<FixturePivot, "sheet" | "source" | "headers" | "records">;

/** What the learner did, in the order it is written. */
export interface Work {
  /** Cut the log out of Data A–F (default `true`: the first step of every item). */
  cut?: boolean;
  links?: readonly FixtureExternalLink[];
  cells?: FixtureCells;
  pivot?: PivotOptions;
  /** A Power Query M document and the Table it loaded (its cells go in `cells`). */
  query?: { m: string; table?: FixtureTable };
}

export interface ItemFixture {
  readonly token: string;
  snapshot(): ExamSnapshot;
  cells(): GeneratedExam["cells"];
  /** The generated log (Data rows 2…). */
  records(): (string | number)[][];
  /** A PivotTable laid out as `spec` asks, at `anchor`. */
  pivotOf(spec: PivotSpec, anchor: string, extra?: Partial<PivotOptions>): PivotOptions;
  /** Template v1 generated as Start does, then `work` written into it. */
  build(work?: Work): Promise<Uint8Array>;
  resultOf(expected: ExpectedGrade, tips: readonly Tip[]): Result;
}

/** The M Excel 2021 writes for Data → Get Data → From Workbook of `path`, sheet Sumber. */
export const fromWorkbookM = (path: string) => `section Section1;

shared Sumber = let
    Source = Excel.Workbook(File.Contents("${path}"), null, true),
    Sumber_Sheet = Source{[Item="${SOURCE_SHEET}",Kind="Sheet"]}[Data],
    #"Promoted Headers" = Table.PromoteHeaders(Sumber_Sheet, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers",{{"Kode Batch", type text}, {"Mesin", type text}, {"Produk", type text}, {"Shift", type text}, {"Jumlah", Int64.Type}, {"Cacat", Int64.Type}})
in
    #"Changed Type";`;

/** The M of From Table/Range on a copy of the data kept in this workbook. */
export const fromTableM = `section Section1;

shared Table1 = let
    Source = Excel.CurrentWorkbook(){[Name="Table1"]}[Content]
in
    Source;`;

export function itemFixture(item: LevelItem<LinkScenario>, token: string): ItemFixture {
  const generated = (): { exam: GeneratedExam; snapshot: ExamSnapshot } => {
    const scenario = level.scenarios.find((candidate) => candidate.id === FIXTURE_SCENARIO_ID);
    if (scenario === undefined) throw new Error(`Scenario ${FIXTURE_SCENARIO_ID} is gone`);
    const exam = generatedExamSchema.parse(item.generate(FIXTURE_SEED, scenario));
    const snapshot = examSnapshotSchema.parse({
      version: SNAPSHOT_VERSION,
      contentVersion: level.contentVersion,
      scenarioId: scenario.id,
      seed: FIXTURE_SEED,
      hintQuota: level.hintQuota,
      questions: exam.questions,
    } satisfies ExamSnapshot);
    return { exam, snapshot };
  };
  const records = () => {
    const data = generated().exam.cells[DATA_SHEET];
    const out: (string | number)[][] = [];
    for (let row = 2; data[`A${row}`] !== undefined; row++) out.push(["A", "B", "C", "D", "E", "F"].map((column) => data[`${column}${row}`]));
    return out;
  };

  return {
    token,
    snapshot: () => generated().snapshot,
    cells: () => generated().exam.cells,
    records,
    pivotOf: (spec, anchor, extra = {}) => ({ anchor, rows: spec.rows, columns: spec.columns, filters: spec.filters.map((field) => ({ field })), values: spec.values, ...extra }),
    async build(work = {}) {
      const { exam } = generated();
      let { bytes } = await generateExamWorkbook({ token, serverUrl: FIXTURE_SERVER_URL, cells: exam.cells });
      const rows = records();
      if (work.cut !== false) {
        const part = (await readSheetParts(await JSZip.loadAsync(bytes))).get(DATA_SHEET)!;
        bytes = await removeColumns(bytes, part, /^[A-F]$/);
      }
      if (work.links !== undefined) bytes = await writeExternalLinks(bytes, work.links);
      if (work.cells !== undefined) bytes = await writeFormulaCells(bytes, DATA_SHEET, work.cells);
      if (work.pivot !== undefined) {
        bytes = await writePivot(bytes, { ...work.pivot, sheet: DATA_SHEET, source: { sheet: DATA_SHEET, ref: `A1:F${rows.length + 1}` }, headers: LOG_HEADERS, records: rows });
      }
      if (work.query !== undefined) {
        bytes = await writeMashupPart(bytes, work.query.m);
        if (work.query.table !== undefined) bytes = await writeTablePart(bytes, DATA_SHEET, work.query.table);
      }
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

/** `"L08-P1 golden fixture token 0001"` (32 bytes) in base64url: a `WHE_AttemptToken` no attempt has. */
export function fixtureToken(text: string): string {
  if (new TextEncoder().encode(text).length !== 32) throw new Error(`fixtureToken: "${text}" is not 32 bytes`);
  return Buffer.from(text, "utf8").toString("base64url");
}

/** The source workbook as the learner saved it: the link's target (relative), its absolute path on a PC, its sheet. */
export const sourceLink = (file: string, extra: Partial<FixtureExternalLink> = {}): FixtureExternalLink => ({
  target: file,
  absolute: `C:\\Users\\peserta\\Documents\\Latihan\\${file}`,
  sheets: [SOURCE_SHEET],
  ...extra,
});
