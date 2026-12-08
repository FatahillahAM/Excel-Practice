import { writeChart, writeConditionalFormats, type FixtureChart, type FixtureConditionalFormat } from "@/adapters/workbook/__fixtures__/chart-cf-parts";
import { writeFormulaCells, type FixtureCells } from "@/adapters/workbook/__fixtures__/formula-cells";
import { generateExamWorkbook } from "@/adapters/workbook/generate";
import { DATA_SHEET, SNAPSHOT_VERSION, examSnapshotSchema, generatedExamSchema, type ExamSnapshot, type GeneratedExam, type LevelItem, type Tip } from "@/core/content/level-module";
import { RESULT_VERSION, type Result } from "@/core/grading";
import { summary as level } from "..";
import type { SummaryScenario } from "../scenarios";

/**
 * Test only: what the golden fixtures of every L09 item share (the pattern
 * of L08's `item-fixture.ts`): one exam per item (seed 7, scenario
 * `minuman-segar-abadi`, a fixed token that belongs to no attempt) generated
 * live from template v1 as Start does, then what the learner does, written
 * as Excel 2021 saves it: formulas with their cached values, a chart on Data
 * (`chart-cf-parts.ts`, modeled on the spike file `chart-cf.xlsm`) and
 * conditional formatting rules.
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

/** What the learner did, in the order it is written. */
export interface Work {
  cells?: FixtureCells;
  chart?: FixtureChart;
  formats?: readonly FixtureConditionalFormat[];
}

export interface ItemFixture {
  readonly token: string;
  snapshot(): ExamSnapshot;
  cells(): GeneratedExam["cells"];
  /** The generated log (Data rows 2…). */
  records(): (string | number)[][];
  /** Template v1 generated as Start does, then `work` written into it. */
  build(work?: Work): Promise<Uint8Array>;
  resultOf(expected: ExpectedGrade, tips: readonly Tip[]): Result;
}

export function itemFixture(item: LevelItem<SummaryScenario>, token: string): ItemFixture {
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
    async build(work = {}) {
      const { exam } = generated();
      let { bytes } = await generateExamWorkbook({ token, serverUrl: FIXTURE_SERVER_URL, cells: exam.cells });
      if (work.cells !== undefined) bytes = await writeFormulaCells(bytes, DATA_SHEET, work.cells);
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

/** `"L09-P1 golden fixture token 0001"` (32 bytes) in base64url: a `WHE_AttemptToken` no attempt has. */
export function fixtureToken(text: string): string {
  if (new TextEncoder().encode(text).length !== 32) throw new Error(`fixtureToken: "${text}" is not 32 bytes`);
  return Buffer.from(text, "utf8").toString("base64url");
}
