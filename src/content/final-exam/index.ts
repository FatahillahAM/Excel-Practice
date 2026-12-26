import { FINAL_EXAM_TIME_LIMIT_S, defineFinalExamModule } from "@/core/content/final-exam-module";
import { finalExamScenarioSchema, scenarios } from "./scenarios";
import { ujianAkhir } from "./ujian-akhir";

/**
 * Ujian Akhir (epic 7, ticket 7.4): one item, `UA`, kept apart from the
 * level registry (it is not Level 10). A report from three data files moved
 * out of the exam file (pattern of Level 8): cleaning, formulas over other
 * files, a PivotTable from another file and a Summary (KPI, before/after,
 * Top N, chart, conditional formatting); 100 points, no Materi, no hints
 * (quota 0), 60 minutes enforced by the database (`attempts.deadline_at`,
 * migration 20261208000001; the dev project may shorten it for Preview
 * through `app_meta.final_exam_time_limit_s`) and by template v2's timer
 * (`WHE_DeadlineUtc`, 7.3). Start opens once Test L09 is passed
 * (`canStartFinalExam`). Graded with the existing checks. Excel 2021
 * functions only. contentVersion 1: first release.
 */
export const finalExam = defineFinalExamModule({
  id: "final-exam",
  name: "Ujian Akhir",
  contentVersion: 1,
  functions: ["TRIM", "PROPER", "XLOOKUP", "SUMIFS", "AVERAGEIFS", "SUM", "LARGE", "INDEX", "MATCH"],
  hintQuota: 0,
  timeLimitS: FINAL_EXAM_TIME_LIMIT_S,
  underConstruction: false,
  scenarios,
  scenarioSchema: finalExamScenarioSchema,
  item: ujianAkhir,
});

/** "Ujian Akhir" for the final exam's item id (`UA`), `null` for any other: the name a screen shows where a level item shows its label. */
export const finalExamLabel = (itemId: string): string | null => (itemId === finalExam.item.id ? finalExam.name : null);

/** What the map, the Dashboard and Start read about the final exam. */
export const FINAL_EXAM = {
  id: finalExam.id,
  itemId: finalExam.item.id,
  timeLimitS: finalExam.timeLimitS,
  hintQuota: finalExam.hintQuota,
  underConstruction: finalExam.underConstruction,
} as const;
