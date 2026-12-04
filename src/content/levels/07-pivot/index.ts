import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { pivotScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 7 "Pivot" (epic 6, ticket 6.4): Practices 1–5 (the first PivotTable,
 * Columns and Filters, Value Field Settings, PivotChart, Slicer) with their
 * Materi, and the Test (`L07-T`). Every question grades one PivotTable found
 * by its fields (`pivot_present`, `pivot_values`, `pivot_filter`,
 * `pivotchart_present`, `slicer_present`; `pivot-grading.md`). Hint quota 2
 * (curriculum: Level 5–7 = 2). Opens once Test L06 is passed. Excel 2021
 * only. contentVersion 1: first release.
 */
export const pivot = defineLevelModule({
  id: "07-pivot",
  number: 7,
  name: "Pivot",
  phase: "v1",
  contentVersion: 1,
  functions: ["GETPIVOTDATA"],
  hintQuota: 2,
  scenarios,
  scenarioSchema: pivotScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
