import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { scenarios, summaryScenarioSchema } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 9 "Summary" (epic 6, ticket 6.6): Practices 1–5 (KPI and % capaian,
 * before vs after, Top 5 downtime, the trend chart, conditional formatting)
 * with their Materi, and the Test (`L09-T`, one Summary). Values are graded
 * with the existing cell checks; the chart and conditional formatting with
 * `chart_present` and `conditional_format` (`summary-checkers.ts`). Hint
 * quota 1 (curriculum: Level 8–9 = 1). Opens once Test L08 is passed. Excel
 * 2021 functions only. contentVersion 1: first release.
 */
export const summary = defineLevelModule({
  id: "09-summary",
  number: 9,
  name: "Summary",
  phase: "v1",
  contentVersion: 1,
  functions: ["SUM", "AVERAGEIFS", "SUMIFS", "LARGE", "INDEX", "MATCH", "XLOOKUP"],
  hintQuota: 1,
  scenarios,
  scenarioSchema: summaryScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
