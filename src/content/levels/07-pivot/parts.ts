import { KEY_TOLERANCE, type Check, type PivotAggregation, type PivotSpec } from "@/core/content/checks";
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
import type { PivotScenario } from "./scenarios";

/**
 * What every Level 7 item shares: the batch log draw, the PivotTable a
 * question names (by its fields), the keys (the cells a PivotTable shows,
 * computed as Excel summarizes), the checks, the Tips and the Instructions
 * layout. Draw order is part of the content: changing it changes every exam
 * (bump contentVersion).
 *
 * A pivot question's answer range is the cell the prompt asks the
 * PivotTable to start at (`PIVOT_ANCHOR`), its key is empty and its expected
 * values live in `pivot_values` (the grader finds the PivotTable by its
 * fields, wherever it was made).
 */

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

/** Where every prompt asks the PivotTable to start (Existing Worksheet → Location). */
export const PIVOT_ANCHOR = "H3";

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

// ---------------------------------------------------------------------------
// The batch log

export const LOG_HEADERS = ["Kode Batch", "Mesin", "Produk", "Shift", "Jumlah", "Cacat"] as const;
export type LogField = (typeof LOG_HEADERS)[number];
export const SHIFTS = ["Pagi", "Siang", "Malam"] as const;

export interface LogRow {
  code: string;
  machine: string;
  product: string;
  shift: string;
  qty: number;
  rejects: number;
}

/** A row's value of a log field. */
export function fieldOf(row: LogRow, field: LogField): string | number {
  switch (field) {
    case "Kode Batch":
      return row.code;
    case "Mesin":
      return row.machine;
    case "Produk":
      return row.product;
    case "Shift":
      return row.shift;
    case "Jumlah":
      return row.qty;
    case "Cacat":
      return row.rejects;
  }
}

/** `count` distinct integers in [min, max], in random order. */
export function distinctInts(random: Random, min: number, max: number, count: number): number[] {
  const seen = new Set<number>();
  while (seen.size < count) seen.add(random.int(min, max));
  return random.shuffle([...seen]);
}

/**
 * A log of n batches (n in [minRows, maxRows]): distinct codes, `machineCount`
 * machines and `productCount` products of the scenario each used at least
 * once, every shift used at least once, distinct Jumlah and Cacat.
 */
export function drawLog(random: Random, scenario: PivotScenario, { minRows = 14, maxRows = 20, machineCount = random.int(3, 4), productCount = random.int(3, 4) } = {}): LogRow[] {
  const n = random.int(minRows, maxRows);
  const machines = random.shuffle(scenario.machines).slice(0, machineCount);
  const products = random.shuffle(scenario.products).slice(0, productCount);
  const numbers = distinctInts(random, 100, 9999, n);
  const qty = distinctInts(random, scenario.qty.min, scenario.qty.max, n);
  const rejects = distinctInts(random, scenario.rejects.min, scenario.rejects.max, n);
  const covering = <T>(values: readonly T[]) => random.shuffle(Array.from({ length: n }, (_, i) => (i < values.length ? values[i] : random.pick(values))));
  const machineOf = covering(machines);
  const productOf = covering(products);
  const shiftOf = covering(SHIFTS);
  return Array.from({ length: n }, (_, i) => ({
    code: `${scenario.codePrefix}-${String(numbers[i]).padStart(4, "0")}`,
    machine: machineOf[i],
    product: productOf[i],
    shift: shiftOf[i],
    qty: qty[i],
    rejects: rejects[i],
  }));
}

export const logRow = (row: LogRow): ExamCellValue[] => [row.code, row.machine, row.product, row.shift, row.qty, row.rejects];

// ---------------------------------------------------------------------------
// Data and Instructions

export const columnLetter = (n: number): string => (n <= 0 ? "" : columnLetter(Math.floor((n - 1) / 26)) + String.fromCharCode(65 + ((n - 1) % 26)));
export const columnNumber = (letters: string) => [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
export const offsetColumn = (letters: string, by: number) => columnLetter(columnNumber(letters) + by);

/** Data cells of a table: `headers` in row 1 from `column`, `rows` from row 2. */
export function tableCells(column: string, headers: readonly string[], rows: readonly (readonly ExamCellValue[])[]): Record<string, ExamCellValue> {
  const cells: Record<string, ExamCellValue> = {};
  headers.forEach((header, c) => (cells[`${offsetColumn(column, c)}1`] = header));
  rows.forEach((row, r) => row.forEach((value, c) => (cells[`${offsetColumn(column, c)}${r + 2}`] = value)));
  return cells;
}

/** The parameter cell of an item: its label in N2, its value in O2 (clear of every PivotTable at H3). */
export const PARAM_LABEL_CELL = "N2";
export const PARAM_CELL = "O2";
export const paramCells = (label: string, value: ExamCellValue): Record<string, ExamCellValue> => ({ [PARAM_LABEL_CELL]: label, [PARAM_CELL]: value });

/** "Data produksi ada di baris 2 sampai 15." — every prompt names the data's last row before its closing sentence. */
export const dataRows = (n: number) => `Data produksi ada di baris 2 sampai ${n + 1}.`;

/** The opening of a prompt that makes the PivotTable: source range and where it starts. */
export const makePivot = (n: number) =>
  `Buat PivotTable dari A1:F${n + 1} lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel ${PIVOT_ANCHOR} di sheet ini.`;

/** The exam: Instructions (title, scenario with `where`, the prompts on B6…, the Finish line after them) and Data. */
export function examOf(title: string, scenario: PivotScenario, where: string, data: Record<string, ExamCellValue>, questions: ExamQuestion[]): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]: `${scenario.story}\n${where} Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.`,
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return { cells: { [INSTRUCTIONS_SHEET]: instructions, [DATA_SHEET]: data }, questions };
}

