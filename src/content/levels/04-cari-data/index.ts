import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { cariScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 4 "Cari data" (V1, the last level of V1): Practices 1–5 (VLOOKUP
 * exact, XLOOKUP, XLOOKUP with if_not_found and a formula copied right,
 * INDEX and MATCH, a lookup chosen per question) with their Materi, and the
 * Test (`L04-T`). Hint quota 0 (epic decision: L1–L4 = 3/2/1/0): no hint can
 * be revealed; Tips still show on Results.
 * contentVersion 1 (5.5): first release.
 */
export const cariData = defineLevelModule({
  id: "04-cari-data",
  number: 4,
  name: "Cari data",
  phase: "v1",
  contentVersion: 1,
  functions: ["VLOOKUP", "XLOOKUP", "INDEX", "MATCH"],
  hintQuota: 0,
  scenarios,
  scenarioSchema: cariScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
