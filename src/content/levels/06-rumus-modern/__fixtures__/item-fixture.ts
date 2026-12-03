import { markDynamicArrays } from "@/adapters/workbook/__fixtures__/dynamic-array";
import { arrayFill, writeFormulaCells, type FixtureCell, type FixtureValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { generateExamWorkbook } from "@/adapters/workbook/generate";
import {
  DATA_SHEET,
  SNAPSHOT_VERSION,
  examSnapshotSchema,
  generatedExamSchema,
  type ExamSnapshot,
  type GeneratedExam,
  type LevelItem,
  type Tip,
} from "@/core/content/level-module";
import { RESULT_VERSION, type Result } from "@/core/grading";
import { rumusModern } from "..";
import type { ModernScenario } from "../scenarios";

/**
 * Test only: what the golden fixtures of every L06 item share (the pattern of
 * L05's `item-fixture.ts`): one exam per item (seed 7, scenario
 * `minuman-segar-abadi`, a fixed token that belongs to no attempt) generated
 * live from template v1 as Start does, answer cells written as Excel 2021
 * saves dynamic arrays (the anchor holds the formula and `cm="1"`, the other
 * cells of the spill only their values).
 */

export const FIXTURE_SEED = 7;
export const FIXTURE_SCENARIO_ID = "minuman-segar-abadi";
export const FIXTURE_SERVER_URL = "https://example.invalid";

export type Cells = Record<string, FixtureCell>;

/** What a variant grades to: score, correct count and, per question, `correct` and the exact reason. */
export interface ExpectedGrade {
  score: number;
  correctCount: number;
  questions: { correct: boolean; reasonText: string | null }[];
}

export const RIGHT = { correct: true, reasonText: null };
export const wrong = (reasonText: string) => ({ correct: false, reasonText });

export interface ItemFixture {
  readonly token: string;
  /** The attempt's snapshot as Start writes it (`start-actions.ts`), schema-validated. */
  snapshot(): ExamSnapshot;
  /** The exam's generated cells (Instructions and Data) as Start patches them into the template. */
  cells(): GeneratedExam["cells"];
  /** The key of question `number` (1-based). */
  keyOf(number: number): Record<string, number | string>;
  /** Question `number`'s answer as one dynamic array formula in its anchor, spilled over `range` (default: the question's), cached values from `values` (default: the key). */
  spill(number: number, formula: string, values?: Record<string, number | string>, range?: string): Cells;
  /** One dynamic array formula in question `number`'s single answer cell (Excel 2021 saves it as a one-cell array), cached value from the key. */
  single(number: number, formula: string, value?: FixtureValue): Cells;
  /** Template v1 generated as Start does, `answers` written on Data; every array formula marked as a dynamic array (`cm="1"`), as Excel 2021 saves it. */
  build(answers: Cells): Promise<Uint8Array>;
  /** The full `Result` an `ExpectedGrade` stands for, with no hints; Tips from the content constants `tips`, in order. */
  resultOf(expected: ExpectedGrade, tips: readonly Tip[]): Result;
}

export function itemFixture(item: LevelItem<ModernScenario>, token: string): ItemFixture {
  const generated = (): { exam: GeneratedExam; snapshot: ExamSnapshot } => {
    const scenario = rumusModern.scenarios.find((candidate) => candidate.id === FIXTURE_SCENARIO_ID);
    if (scenario === undefined) throw new Error(`Scenario ${FIXTURE_SCENARIO_ID} is gone`);
    const exam = generatedExamSchema.parse(item.generate(FIXTURE_SEED, scenario));
    const snapshot = examSnapshotSchema.parse({
      version: SNAPSHOT_VERSION,
      contentVersion: rumusModern.contentVersion,
      scenarioId: scenario.id,
      seed: FIXTURE_SEED,
      hintQuota: rumusModern.hintQuota,
      questions: exam.questions,
    } satisfies ExamSnapshot);
    return { exam, snapshot };
  };
  const keyOf = (number: number) => generated().snapshot.questions[number - 1].key as Record<string, number | string>;
  const rangeOf = (number: number) => generated().snapshot.questions[number - 1].range;

  return {
    token,
    snapshot: () => generated().snapshot,
    cells: () => generated().exam.cells,
    keyOf,
    spill(number, formula, values = keyOf(number), range = rangeOf(number)) {
      return arrayFill(range, formula, (ref) => values[ref] ?? "");
    },
    single(number, formula, value) {
      const range = rangeOf(number);
      if (range.includes(":")) throw new Error(`single: question ${number} has range ${range}`);
      return { [range]: { formula, array: { ref: range }, value: value === undefined ? keyOf(number)[range] : value } };
    },
    async build(answers) {
      const { exam } = generated();
      const { bytes } = await generateExamWorkbook({ token, serverUrl: FIXTURE_SERVER_URL, cells: exam.cells });
      if (Object.keys(answers).length === 0) return bytes;
      const out = await writeFormulaCells(bytes, DATA_SHEET, answers);
      return markDynamicArrays(out, DATA_SHEET, Object.keys(answers).filter((ref) => answers[ref].array !== undefined));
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

/** `"L06-P1 golden fixture token 0001"` (32 bytes) in base64url: a `WHE_AttemptToken` no attempt has. */
export function fixtureToken(text: string): string {
  if (new TextEncoder().encode(text).length !== 32) throw new Error(`fixtureToken: "${text}" is not 32 bytes`);
  return Buffer.from(text, "utf8").toString("base64url");
}