/** Draws of an exam before one is kept. */
export const MAX_DRAWS = 1000;

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * it does not refuse the draw (`null`) and every `pivot_values` check has
 * varied keys (`variedPivotKeys`), at most `MAX_DRAWS` times; then it throws.
 */
export function drawVaried(build: () => GeneratedExam | null): GeneratedExam {
  for (let draw = 0; draw < MAX_DRAWS; draw++) {
    const exam = build();
    if (exam !== null && exam.questions.every((question) => question.checks.every((check) => check.name !== "pivot_values" || variedPivotKeys(check.expected)))) return exam;
  }
  throw new Error(`No exam in ${MAX_DRAWS} draws`);
}

/** Two cells or more, not all one value: one number typed everywhere cannot pass. */
export const variedPivotKeys = (expected: readonly { value: number }[]) => expected.length >= 2 && new Set(expected.map((cell) => cell.value)).size > 1;

// ---------------------------------------------------------------------------
// PivotTables and their keys

/** A PivotTable named by its fields (`pivot` of every pivot check). */
export function pivotSpec({
  rows,
  columns = [],
  filters = [],
  values,
}: {
  rows: LogField[];
  columns?: LogField[];
  filters?: LogField[];
  values: { field: LogField; aggregation: PivotAggregation }[];
}): PivotSpec {
  return { rows: [...rows], columns: [...columns], filters: [...filters], values: values.map((value) => ({ ...value })) };
}

/** How Excel summarizes a non-empty group (Sum, Count, Average). */
export function summarize(values: readonly number[], aggregation: PivotAggregation): number {
  if (aggregation === "count") return values.length;
  const sum = values.reduce((total, value) => total + value, 0);
  return aggregation === "sum" ? sum : sum / values.length;
}

/** Excel's A to Z for the item labels of this level (case-insensitive, `modernScenarioSchema` names). */
export const byLabel = (a: string, b: string) => (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0);

export interface PivotCellKey {
  row: string;
  column?: string;
  data?: number;
  value: number;
}

/**
 * The cells a PivotTable of `spec` shows over `rows` (already filtered as
 * the question filters them): per row item (A to Z) and column item, each
 * Values field summarized; combinations without data stay empty (no key).
 */
export function pivotKey(rows: readonly LogRow[], spec: PivotSpec): PivotCellKey[] {
  const rowField = spec.rows[0] as LogField;
  const colField = spec.columns[0] as LogField | undefined;
  const items = (field: LogField, of: readonly LogRow[]) => [...new Set(of.map((row) => String(fieldOf(row, field))))].sort(byLabel);
  const out: PivotCellKey[] = [];
  for (const rowItem of items(rowField, rows)) {
    const inRow = rows.filter((row) => String(fieldOf(row, rowField)) === rowItem);
    const groups = colField === undefined ? [{ column: undefined, of: inRow }] : items(colField, rows).map((column) => ({ column, of: inRow.filter((row) => String(fieldOf(row, colField)) === column) }));
    for (const { column, of } of groups) {
      if (of.length === 0) continue;
      spec.values.forEach((value, data) => {
        const cell: PivotCellKey = { row: rowItem, value: summarize(of.map((row) => fieldOf(row, value.field as LogField) as number), value.aggregation) };
        if (column !== undefined) cell.column = column;
        if (spec.values.length > 1) cell.data = data;
        out.push(cell);
      });
    }
  }
  return out;
}

export const pivotPresent = (pivot: PivotSpec, areas?: ("rows" | "columns" | "filters" | "values")[]): Check =>
  areas === undefined ? { name: "pivot_present", pivot } : { name: "pivot_present", pivot, areas };
