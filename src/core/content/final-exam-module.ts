import { z } from "zod";
import { findM365Functions } from "./checks";
import {
  TIP_CHECK_SEEDS,
  generatedExamSchema,
  sameTip,
  scenarioSchema,
  type GeneratedExam,
  type Scenario,
  type Tip,
} from "./level-module";

/**
 * The final exam contract (Ujian Akhir, epic 7, ticket 7.4): one item, `UA`,
 * kept apart from the level registry (it is not Level 10, so none of
 * `defineLevelModule`'s Practice/Test rules apply). Like a level it has a
 * scenario bank and a pure `generate(seed, scenario)`; unlike one it has no
 * Materi and no hints (quota 0, every question's `hints` empty), a time
 * limit the database enforces (`attempts.deadline_at`, migration
 * 20261208000001), up to `MAX_EXAM_QUESTIONS` questions and data sheets
 * added to the template (`sourceSheets`). Validated when the module loads
 * (`defineFinalExamModule`), so a malformed exam fails at import and in the
 * tests, never at Start.
 */

/** The final exam's item id (`attempts.item_id`, `ITEM_ID_RE`). */
export const FINAL_EXAM_ITEM_ID = "UA";
/** The final exam's scenario bank has at least this many scenarios (epic 7 › Decision, R2). */
export const MIN_FINAL_EXAM_SCENARIOS = 20;
/** Sixty minutes (CAP-14, exam-bridge › Batas waktu Ujian Akhir). */
export const FINAL_EXAM_TIME_LIMIT_S = 3600;

export interface FinalExamItem<S extends Scenario = Scenario> {
  id: typeof FINAL_EXAM_ITEM_ID;
  /** Pure and deterministic: draws only from `createRandom(seed)`. Same seed and scenario, same exam. */
  generate(seed: number, scenario: S): GeneratedExam;
}

export interface FinalExamModule<S extends Scenario = Scenario> {
  /** `final-exam`. */
  id: string;
  /** "Ujian Akhir". */
  name: string;
  /** Bumped with every content change (AD-10); stored in each attempt's snapshot. */
  contentVersion: number;
  /** The Excel 2021 functions the exam asks for, in Excel's own (English) names. */
  functions: readonly string[];
  /** Always 0 (R4): no hints in the final exam. */
  hintQuota: 0;
  /** The time limit in seconds (the database's `final_exam_time_limit_s` may shorten it on dev). */
  timeLimitS: number;
  /** While `true`, Start refuses `UA` and the map shows it Under Construction. */
  underConstruction: boolean;
  scenarios: readonly S[];
  scenarioSchema: z.ZodType<S>;
  item: FinalExamItem<S>;
}

const finalExamModuleSchema = z
  .object({
    id: z.literal("final-exam"),
    name: z.string().trim().min(1),
    contentVersion: z.number().int().positive(),
    functions: z.array(z.string().trim().min(1)).min(1),
    hintQuota: z.literal(0),
    timeLimitS: z.literal(FINAL_EXAM_TIME_LIMIT_S),
    underConstruction: z.boolean(),
    scenarios: z.array(scenarioSchema).min(MIN_FINAL_EXAM_SCENARIOS),
    scenarioSchema: z.custom<z.ZodType>((value) => typeof (value as { safeParse?: unknown } | null)?.safeParse === "function", "scenarioSchema must be a zod schema"),
    item: z.object({
      id: z.literal(FINAL_EXAM_ITEM_ID),
      generate: z.custom<FinalExamItem["generate"]>((value) => typeof value === "function", "generate must be a function"),
    }),
  })
  .superRefine((mod, ctx) => {
    mod.functions.forEach((name, i) => {
      const found = findM365Functions(name);
      if (found.length > 0) ctx.addIssue({ code: "custom", path: ["functions", i], message: `Microsoft 365-only function ${found.join(", ")}` });
    });
    const ids = new Set<string>();
    mod.scenarios.forEach((scenario, i) => {
      if (ids.has(scenario.id)) ctx.addIssue({ code: "custom", path: ["scenarios", i, "id"], message: `Duplicate scenario ${scenario.id}` });
      ids.add(scenario.id);
    });
  });

/**
 * Validates the final exam at load time and returns it unchanged; throws on a
 * malformed one: the static shape (hint quota 0, 60 minutes, ≥20 scenarios),
 * every scenario against `scenarioSchema`, and `generate` for every scenario
 * and seed of `TIP_CHECK_SEEDS` against `generatedExamSchema`, with no hint on
 * any question, one Tip per question and one Tip id one content across them all.
 */
export function defineFinalExamModule<S extends Scenario>(mod: FinalExamModule<S>): FinalExamModule<S> {
  const shape = finalExamModuleSchema.safeParse(mod);
  if (!shape.success) throw new Error(`Final exam ${String(mod.id)} is malformed:\n${z.prettifyError(shape.error)}`);
  const problems: string[] = [];
  for (const scenario of mod.scenarios) {
    const parsed = mod.scenarioSchema.safeParse(scenario);
    if (!parsed.success) problems.push(`scenario ${scenario.id}: ${z.prettifyError(parsed.error)}`);
  }
  if (problems.length === 0) {
    const tips = new Map<string, { tip: Tip; where: string }>();
    for (const scenario of mod.scenarios) {
      for (const seed of TIP_CHECK_SEEDS) {
        const where = `${mod.item.id} × ${scenario.id} (seed ${seed})`;
        let exam: unknown;
        try {
          exam = mod.item.generate(seed, scenario);
        } catch (error) {
          problems.push(`${where}: generate threw ${error instanceof Error ? error.message : String(error)}`);
          break;
        }
        const parsed = generatedExamSchema.safeParse(exam);
        if (!parsed.success) {
          problems.push(`${where}: ${z.prettifyError(parsed.error)}`);
          break;
        }
        const hinted = parsed.data.questions.find((question) => question.hints.length > 0);
        if (hinted !== undefined) {
          problems.push(`${where}: question ${hinted.number} has hints; the final exam has none (hint quota 0)`);
          break;
        }
        const ids = parsed.data.questions.map((question) => question.tip.id);
        const repeated = ids.find((id, i) => ids.indexOf(id) !== i);
        if (repeated !== undefined) problems.push(`${where}: Tip ${repeated} is used by two questions`);
        for (const question of parsed.data.questions) {
          const seen = tips.get(question.tip.id);
          if (seen === undefined) tips.set(question.tip.id, { tip: question.tip, where });
          else if (!sameTip(seen.tip, question.tip)) problems.push(`${where}: Tip ${question.tip.id} differs from the one in ${seen.where} (one id, one Tip)`);
        }
      }
    }
  }
  if (problems.length > 0) throw new Error(`Final exam ${mod.id} is malformed:\n${problems.join("\n")}`);
  return mod;
}
