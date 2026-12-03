import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { modernScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 6 "Rumus modern" (epic 6, ticket 6.3): Practices 1–5 (`UNIQUE`,
 * `FILTER`, `SORT`/`SORTBY`, `LET`, the functions combined with `SEQUENCE`)
 * with their Materi, and the Test (`L06-T`). Every list answer is one
 * dynamic array formula that spills (`spills`). Hint quota 2 (curriculum:
 * Level 5–7 = 2). Opens once Test L05 is passed. Excel 2021 functions only.
 * contentVersion 1: first release.
 */
export const rumusModern = defineLevelModule({
  id: "06-rumus-modern",
  number: 6,
  name: "Rumus modern",
  phase: "v1",
  contentVersion: 1,
  functions: ["UNIQUE", "FILTER", "SORT", "SORTBY", "LET", "SEQUENCE", "COUNTA"],
  hintQuota: 2,
  scenarios,
  scenarioSchema: modernScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
