import { KEY_TOLERANCE, type Check } from "@/core/content/checks";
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
import type { CariScenario } from "./scenarios";

/**
 * What every Level 4 item shares: the part master it draws (Data A1:E{m+1},
 * m = 8–12, codes in random order, never sorted), the lookup tables beside
 * it (codes in H from row 2 with Jumlah in I; part names in N; codes to check
 * in Q), the base checks, the outcomes and the Instructions layout. Draw order
 * is part of the content: changing it changes every exam (bump contentVersion).
 */

export const MASTER_HEADERS = ["Kode Part", "Nama Part", "Kategori", "Stok", "Harga Satuan"] as const;
/** The master's columns, in `MASTER_HEADERS` order. */
export const MASTER_COLUMNS = { code: "A", name: "B", category: "C", stock: "D", price: "E" } as const;
export const MASTER_LAST_COLUMN = "E";

/** The order table: codes in H, quantities in I, answers from J (or from I when there is no Jumlah). */
export const ORDER_CODE_HEADER = "Kode Part";
export const ORDER_QTY_HEADER = "Jumlah";
/** The names table (column N): look-ups by name, answers from O. */
export const NAME_HEADER = "Nama Part";
/** The check table (column Q): codes that may be missing from the master, answers from R. */
export const CHECK_HEADER = "Kode Dicek";
/** What a code missing from the master gives (XLOOKUP's if_not_found). */
export const NOT_FOUND_TEXT = "Tidak ada";

export const MIN_PARTS = 8;
export const MAX_PARTS = 12;
export const MIN_ORDERS = 5;
export const MAX_ORDERS = 7;

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

export interface Part {
  code: string;
  name: string;
  category: string;
  stock: number;
  price: number;
}

export interface Order {
  code: string;
  qty: number;
}

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }, valueCheck];
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
export const usesAnyOf = (...functions: string[]): Check => ({ name: "uses_any_function", functions });
/** The row's own lookup value (`H2` down the order table), `$` or not: a code typed into the formula fails. */
export const usesKey = (ref: string): Check => ({ name: "uses_reference", ref, anyDollar: true });
/** The reference exactly as declared, `$` included (`$H2`: the column must be locked, the mixed reference is the lesson). */
export const usesReference = (ref: string): Check => ({ name: "uses_reference", ref });
/** Any lookup accepted where the question does not teach one: XLOOKUP, VLOOKUP, or INDEX with MATCH. */
export const ANY_LOOKUP = ["XLOOKUP", "VLOOKUP", "INDEX"] as const;
/** A lookup that can return a column left of the key: XLOOKUP, or INDEX with MATCH. */
export const LEFT_LOOKUP = ["XLOOKUP", "INDEX"] as const;

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

const priceStep = 500;

/**
 * The master in draw order: m, then the parts (a shuffled pick of the
 * scenario's), their codes (distinct 3-digit numbers, shuffled, so the master
 * is never sorted by code), then per part stock and price.
 */
export function drawMaster(random: Random, scenario: CariScenario): Part[] {
  const m = random.int(MIN_PARTS, MAX_PARTS);
  const picked = random.shuffle(scenario.parts).slice(0, m);
  const numbers = new Set<number>();
  while (numbers.size < m) numbers.add(random.int(101, 989));
  const codes = random.shuffle([...numbers]).map((n) => `${scenario.codePrefix}-${n}`);
  return picked.map((part, i) => ({
    code: codes[i],
    name: part.name,
    category: scenario.categories[part.category],
    stock: random.int(scenario.stock.min, scenario.stock.max),
    price: Math.round(random.int(scenario.price.min, scenario.price.max) / priceStep) * priceStep || priceStep,
  }));
}

/** k orders (k = 5–7): distinct master codes in random order, each with a Jumlah of 1–40. */
export function drawOrders(random: Random, master: readonly Part[]): Order[] {
  const k = Math.min(master.length, random.int(MIN_ORDERS, MAX_ORDERS));
  return random.shuffle(master).slice(0, k).map((part) => ({ code: part.code, qty: random.int(1, 40) }));
}

/** j names (j = 4–5) of master parts, distinct, in random order. */
export function drawNames(random: Random, master: readonly Part[]): string[] {
  return random.shuffle(master).slice(0, random.int(4, 5)).map((part) => part.name);
}

/**
 * c codes to check (c = 5–6): master codes plus 1–2 codes of the same form
 * that are not in the master, shuffled.
 */
export function drawCheckCodes(random: Random, master: readonly Part[], scenario: CariScenario): string[] {
  const c = random.int(5, 6);
  const missing = random.int(1, 2);
  const taken = new Set(master.map((part) => part.code));
  const absent: string[] = [];
  while (absent.length < missing) {
    const code = `${scenario.codePrefix}-${random.int(101, 989)}`;
    if (!taken.has(code)) {
      taken.add(code);
      absent.push(code);
    }
  }
  const present = random.shuffle(master).slice(0, c - missing).map((part) => part.code);
  return random.shuffle([...present, ...absent]);
}

const masterValues = (part: Part): ExamCellValue[] => [part.code, part.name, part.category, part.stock, part.price];

