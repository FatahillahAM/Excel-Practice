import { defineLevelModule } from "@/core/content/level-module";
import { LESSONS } from "./lessons";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { linkScenarioSchema, scenarios } from "./scenarios";
import { levelTest } from "./test";

/**
 * Level 8 "Lintas file" (epic 6, ticket 6.5): Practices 1–5 (the first
 * external link, SUMIFS/COUNTIFS over another file, XLOOKUP and INDEX/MATCH
 * over another file, a PivotTable from another file, Power Query from
 * another workbook) with their Materi, and the Test (`L08-T`). The exam is
 * one `.xlsm` (template v1); the learner first moves the log into
 * a source workbook of any name (e.g. `sumber-l08-pN.xlsx`) (plan › Keputusan desain, option A). Graded from the
 * uploaded file only: `external_link`, `pivot_source_external`,
 * `query_source_file` (file names, never folders) and cached values. Hint
 * quota 1 (curriculum). Opens once Test L07 is passed. Excel 2021 only.
 * contentVersion 1: first release.
 * contentVersion 2: the source file and its sheet may have any name (checks carry no `file`; prompts say "file sumber").
 */
export const lintasFile = defineLevelModule({
  id: "08-lintas-file",
  number: 8,
  name: "Lintas file",
  phase: "v1",
  contentVersion: 2,
  functions: ["SUMIFS", "COUNTIFS", "XLOOKUP", "INDEX", "MATCH"],
  hintQuota: 1,
  scenarios,
  scenarioSchema: linkScenarioSchema,
  items: [practice1, practice2, practice3, practice4, practice5, levelTest],
  lessons: LESSONS,
});
