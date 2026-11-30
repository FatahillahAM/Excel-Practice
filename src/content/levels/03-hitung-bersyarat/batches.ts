import { KEY_TOLERANCE, type Check } from "@/core/content/checks";
import { cellRef } from "@/core/content/a1";
import {
  DATA_SHEET,
  INSTRUCTIONS_CELLS,
  INSTRUCTIONS_SHEET,
  type ExamCellValue,
  type ExamQuestion,
  type GeneratedExam,
  type Tip,
} from "@/core/content/level-module";
import type { Random } from "@/core/content/random";
import type { HitungScenario } from "./scenarios";

/**
 * What every Level 3 item shares: the batches it draws (Data A1:G{n+1},
 * n = 12–20), the criteria tables (lines in I2:I{k+1}, answers beside them
 * from J; products in Q2:Q{p+1}, answers from R), the parameter block N2:O3
 * (label in N, value in O), the base checks and the Instructions layout. Draw
 * order is part of the content: changing it changes every exam (bump
 * contentVersion).
 */

export const DATA_HEADERS = ["Kode Batch", "Lini", "Shift", "Produk", "Unit Diproduksi", "Unit Cacat", "Downtime (menit)"] as const;
/** The criteria tables' headers: the lines in column I, the products in column Q. */
export const LINE_HEADER = "Lini";
export const PRODUCT_HEADER = "Produk";

export const MIN_BATCHES = 12;
export const MAX_BATCHES = 20;
const MAX_DEFECT_SHARE = 0.03;
const ZERO_DEFECT_CHANCE = 0.2;
const ZERO_DOWNTIME_CHANCE = 0.25;

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

/** The parameter labels (column N); the values sit next to them in column O. */
export const PARAM_LABELS = {
  shift: "Shift Dipantau",
  downtime: "Batas Downtime (menit)",
  product: "Produk Dipantau",
} as const;

export interface Batch {
  code: string;
  line: string;
  shift: string;
  product: string;
  units: number;
  defects: number;
  downtime: number;
}

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }, valueCheck];
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
/** The single-criterion form or the -IFS form, either accepted (plan › Open Questions 1). */
export const usesAnyOf = (...functions: string[]): Check => ({ name: "uses_any_function", functions });
export const usesReference = (ref: string): Check => ({ name: "uses_reference", ref });

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

/** n batches in draw order: n, then per row line, shift, product, units, defects, downtime. */
export function drawBatches(random: Random, scenario: HitungScenario): Batch[] {
  const n = random.int(MIN_BATCHES, MAX_BATCHES);
  return Array.from({ length: n }, (_, i) => {
    const line = random.pick(scenario.lines);
    const shift = random.pick(scenario.shifts);
    const product = random.pick(scenario.products);
    const units = random.int(product.units.min, product.units.max);
    const maxDefects = Math.max(1, Math.floor(units * MAX_DEFECT_SHARE));
    const defects = random.next() < ZERO_DEFECT_CHANCE ? 0 : random.int(1, maxDefects);
    const downtime = random.next() < ZERO_DOWNTIME_CHANCE ? 0 : random.int(scenario.downtime.min, scenario.downtime.max);
    return { code: `${scenario.batchPrefix}-${String(i + 1).padStart(2, "0")}`, line, shift, product: product.name, units, defects, downtime };
  });
}

/**
 * A downtime limit: a multiple of 5 strictly between two neighbouring distinct
 * downtimes with 25–75 % of the batches above it, else a drawn downtime.
 */
export function splitLimit(random: Random, values: readonly number[], step: number): number {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  if (sorted.length < 2) return sorted[0] ?? 0;
  const n = values.length;
  const indices = sorted.map((_, i) => i).slice(0, -1);
  const fair = indices.filter((i) => {
    const above = values.filter((value) => value > sorted[i]).length;
    return above >= Math.ceil(n * 0.25) && above <= Math.floor(n * 0.75);
  });
  const order = random.shuffle(fair.length > 0 ? fair : indices);
  for (const i of order) {
    const low = sorted[i];
    const high = sorted[i + 1];
    const candidate = Math.ceil((low + high) / 2 / step) * step;
    if (candidate > low && candidate < high) return candidate;
    const below = Math.floor((low + high) / 2 / step) * step;
    if (below > low && below < high) return below;
  }
  return sorted[order[0]];
}

/** A batch's Data cells A…G, in `DATA_HEADERS` order. */
const batchValues = (batch: Batch): ExamCellValue[] => [batch.code, batch.line, batch.shift, batch.product, batch.units, batch.defects, batch.downtime];

/** A criteria table: its header and criteria down one column from row 2, the answer headers to its right in row 1. */
export interface CriteriaTable {
  column: string;
  header: string;
  values: readonly string[];
  answerHeaders: readonly string[];
}