/** A lookup table: its header and values down one column from row 2, more given columns, the answer headers to its right in row 1. */
export interface LookupTable {
  column: string;
  header: string;
  values: readonly ExamCellValue[];
  /** Given columns right of `column` (Jumlah): header and values. */
  given?: readonly { header: string; values: readonly ExamCellValue[] }[];
  answerHeaders: readonly string[];
}

export const columnNumber = (letters: string) => [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
export const columnLetter = (n: number): string => (n <= 0 ? "" : columnLetter(Math.floor((n - 1) / 26)) + String.fromCharCode(65 + ((n - 1) % 26)));
export const offsetColumn = (letters: string, by: number) => columnLetter(columnNumber(letters) + by);

/** Data: the master A1:E{m+1}, then each lookup table. */
export function dataCells(master: readonly Part[], tables: readonly LookupTable[]): Record<string, ExamCellValue> {
  const data: Record<string, ExamCellValue> = {};
  MASTER_HEADERS.forEach((header, c) => (data[`${columnLetter(c + 1)}1`] = header));
  master.forEach((part, i) => masterValues(part).forEach((value, c) => (data[`${columnLetter(c + 1)}${i + 2}`] = value)));
  for (const table of tables) {
    let column = table.column;
    data[`${column}1`] = table.header;
    table.values.forEach((value, r) => (data[`${column}${r + 2}`] = value));
    for (const given of table.given ?? []) {
      column = offsetColumn(column, 1);
      data[`${column}1`] = given.header;
      given.values.forEach((value, r) => (data[`${column}${r + 2}`] = value));
    }
    table.answerHeaders.forEach((header, c) => (data[`${offsetColumn(column, 1 + c)}1`] = header));
  }
  return data;
}

/** `{ J2: f(rows[0]), J3: … }`: one key per table row in column `letter`. */
export function columnKey<T>(letter: string, rows: readonly T[], value: (row: T) => ExamCellValue): Record<string, ExamCellValue> {
  return Object.fromEntries(rows.map((row, i) => [`${letter}${i + 2}`, value(row)]));
}

/** The master part with `code` (exact, case-insensitive as Excel's lookups). */
export const partByCode = (master: readonly Part[], code: string) => master.find((p) => p.code.toUpperCase() === code.toUpperCase());
export const partByName = (master: readonly Part[], name: string) => master.find((p) => p.name.toUpperCase() === name.toUpperCase());

/** The exam: Instructions (title, scenario with `where` and `extra`, the prompts on B6…, the Finish line after them) and Data. */
export function examOf(
  title: string,
  scenario: CariScenario,
  master: readonly Part[],
  where: string,
  extra: string,
  data: Record<string, ExamCellValue>,
  questions: ExamQuestion[],
): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]:
      `${scenario.story}\n` +
      `Daftar ${master.length} part ada di sheet "Data" (A1:${MASTER_LAST_COLUMN}${master.length + 1}); ${where} ${extra}` +
      "Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.",
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return { cells: { [INSTRUCTIONS_SHEET]: instructions, [DATA_SHEET]: data }, questions };
}

/** "Data part ada di baris 2 sampai 13." — every prompt names the master's rows before its closing sentence. */
export const dataRows = (master: readonly Part[]) => `Data part ada di baris 2 sampai ${master.length + 1}.`;

// ---------------------------------------------------------------------------
// Approximate match: what VLOOKUP without FALSE (or MATCH without 0) returns.

/**
 * The index an approximate-match lookup lands on in `values` for `x`, as the
 * binary search Excel runs on a range it assumes sorted ascending: probe the
 * middle (`floor` or `ceil` of the two ends), go right while the probed value
 * is ≤ `x` (≥ `x` in `descending` mode, MATCH with -1), return the last index left of the stop, or −1 (#N/A) when every
 * probe was greater. Text compares case-insensitively; Level 4 codes share one
 * prefix and three digits, so their order is plain character order.
 */
export function approximateIndex(values: readonly string[], x: string, middle: "floor" | "ceil" | "descending" = "floor"): number {
  const key = x.toUpperCase();
  let lo = 0;
  let hi = values.length - 1;
  while (lo <= hi) {
    const mid = middle === "ceil" ? Math.ceil((lo + hi) / 2) : Math.floor((lo + hi) / 2);
    const probe = values[mid].toUpperCase();
    // `descending`: MATCH(…,-1) assumes the range sorted descending and goes right while the probe is ≥ `x`.
    if (middle === "descending" ? probe >= key : probe <= key) lo = mid + 1;
    else hi = mid - 1;
  }
  return hi;
}

/** The approximate searches an `approximate` outcome must all miss: VLOOKUP / MATCH(…,1) with either middle, and MATCH(…,-1). */
export const APPROXIMATE_MODES = ["floor", "ceil", "descending"] as const;

/** Draws of an exam before one covering every outcome is kept (`drawCovering`). */
export const MAX_COVER_DRAWS = 1000;

