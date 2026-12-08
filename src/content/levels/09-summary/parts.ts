import { KEY_TOLERANCE, type Check, type ConditionalRule } from "@/core/content/checks";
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
import type { SummaryScenario } from "./scenarios";

/**
 * What every Level 9 item shares: the daily production log draw (Data
 * A1:F{n+1}: Tanggal, Mesin, Output, Target, Downtime (menit), Periode),
 * the keys (computed as Excel computes them), the checks, the Tips and the
 * Instructions layout. Answers live from column H. Draw order is part of the
 * content: changing it changes every exam (bump contentVersion).
 *
 * Tanggal is a text label (`Tgl 3`), not a date serial: Excel takes a text
 * column as the chart's categories (a column of numbers would become a second
 * series), and `SUMIFS` matches it exactly in every locale.
 *
 * A chart or conditional formatting question (`chart_present`,
 * `conditional_format`) is graded on the workbook object, like Level 7's
 * PivotTable questions: its range is one anchor cell (the first cell of the
 * range it is about) and its key is empty.
 */

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

// ---------------------------------------------------------------------------
// The production log

export const LOG_HEADERS = ["Tanggal", "Mesin", "Output", "Target", "Downtime (menit)", "Periode"] as const;
export const BEFORE = "Sebelum";
export const AFTER = "Sesudah";

export interface LogRow {
  date: string;
  machine: string;
  output: number;
  target: number;
  downtime: number;
  period: string;
}

/** The log sizes an item draws from: [days, machines] (rows = days × machines, 14–20). */
export type LogSize = readonly [days: number, machines: number];
export const LOG_SIZES: readonly LogSize[] = [
  [5, 3],
  [6, 3],
  [4, 4],
  [5, 4],
];

/** `Tgl 3`: the date label of day `day` of the month. */
export const dateLabel = (day: number) => `Tgl ${day}`;

/**
 * A log of `days` consecutive days × `machines` machines of the scenario (each
 * machine once per day, in the same order every day). The first ⌊days/2⌋ days
 * are `Sebelum` the kaizen, the rest `Sesudah`: output drawn from the upper
 * part of the scenario's range and downtime from the lower half after it.
 * Target is one round number per machine.
 */
export function drawLog(random: Random, scenario: SummaryScenario, [days, machineCount]: LogSize): LogRow[] {
  const start = random.int(2, 20);
  const machines = random.shuffle(scenario.machines).slice(0, machineCount);
  const { min, max } = scenario.output;
  const span = max - min;
  const shift = Math.round(span * 0.15);
  const targets = machines.map(() => Math.round(random.int(min + Math.round(span * 0.4), min + Math.round(span * 0.7)) / 10) * 10);
  const middle = Math.round((scenario.downtime.min + scenario.downtime.max) / 2);
  const rows: LogRow[] = [];
  for (let d = 0; d < days; d++) {
    const after = d >= Math.floor(days / 2);
    machines.forEach((machine, m) =>
      rows.push({
        date: dateLabel(start + d),
        machine,
        output: after ? random.int(min + shift, max) : random.int(min, max - shift),
        target: targets[m],
        downtime: after ? random.int(scenario.downtime.min, middle) : random.int(middle, scenario.downtime.max),
        period: after ? AFTER : BEFORE,
      }),
    );
  }
  return rows;
}

export const logRow = (row: LogRow): ExamCellValue[] => [row.date, row.machine, row.output, row.target, row.downtime, row.period];

// ---------------------------------------------------------------------------
// Keys (as Excel computes them)

export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
export const average = (values: readonly number[]) => sum(values) / values.length;
export const totalOutput = (rows: readonly LogRow[]) => sum(rows.map((row) => row.output));
export const totalTarget = (rows: readonly LogRow[]) => sum(rows.map((row) => row.target));
export const inPeriod = (rows: readonly LogRow[], period: string) => rows.filter((row) => row.period === period);
/** The dates in log order, each once. */
export const datesOf = (rows: readonly LogRow[]) => [...new Set(rows.map((row) => row.date))];
/** The machines in log order, each once. */
export const machinesOf = (rows: readonly LogRow[]) => [...new Set(rows.map((row) => row.machine))];
/** `SUMIFS(C, A, date)` per date. */
export const outputByDate = (rows: readonly LogRow[]) => datesOf(rows).map((date) => sum(rows.filter((row) => row.date === date).map((row) => row.output)));
/** `SUMIFS(E, B, machine)` per machine (log order). */
export const downtimeByMachine = (rows: readonly LogRow[]) => machinesOf(rows).map((machine) => ({ machine, total: sum(rows.filter((row) => row.machine === machine).map((row) => row.downtime)) }));
/** The `count` largest totals (`LARGE(…, 1…count)`) with their machines; `null` when two totals tie (the draw is refused). */
export function topDowntime(rows: readonly LogRow[], count: number): { machine: string; total: number }[] | null {
  const totals = downtimeByMachine(rows);
  if (new Set(totals.map((t) => t.total)).size !== totals.length) return null;
  return [...totals].sort((a, b) => b.total - a.total).slice(0, count);
}