/**
 * Data A1:G{n+1} (headers, then one row per batch), the criteria tables
 * (`tables`), the parameters N2:O{k+1} and any `extra` cells (a grid's header row).
 */
export function dataCells(
  batches: readonly Batch[],
  tables: readonly CriteriaTable[],
  params: readonly (readonly [string, ExamCellValue])[],
  extra: Readonly<Record<string, ExamCellValue>> = {},
): Record<string, ExamCellValue> {
  const data: Record<string, ExamCellValue> = {};
  DATA_HEADERS.forEach((header, c) => (data[cellRef(c + 1, 1)] = header));
  batches.forEach((batch, i) => batchValues(batch).forEach((value, c) => (data[cellRef(c + 1, i + 2)] = value)));
  for (const table of tables) {
    const column = columnNumber(table.column);
    data[`${table.column}1`] = table.header;
    table.values.forEach((value, r) => (data[`${table.column}${r + 2}`] = value));
    table.answerHeaders.forEach((header, c) => (data[cellRef(column + 1 + c, 1)] = header));
  }
  params.forEach(([label, value], r) => {
    data[`N${r + 2}`] = label;
    data[`O${r + 2}`] = value;
  });
  return { ...data, ...extra };
}

const columnNumber = (letters: string) => [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);

/** `{ J2: f(values[0]), J3: … }`: one key per criteria row in column `letter`. */
export function tableKey(letter: string, values: readonly string[], value: (criterion: string) => number): Record<string, number> {
  return Object.fromEntries(values.map((criterion, i) => [`${letter}${i + 2}`, value(criterion)]));
}

/** The values of the batches matching `match`, picked by `field`. */
export const pick = (batches: readonly Batch[], match: (batch: Batch) => boolean, field: (batch: Batch) => number) => batches.filter(match).map(field);
export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
export const average = (values: readonly number[]) => sum(values) / values.length;

/**
 * A parameter value from `candidates` (shuffled, so ties go either way): the
 * one with the highest `score`, the number of lines it leaves a match in, so
 * the per-line keys can all be above 0.
 */
export function bestOf(random: Random, candidates: readonly string[], score: (candidate: string) => number): string {
  return random.shuffle(candidates).reduce((best, candidate) => (score(candidate) > score(best) ? candidate : best));
}

/** How many of `lines` have a batch matching `match`. */
export const linesWith = (lines: readonly string[], batches: readonly Batch[], match: (batch: Batch) => boolean) =>
  lines.filter((line) => batches.some((batch) => batch.line === line && match(batch))).length;

/** The exam: Instructions (title, scenario with `where` and `extra`, the prompts on B6…, the Finish line after them) and Data. */
export function examOf(
  title: string,
  scenario: HitungScenario,
  batches: readonly Batch[],
  where: string,
  extra: string,
  data: Record<string, ExamCellValue>,
  questions: ExamQuestion[],
): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]:
      `${scenario.story}\n` +
      `Data ${batches.length} batch ada di sheet "Data" (A1:G${batches.length + 1}); ${where} ${extra}` +
      "Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.",
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return { cells: { [INSTRUCTIONS_SHEET]: instructions, [DATA_SHEET]: data }, questions };
}

/** Draws of an exam before one covering every outcome is kept (`drawCovering`). */
export const MAX_COVER_DRAWS = 1000;

/**
 * What a question's keys must show in every exam:
 * - `positive`: every key is above 0, so each criterion matches at least one
 *   batch (no #DIV/0! for AVERAGEIFS, no 0 from MAXIFS/MINIFS that could mean
 *   "no match"; plan › I/O matrix);
 * - `varied`: the keys are not all equal, so one criterion typed into the
 *   formula and copied down cannot give every answer.
 */
export type Outcome = "positive" | "varied";

/** Per question, every outcome its keys must show. */
export type Outcomes = readonly (readonly Outcome[])[];

/** Whether `key` shows `outcome`. */
export function showsOutcome(key: Readonly<Record<string, ExamCellValue>>, outcome: Outcome): boolean {
  const values = Object.values(key);
  if (outcome === "positive") return values.every((value) => typeof value === "number" && value > 0);
  return new Set(values).size > 1;
}

/** Whether every question's keys show each of its expected outcomes. */
export function coversOutcomes(questions: readonly ExamQuestion[], outcomes: Outcomes): boolean {
  return questions.every((question, i) => (outcomes[i] ?? []).every((outcome) => showsOutcome(question.key, outcome)));
}

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * the exam shows every outcome of every question, at most `MAX_COVER_DRAWS`
 * times; the last draw is kept if none does (never seen over the tested seeds).
 */
export function drawCovering(outcomes: Outcomes, build: () => GeneratedExam): GeneratedExam {
  let exam = build();
  for (let draw = 1; draw < MAX_COVER_DRAWS && !coversOutcomes(exam.questions, outcomes); draw++) exam = build();
  return exam;
}
