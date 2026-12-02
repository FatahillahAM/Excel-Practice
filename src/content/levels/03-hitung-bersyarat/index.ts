import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { hitungScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 3 "Hitung bersyarat" (V1): Practices 1–5 (COUNTIFS, SUMIFS,
 * AVERAGEIFS, MAXIFS/MINIFS, mixed with criteria cells and `$`) with their
 * Materi, and the Test (`L03-T`). Hint quota 1 (epic decision: L1–L4 = 3/2/1/0).
 * contentVersion 1 (5.4): first release.
 * contentVersion 2: prompts name the data rows ("Data batch ada di baris 2 sampai …").
 * contentVersion 3 (5.5): Excel terms in hints and Tips marked with backticks (`<code lang="en">`).
 */
export const hitungBersyarat = defineLevelModule({
  id: "03-hitung-bersyarat",
  number: 3,
  name: "Hitung bersyarat",
  phase: "v1",
  contentVersion: 3,
  functions: ["COUNTIFS", "SUMIFS", "AVERAGEIFS", "MAXIFS", "MINIFS"],
  hintQuota: 1,
  scenarios,
  scenarioSchema: hitungScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