/**
 * A round threshold (a multiple of 10) for "Output less than": no output
 * equals it and between a quarter and three quarters of the outputs are
 * below it; `null` when the draw has none.
 */
export function outputThreshold(random: Random, rows: readonly LogRow[]): number | null {
  const outputs = rows.map((row) => row.output).sort((a, b) => a - b);
  const n = outputs.length;
  const candidates: number[] = [];
  for (let t = Math.ceil(outputs[0] / 10) * 10; t <= outputs[n - 1]; t += 10) {
    const below = outputs.filter((value) => value < t).length;
    if (!outputs.includes(t) && below >= Math.ceil(n / 4) && below <= Math.floor((3 * n) / 4)) candidates.push(t);
  }
  return candidates.length === 0 ? null : random.pick(candidates);
}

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

/** The log: Data A1:F{n+1}. */
export const logCells = (rows: readonly LogRow[]) => tableCells("A", LOG_HEADERS, rows.map(logRow));

/** Per row from `firstRow`, the key of `column` from `values`. */
export function columnKey(column: string, firstRow: number, values: readonly ExamCellValue[]): Record<string, ExamCellValue> {
  return Object.fromEntries(values.map((value, i) => [`${column}${firstRow + i}`, value]));
}

/** "Data produksi ada di baris 2 sampai 16." — every prompt names the data's last row. */
export const dataRows = (n: number) => `Data produksi ada di baris 2 sampai ${n + 1}.`;

/** The exam: Instructions (title, scenario with where the log is, the prompts on B6…, the Finish line) and Data. */
export const ANSWERS_FROM_H = "Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.";

export function examOf(title: string, scenario: SummaryScenario, n: number, data: Record<string, ExamCellValue>, questions: ExamQuestion[], answers = ANSWERS_FROM_H): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]: `${scenario.story}\nLog produksi harian ada di sheet "Data" (A1:F${n + 1}); Output dalam ${scenario.unit}, Downtime dalam menit. ${answers}`,
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return { cells: { [INSTRUCTIONS_SHEET]: instructions, [DATA_SHEET]: data }, questions };
}

/** Draws of an exam before one is kept. */
export const MAX_DRAWS = 1000;

/** Two keys or more, not all one value: one number typed everywhere cannot pass. */
export const variedKeys = (key: Readonly<Record<string, ExamCellValue>>) => {
  const values = Object.values(key);
  return values.length < 2 || new Set(values.map((value) => (typeof value === "string" ? value.toUpperCase() : value))).size > 1;
};

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * it does not refuse the draw (`null`) and every question's keys vary, at
 * most `MAX_DRAWS` times; then it throws.
 */
export function drawVaried(build: () => GeneratedExam | null): GeneratedExam {
  for (let draw = 0; draw < MAX_DRAWS; draw++) {
    const exam = build();
    if (exam !== null && exam.questions.every((question) => variedKeys(question.key))) return exam;
  }
  throw new Error(`No exam in ${MAX_DRAWS} draws`);
}

// ---------------------------------------------------------------------------
// Checks

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }];
/** A formula that refers to cells, with each of `functions`, and its value. */
export const cellChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, ...(functions.length > 0 ? [{ name: "uses_functions", functions } as Check] : []), valueCheck];
/** A formula that refers to cells, with at least one of `functions`, and its value. */
export const anyOfChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, { name: "uses_any_function", functions }, valueCheck];
/** The functions a lookup of a Top N name may use (`INDEX`+`MATCH`, `INDEX`+`XMATCH`, or `XLOOKUP`). */
export const LOOKUP_FUNCTIONS = ["XLOOKUP", "MATCH", "XMATCH"] as const;

/** A Line Chart whose series takes its values from Data!`values` and its labels from Data!`categories`. */
export const lineChart = (values: string, categories: string): Check => ({ name: "chart_present", chartType: "line", values: `${DATA_SHEET}!${values}`, categories: `${DATA_SHEET}!${categories}` });
export const conditionalFormat = (range: string, rule: ConditionalRule): Check => ({ name: "conditional_format", range, rule });

/** The fields of a chart or conditional formatting question: Data sheet, the anchor (first cell of its range), an empty key. */
export const objectAnswer = (anchor: string) => ({ sheet: DATA_SHEET, range: anchor, key: {} }) as const;

// ---------------------------------------------------------------------------
// Tips (one id, one content across the level)