/**
 * What a question's keys must show in every exam:
 * - `varied`: the keys are not all equal, so one code typed into the formula
 *   and copied down cannot give every answer;
 * - `approximate` (`ApproximateOutcome`);
 * - `notFound` (`NotFoundOutcome`).
 */
export type Outcome = "varied" | ApproximateOutcome | NotFoundOutcome;

/**
 * `approximate`: the key computed with an approximate-match lookup (VLOOKUP
 * without `FALSE`, MATCH without `0` or with `-1`; `approximateIndex`, every `APPROXIMATE_MODES`)
 * differs from the exact key in at least one cell, so leaving out the exact
 * match cannot pass. `keys` recomputes the question's key from the exam's
 * Data with the master row a lookup lands on (`row` → index, −1 for #N/A).
 */
export interface ApproximateOutcome {
  kind: "approximate";
  keys: (exam: GeneratedExam, row: (codes: readonly string[], x: string) => number) => Readonly<Record<string, ExamCellValue | null>>;
}

/** `notFound`: at least one key is the not-found value (a code missing from the master). */
export interface NotFoundOutcome {
  kind: "notFound";
  value: ExamCellValue;
}

/** Per question, every outcome its keys must show. */
export type Outcomes = readonly (readonly Outcome[])[];

export const outcomeName = (outcome: Outcome) => (typeof outcome === "string" ? outcome : outcome.kind);

/** Whether `key` (of a question of `exam`) shows `outcome`. */
export function showsOutcome(key: Readonly<Record<string, ExamCellValue>>, outcome: Outcome, exam?: GeneratedExam): boolean {
  const values = Object.values(key);
  if (outcome === "varied") return new Set(values).size > 1;
  if (outcome.kind === "notFound") return values.includes(outcome.value);
  if (exam === undefined) return false;
  return APPROXIMATE_MODES.every((middle) => {
    const approximate = outcome.keys(exam, (codes, x) => approximateIndex(codes, x, middle));
    return Object.entries(key).some(([ref, value]) => approximate[ref] !== value);
  });
}

/** Whether every question's keys show each of its expected outcomes. */
export function coversOutcomes(exam: GeneratedExam, outcomes: Outcomes): boolean {
  return exam.questions.every((question, i) => (outcomes[i] ?? []).every((outcome) => showsOutcome(question.key, outcome, exam)));
}

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * the exam shows every outcome of every question, at most `MAX_COVER_DRAWS`
 * times; the last draw is kept if none does (never seen over the tested seeds).
 */
export function drawCovering(outcomes: Outcomes, build: () => GeneratedExam): GeneratedExam {
  let exam = build();
  for (let draw = 1; draw < MAX_COVER_DRAWS && !coversOutcomes(exam, outcomes); draw++) exam = build();
  return exam;
}

// ---------------------------------------------------------------------------
// Reading a generated exam back (outcomes and tests recompute from Data).

/** The master of a generated Data sheet (A2:E…). */
export function masterIn(exam: GeneratedExam): Part[] {
  const data = exam.cells[DATA_SHEET];
  const rows: Part[] = [];
  for (let r = 2; data[`A${r}`] !== undefined; r++) {
    rows.push({
      code: data[`A${r}`] as string,
      name: data[`B${r}`] as string,
      category: data[`C${r}`] as string,
      stock: data[`D${r}`] as number,
      price: data[`E${r}`] as number,
    });
  }
  return rows;
}

/** The values down `column` from row 2 of a generated Data sheet. */
export function columnIn(exam: GeneratedExam, column: string): ExamCellValue[] {
  const data = exam.cells[DATA_SHEET];
  const values: ExamCellValue[] = [];
  for (let r = 2; data[`${column}${r}`] !== undefined; r++) values.push(data[`${column}${r}`]);
  return values;
}

/**
 * `approximate` for a question that looks a code of `lookupColumn` up in the
 * master and writes `value(part, row)` in `answerColumn` (`row` is the lookup
 * table row, 0-based, for Jumlah); a code that lands on no row gives `null` (#N/A).
 */
export function approximateBy(lookupColumn: string, answerColumn: string, value: (part: Part, row: number, exam: GeneratedExam) => ExamCellValue): ApproximateOutcome {
  return {
    kind: "approximate",
    keys: (exam, row) => {
      const master = masterIn(exam);
      const codes = master.map((part) => part.code);
      return Object.fromEntries(
        columnIn(exam, lookupColumn).map((x, i) => {
          const index = row(codes, String(x));
          return [`${answerColumn}${i + 2}`, index < 0 ? null : value(master[index], i, exam)];
        }),
      );
    },
  };
}

/** `approximate` for a MATCH question: the position (1-based) an approximate MATCH returns. */
export function approximatePosition(lookupColumn: string, answerColumn: string): ApproximateOutcome {
  return {
    kind: "approximate",
    keys: (exam, row) => {
      const codes = masterIn(exam).map((part) => part.code);
      return Object.fromEntries(
        columnIn(exam, lookupColumn).map((x, i) => {
          const index = row(codes, String(x));
          return [`${answerColumn}${i + 2}`, index < 0 ? null : index + 1];
        }),
      );
    },
  };
}
