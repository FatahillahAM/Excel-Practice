import { writePivot, type FixturePivot } from "@/adapters/workbook/__fixtures__/pivot-parts";
import { generateExamWorkbook } from "@/adapters/workbook/generate";
import type { PivotSpec } from "@/core/content/checks";
import { DATA_SHEET, SNAPSHOT_VERSION, examSnapshotSchema, generatedExamSchema, type ExamSnapshot, type GeneratedExam, type LevelItem, type Tip } from "@/core/content/level-module";
import { RESULT_VERSION, type Result } from "@/core/grading";
import { pivot as level } from "..";
import { LOG_HEADERS, PIVOT_ANCHOR } from "../parts";
import type { PivotScenario } from "../scenarios";

/**
 * Test only: what the golden fixtures of every L07 item share (the pattern of
 * L06's `item-fixture.ts`): one exam per item (seed 7, scenario
 * `minuman-segar-abadi`, a fixed token that belongs to no attempt) generated
 * live from template v1 as Start does, with a PivotTable (and PivotChart,
 * Slicer) written into Data as Excel 2021 saves one (`pivot-parts.ts`) over
 * the generated log.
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

/** A PivotTable of the fixture: the fields of a spec, plus what Excel saved with it. */
export type PivotOptions = Omit<FixturePivot, "sheet" | "anchor" | "source" | "headers" | "records"> & { /** Default H3 (the prompt's cell). */ anchor?: string };

export interface ItemFixture {
  readonly token: string;
  snapshot(): ExamSnapshot;
  cells(): GeneratedExam["cells"];
  /** The generated log (Data rows 2…). */
  records(): (string | number)[][];
  /** A PivotTable laid out as `spec` asks (Filters with no item: (All)). */
  pivotOf(spec: PivotSpec, extra?: Partial<PivotOptions>): PivotOptions;
  /** Template v1 generated as Start does, with `pivot` (if any) written on Data (at H3 unless it says). */
  build(pivot?: PivotOptions): Promise<Uint8Array>;
  resultOf(expected: ExpectedGrade, tips: readonly Tip[]): Result;
}

export function itemFixture(item: LevelItem<PivotScenario>, token: string): ItemFixture {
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
    pivotOf: (spec, extra = {}) => ({
      rows: spec.rows,
      columns: spec.columns,
      filters: spec.filters.map((field) => ({ field })),
      values: spec.values,
      ...extra,
    }),
    async build(pivot) {
      const { exam } = generated();
      const { bytes } = await generateExamWorkbook({ token, serverUrl: FIXTURE_SERVER_URL, cells: exam.cells });
      if (pivot === undefined) return bytes;
      const rows = records();
      return writePivot(bytes, { ...pivot, sheet: DATA_SHEET, anchor: pivot.anchor ?? PIVOT_ANCHOR, source: { sheet: DATA_SHEET, ref: `A1:F${rows.length + 1}` }, headers: LOG_HEADERS, records: rows });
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

/** `"L07-P1 golden fixture token 0001"` (32 bytes) in base64url: a `WHE_AttemptToken` no attempt has. */
export function fixtureToken(text: string): string {
  if (new TextEncoder().encode(text).length !== 32) throw new Error(`fixtureToken: "${text}" is not 32 bytes`);
  return Buffer.from(text, "utf8").toString("base64url");
}