export const TIPS = {
  sumTotal: {
    id: "l09-kpi-total",
    title: "`SUM` untuk angka KPI",
    body: "Total output dan total target cukup dengan `SUM` dari satu kolom penuh, dari baris 2 sampai baris data terakhir. Klik sel di bawah kolom angka lalu tekan Alt+= untuk AutoSum, tapi cek range-nya sebelum Enter.",
    shortcuts: ["Alt+="],
  },
  sumTarget: {
    id: "l09-kpi-target",
    title: "Target ikut dijumlah, bukan dirata-rata",
    body: "Target harian per mesin dijumlah sama seperti output, supaya keduanya bisa dibandingkan apel dengan apel. Pakai range yang barisnya sama dengan range output.",
    shortcuts: [],
  },
  percent: {
    id: "l09-persen-capaian",
    title: "% capaian: bagi, lalu format persen",
    body: "Persen capaian adalah output dibagi target, misalnya `=I2/I3`. Jangan dikali 100: hasil 0,97 tampil sebagai 97% setelah diformat dengan Ctrl+Shift+%.",
    shortcuts: ["Ctrl+Shift+%"],
  },
  averageifs: {
    id: "l09-averageifs-periode",
    title: "`AVERAGEIFS`: rata-rata per periode",
    body: "`AVERAGEIFS` merata-rata hanya baris yang cocok dengan kriteria, misalnya Periode = Sebelum. Ambil kriterianya dari sel judul (`I$1`) supaya satu rumus bisa disalin ke kolom Sesudah.",
    shortcuts: ["F4"],
  },
  sumifsPeriod: {
    id: "l09-sumifs-periode",
    title: "`SUMIFS`: total per periode",
    body: "`SUMIFS` menjumlah kolom Downtime untuk baris yang Periode-nya cocok. Range jumlah dan range kriteria harus sama panjang; kunci keduanya dengan `$` sebelum menyalin ke samping.",
    shortcuts: ["F4"],
  },
  difference: {
    id: "l09-selisih",
    title: "Selisih: sesudah dikurangi sebelum",
    body: "Selisih positif berarti angkanya naik, negatif berarti turun. Untuk downtime, selisih negatif justru kabar baik. Biasakan urutannya selalu sesudah dikurangi sebelum.",
    shortcuts: [],
  },
  percentChange: {
    id: "l09-persen-perubahan",
    title: "% perubahan: selisih dibagi angka awal",
    body: "% perubahan = (sesudah − sebelum) / sebelum. Pembaginya selalu angka sebelum. Pakai tanda kurung, lalu format persen dengan Ctrl+Shift+%.",
    shortcuts: ["Ctrl+Shift+%"],
  },
  large: {
    id: "l09-large-top-n",
    title: "`LARGE`: nilai terbesar ke-k",
    body: "`=LARGE(range, k)` mengambil nilai terbesar ke-k. Isi k dari sel peringkat di sebelahnya, lalu kunci range-nya dengan `$` supaya rumus bisa disalin ke bawah untuk Top 5.",
    shortcuts: ["F4"],
  },
  topName: {
    id: "l09-nama-top-n",
    title: "Nama untuk nilai Top N: `INDEX` + `MATCH` atau `XLOOKUP`",
    body: "Cari nilai hasil `LARGE` di kolom total, lalu ambil nama mesin di baris yang sama: `=INDEX($H$2:$H$9,MATCH(L2,$I$2:$I$9,0))` atau `=XLOOKUP(L2,$I$2:$I$9,$H$2:$H$9)`. Cara ini aman kalau tidak ada nilai kembar.",
    shortcuts: [],
  },
  sumifsDate: {
    id: "l09-sumifs-per-tanggal",
    title: "Total per tanggal sebelum membuat grafik",
    body: "Log produksi berisi beberapa mesin per tanggal. Jumlahkan dulu per tanggal dengan `SUMIFS`, baru grafiknya menunjukkan satu titik per hari.",
    shortcuts: [],
  },
  lineChart: {
    id: "l09-line-chart",
    title: "Line Chart untuk tren",
    body: "Blok tabelnya termasuk judul kolom, lalu Insert → Insert Line or Area Chart → Line. Kolom teks di kiri otomatis jadi label sumbu, kolom angka jadi garisnya.",
    shortcuts: [],
  },
  selectData: {
    id: "l09-select-data",
    title: "Select Data: cek range grafik",
    body: "Klik kanan grafik → Select Data. Di kiri ada seri dan range nilainya, di kanan label sumbu (Horizontal Axis Labels). Range yang salah bisa diperbaiki lewat Edit tanpa membuat grafik ulang.",
    shortcuts: [],
  },
  cfLessThan: {
    id: "l09-cf-less-than",
    title: "Highlight Cells Rules → Less Than",
    body: "Blok range angkanya, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than. Isi angka batasnya dan pilih warna. Sel yang nilainya di bawah batas langsung berwarna dan ikut berubah saat datanya berubah.",
    shortcuts: [],
  },
  dataBars: {
    id: "l09-data-bars",
    title: "Data Bars: grafik kecil di dalam sel",
    body: "Blok range angkanya, lalu Home → Conditional Formatting → Data Bars, pilih satu warna. Panjang batang mengikuti besar nilainya, jadi downtime terlama langsung kelihatan.",
    shortcuts: [],
  },
  manageRules: {
    id: "l09-cf-manage-rules",
    title: "Manage Rules: cek dan ubah aturan",
    body: "Home → Conditional Formatting → Manage Rules menampilkan semua aturan beserta range Applies to-nya. Dari sana aturan bisa diubah angkanya, range-nya, atau dihapus.",
    shortcuts: [],
  },
} as const satisfies Record<string, Tip>;
