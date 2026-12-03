import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { rapikanScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 5 "Rapikan data" (epic 6, ticket 6.2): Practices 1–5 (spaces and
 * case, cutting text, dates, duplicates with COUNTIF and Remove Duplicates,
 * Power Query basics) with their Materi, and the Test (`L05-T`). Hint quota 2
 * (curriculum: Level 5–7 = 2). Opens once Test L04 is passed.
 * contentVersion 1: first release.
 */
export const rapikanData = defineLevelModule({
  id: "05-rapikan-data",
  number: 5,
  name: "Rapikan data",
  phase: "v1",
  contentVersion: 1,
  functions: ["TRIM", "CLEAN", "PROPER", "UPPER", "LEFT", "MID", "RIGHT", "FIND", "LEN", "DATE", "TEXT", "MONTH", "EDATE", "COUNTIF", "Remove Duplicates", "Power Query"],
  hintQuota: 2,
  scenarios,
  scenarioSchema: rapikanScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