export const pivotValues = (pivot: PivotSpec, expected: PivotCellKey[]): Check => ({ name: "pivot_values", pivot, tolerance: KEY_TOLERANCE, expected });
export const pivotFilter = (pivot: PivotSpec, field: LogField, item: string, via: "filter" | "slicer"): Check => ({ name: "pivot_filter", pivot, field, item, via });
export const pivotChart = (pivot: PivotSpec): Check => ({ name: "pivotchart_present", pivot, chart: "clustered_column" });
export const slicerPresent = (pivot: PivotSpec, field: LogField): Check => ({ name: "slicer_present", pivot, field });

/** The fields of a pivot question every item writes: Data sheet, the anchor, an empty key. */
export const PIVOT_ANSWER = { sheet: DATA_SHEET, range: PIVOT_ANCHOR, key: {} } as const;

/** The aggregation names a prompt uses (Value Field Settings). */
export const AGGREGATION_LABEL: Readonly<Record<PivotAggregation, string>> = { sum: "Sum", count: "Count", average: "Average" };

// ---------------------------------------------------------------------------
// Tips (one id, one content across the level)

export const TIPS = {
  pivotBasic: {
    id: "l07-pivot-dasar",
    title: "PivotTable: ringkasan tanpa rumus",
    body:
      "Klik satu sel di data, lalu Insert → PivotTable. Pilih Existing Worksheet dan klik sel tujuannya. Setelah itu tinggal seret field ke area Rows dan Values; Excel menjumlahkan sendiri per item. Pintasannya: tekan Alt, N, lalu V.",
    shortcuts: [],
  },
  refresh: {
    id: "l07-pivot-refresh",
    title: "Data berubah? Refresh PivotTable",
    body:
      "PivotTable tidak ikut berubah otomatis saat data sumber diubah. Klik kanan PivotTable → Refresh, atau tekan Alt+F5. Kalau ada baris baru di bawah data, ubah dulu range-nya lewat Change Data Source.",
    shortcuts: ["Alt+F5"],
  },
  columns: {
    id: "l07-pivot-columns",
    title: "Columns: item jadi judul kolom",
    body:
      "Field di Rows menjadi label baris, field di Columns menjadi judul kolom. Hasilnya tabel silang, misalnya mesin per shift, lengkap dengan Grand Total di kanan dan bawah.",
    shortcuts: [],
  },
  filters: {
    id: "l07-pivot-filters",
    title: "Filters: saring seluruh PivotTable",
    body:
      "Field di area Filters muncul di atas PivotTable sebagai daftar pilihan. Klik panah di sebelahnya, pilih satu item, lalu OK. Semua angka di PivotTable ikut dihitung ulang hanya untuk item itu.",
    shortcuts: [],
  },
  valueSettings: {
    id: "l07-value-field-settings",
    title: "Value Field Settings: Sum, Count, Average",
    body:
      "Klik panah field di area Values → Value Field Settings → Summarize value field by. Sum menjumlahkan, Count menghitung banyak baris, Average merata-rata. Field teks seperti kode batch otomatis jadi Count.",
    shortcuts: [],
  },
  twoValues: {
    id: "l07-dua-values",
    title: "Dua field di Values",
    body:
      "Area Values boleh berisi lebih dari satu field. Masing-masing jadi satu kolom dengan pengaturannya sendiri, jadi satu PivotTable bisa menampilkan banyak batch dan rata-rata cacat sekaligus.",
    shortcuts: [],
  },
  pivotChart: {
    id: "l07-pivotchart",
    title: "PivotChart ikut PivotTable-nya",
    body:
      "Klik di dalam PivotTable → PivotTable Analyze → PivotChart → Column → Clustered Column. Grafiknya tersambung ke PivotTable: saring PivotTable, grafiknya ikut berubah.",
    shortcuts: [],
  },
  chartCheck: {
    id: "l07-pivotchart-cek",
    title: "Cek angka sebelum membuat grafik",
    body:
      "PivotChart menggambar apa pun yang ada di PivotTable. Pastikan field dan agregasinya sudah benar dulu, baru buat grafiknya; mengubah PivotTable sesudahnya juga mengubah grafiknya.",
    shortcuts: [],
  },
  slicer: {
    id: "l07-slicer",
    title: "Slicer: tombol filter yang kelihatan",
    body:
      "Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer, centang field-nya, OK. Klik satu tombol untuk menyaring; tombol Clear Filter di pojok mengembalikan semua item.",
    shortcuts: [],
  },
  slicerPick: {
    id: "l07-slicer-pilih",
    title: "Slicer: pilih satu item, angka ikut tersaring",
    body:
      "Item yang dipilih di Slicer menyaring PivotTable yang tersambung. Untuk memilih beberapa item sekaligus, tahan Ctrl sambil klik; untuk satu item saja, klik langsung tombolnya.",
    shortcuts: [],
  },
} as const satisfies Record<string, Tip>;
