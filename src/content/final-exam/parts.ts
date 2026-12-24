import { KEY_TOLERANCE, type Check, type ConditionalRule, type PivotSpec } from "@/core/content/checks";
import { DATA_SHEET, INSTRUCTIONS_CELLS, INSTRUCTIONS_SHEET, type ExamCellValue, type ExamQuestion, type GeneratedExam, type Tip } from "@/core/content/level-module";
import type { Random } from "@/core/content/random";
import { excelProper, excelTrim, messyCase, messySpaces } from "../levels/05-rapikan-data/parts";
import type { FinalExamScenario } from "./scenarios";

/**
 * What the Ujian Akhir is built from (7.4, plan › Rencana 7.4): the three
 * data sheets the exam file carries (`sourceSheets`) and the learner moves
 * to their own workbooks (any name, as Level 8), the keys computed as Excel
 * computes them, the checks, the Tips and the Instructions. Draw order is
 * part of the content: changing it changes every exam (bump contentVersion).
 *
 * - `Produksi` A1:F{n+1}: Tanggal, Kode Mesin, Produk, Output, Target, Periode
 *   (every machine once a day; the first ⌊days/2⌋ days `Sebelum`, the rest `Sesudah`; the Sesudah
 *   average Output is at least 1% above the Sebelum one, `improved`: a draw without it is refused).
 * - `Downtime` A1:D{d+1}: Tanggal, Kode Mesin, Penyebab, Durasi (menit) (each machine and each cause at least once).
 * - `Master Mesin` A1:C{k+1}: Kode Mesin, Nama Mesin (extra spaces, random case: question 1 cleans it), Lini;
 *   the machines of the attempt plus 1–2 others, shuffled.
 *
 * Tanggal is a text label (`Tgl 3`), as in Level 9: it is never a criterion here.
 */

export const PRODUKSI_SHEET = "Produksi";
export const DOWNTIME_SHEET = "Downtime";
export const MASTER_SHEET = "Master Mesin";
/** The exam's data sheets in tab order (after Instructions and Data). */
export const SOURCE_SHEETS = [PRODUKSI_SHEET, DOWNTIME_SHEET, MASTER_SHEET] as const;

/** The example file names the Instructions suggest; any name is accepted (checks carry no `file`). */
export const EXAMPLE_FILES: Readonly<Record<(typeof SOURCE_SHEETS)[number], string>> = {
  [PRODUKSI_SHEET]: "produksi.xlsx",
  [DOWNTIME_SHEET]: "downtime.xlsx",
  [MASTER_SHEET]: "master-mesin.xlsx",
};

export const PRODUKSI_HEADERS = ["Tanggal", "Kode Mesin", "Produk", "Output", "Target", "Periode"] as const;
export const DOWNTIME_HEADERS = ["Tanggal", "Kode Mesin", "Penyebab", "Durasi (menit)"] as const;
export const MASTER_HEADERS = ["Kode Mesin", "Nama Mesin", "Lini"] as const;
export const BEFORE = "Sebelum";
export const AFTER = "Sesudah";

export interface ProduksiRow {
  date: string;
  code: string;
  product: string;
  output: number;
  target: number;
  period: string;
}

export interface DowntimeRow {
  date: string;
  code: string;
  cause: string;
  minutes: number;
}

export interface MasterRow {
  code: string;
  /** As written in Master Mesin: extra spaces, random case. */
  messyName: string;
  /** The scenario's name: what `PROPER(TRIM(…))` gives back. */
  name: string;
  line: string;
}

/** One attempt's data: the machines of the report (Data A2:A{m+1}, by code) and the three logs. */
export interface Draw {
  /** The report's machines, in code order (A to Z). */
  codes: string[];
  produksi: ProduksiRow[];
  downtime: DowntimeRow[];
  master: MasterRow[];
}

/** `Tgl 3`: the date label of day `day` of the month. */
export const dateLabel = (day: number) => `Tgl ${day}`;

const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
/** Excel's A to Z for PivotTable item labels (case-insensitive). */
export const byLabel = (a: string, b: string) => (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0);

/**
 * One attempt's data: 4–6 machines over 4–5 days (Produksi n = 16–30 rows),
 * 12–16 downtime events over 3–4 causes, Master Mesin with 1–2 more machines.
 */
export function drawData(random: Random, scenario: FinalExamScenario): Draw {
  const machineCount = random.int(4, 6);
  const days = random.int(4, 5);
  const start = random.int(2, 20);
  const shuffled = random.shuffle(scenario.machines);
  const used = shuffled.slice(0, machineCount);
  const extra = shuffled.slice(machineCount, machineCount + Math.min(random.int(1, 2), shuffled.length - machineCount));
  const lineOf = new Map([...used, ...extra].map((machine) => [machine.code, random.pick(scenario.lines)]));

  const { min, max } = scenario.output;
  const span = max - min;
  const shift = Math.round(span * 0.15);
  const targets = used.map(() => Math.round(random.int(min + Math.round(span * 0.4), min + Math.round(span * 0.7)) / 10) * 10);
  const produksi: ProduksiRow[] = [];
  for (let d = 0; d < days; d++) {
    const after = d >= Math.floor(days / 2);
    used.forEach((machine, i) =>
      produksi.push({
        date: dateLabel(start + d),
        code: machine.code,
        product: random.pick(scenario.products),
        output: after ? random.int(min + shift, max) : random.int(min, max - shift),
        target: targets[i],
        period: after ? AFTER : BEFORE,
      }),
    );
  }

  const causes = random.shuffle(scenario.causes).slice(0, random.int(3, 4));
  const events = random.int(12, 16);
  const low = Math.ceil(scenario.downtime.min / 5);
  const high = Math.floor(scenario.downtime.max / 5);
  const raw = Array.from({ length: events }, (_, i) => ({
    day: random.int(0, days - 1),
    code: i < used.length ? used[i].code : random.pick(used).code,
    cause: i < causes.length ? causes[i] : random.pick(causes),
    minutes: random.int(low, high) * 5,
  }));
  // In date order, as a log is kept; events of one day keep their draw order.
  const downtime = raw
    .map((event, i) => ({ event, i }))
    .sort((a, b) => a.event.day - b.event.day || a.i - b.i)
    .map(({ event }) => ({ date: dateLabel(start + event.day), code: event.code, cause: event.cause, minutes: event.minutes }));

  const master = random.shuffle([...used, ...extra]).map((machine) => ({
    code: machine.code,
    messyName: messyCase(random, messySpaces(random, machine.name)),
    name: machine.name,
    line: lineOf.get(machine.code)!,
  }));

  return { codes: used.map((machine) => machine.code).sort(byCode), produksi, downtime, master };
}

// ---------------------------------------------------------------------------
// Keys (as Excel computes them)

export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
export const average = (values: readonly number[]) => sum(values) / values.length;

/** `PROPER(TRIM(name))` of each report machine, looked up in Master Mesin. */
export const cleanNames = (draw: Draw) => draw.codes.map((code) => excelProper(excelTrim(draw.master.find((row) => row.code === code)!.messyName)));
export const linesOf = (draw: Draw) => draw.codes.map((code) => draw.master.find((row) => row.code === code)!.line);
/** `SUMIFS(Produksi!D, Produksi!B, code)` per report machine. */
export const outputTotals = (draw: Draw) => draw.codes.map((code) => sum(draw.produksi.filter((row) => row.code === code).map((row) => row.output)));
/** `SUMIFS(Downtime!D, Downtime!B, code)` per report machine. */
export const downtimeTotals = (draw: Draw) => draw.codes.map((code) => sum(draw.downtime.filter((row) => row.code === code).map((row) => row.minutes)));
export const totalOutput = (draw: Draw) => sum(draw.produksi.map((row) => row.output));
export const totalTarget = (draw: Draw) => sum(draw.produksi.map((row) => row.target));
export const averageOutput = (draw: Draw, period: string) => average(draw.produksi.filter((row) => row.period === period).map((row) => row.output));

/** The Sesudah average beats the Sebelum one by at least this share (the setting fix worked: question 6 shows it). */
export const MIN_IMPROVEMENT = 0.01;
/** Whether the draw shows the improvement the scenario tells of: average Output Sesudah ≥ Sebelum × (1 + `MIN_IMPROVEMENT`). */
export const improved = (draw: Draw) => averageOutput(draw, AFTER) >= averageOutput(draw, BEFORE) * (1 + MIN_IMPROVEMENT);

/** The `count` largest downtime totals with their codes; `null` when two totals tie (the draw is refused). */
export function topDowntime(draw: Draw, count: number): { code: string; total: number }[] | null {
  const totals = downtimeTotals(draw).map((total, i) => ({ code: draw.codes[i], total }));
  if (new Set(totals.map((t) => t.total)).size !== totals.length) return null;
  return [...totals].sort((a, b) => b.total - a.total).slice(0, count);
}

/**
 * A round threshold (a multiple of 10) for "Total Downtime greater than": no
 * total equals it, and at least one total is above it and one is not; `null`
 * when the draw has none.
 */
export function downtimeThreshold(random: Random, totals: readonly number[]): number | null {
  const sorted = [...totals].sort((a, b) => a - b);
  const candidates: number[] = [];
  for (let t = Math.ceil(sorted[0] / 10) * 10; t < sorted[sorted.length - 1]; t += 10) {
    const above = sorted.filter((value) => value > t).length;
    if (!sorted.includes(t) && above >= 1 && above <= sorted.length - 1) candidates.push(t);
  }
  return candidates.length === 0 ? null : random.pick(candidates);
}

/** The PivotTable of question 4: Rows Penyebab, Sum of Durasi (menit). */
export const DOWNTIME_PIVOT: PivotSpec = { rows: ["Penyebab"], columns: [], filters: [], values: [{ field: "Durasi (menit)", aggregation: "sum" }] };

/** The `pivot_values` key of `DOWNTIME_PIVOT`: Sum of Durasi per cause, A to Z. */
export function causeTotals(draw: Draw): { row: string; value: number }[] {
  const causes = [...new Set(draw.downtime.map((row) => row.cause))].sort(byLabel);
  return causes.map((cause) => ({ row: cause, value: sum(draw.downtime.filter((row) => row.cause === cause).map((row) => row.minutes)) }));
}

// ---------------------------------------------------------------------------
// Sheets

export const columnLetter = (n: number): string => (n <= 0 ? "" : columnLetter(Math.floor((n - 1) / 26)) + String.fromCharCode(65 + ((n - 1) % 26)));
export const columnNumber = (letters: string) => [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
export const offsetColumn = (letters: string, by: number) => columnLetter(columnNumber(letters) + by);

/** Cells of a table: `headers` in row 1 from `column`, `rows` from row 2. */
export function tableCells(column: string, headers: readonly string[], rows: readonly (readonly ExamCellValue[])[]): Record<string, ExamCellValue> {
  const cells: Record<string, ExamCellValue> = {};
  headers.forEach((header, c) => (cells[`${offsetColumn(column, c)}1`] = header));
  rows.forEach((row, r) => row.forEach((value, c) => (cells[`${offsetColumn(column, c)}${r + 2}`] = value)));
  return cells;
}

/** Per row from `firstRow`, the key of `column` from `values`. */
export function columnKey(column: string, firstRow: number, values: readonly ExamCellValue[]): Record<string, ExamCellValue> {
  return Object.fromEntries(values.map((value, i) => [`${column}${firstRow + i}`, value]));
}

export const produksiCells = (rows: readonly ProduksiRow[]) => tableCells("A", PRODUKSI_HEADERS, rows.map((row) => [row.date, row.code, row.product, row.output, row.target, row.period]));
export const downtimeCells = (rows: readonly DowntimeRow[]) => tableCells("A", DOWNTIME_HEADERS, rows.map((row) => [row.date, row.code, row.cause, row.minutes]));
export const masterCells = (rows: readonly MasterRow[]) => tableCells("A", MASTER_HEADERS, rows.map((row) => [row.code, row.messyName, row.line]));

// ---------------------------------------------------------------------------
// Instructions

/** "File Produksi baris 2 sampai 21." — a prompt names the last row of every file it reads. */
export const rowsOf = (file: string, n: number) => `File ${file} baris 2 sampai ${n + 1}.`;

export const FINISH_LINE =
  "Kalau sudah selesai, simpan juga ketiga file data, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya. Saat waktu habis, Finish berjalan sendiri dan file dinilai apa adanya.";

/** The scenario line of Instructions!B4: the story, where the data is, the move step, the time limit. */
export function scenarioText(scenario: FinalExamScenario, draw: Draw): string {
  const [n, d, k] = [draw.produksi.length, draw.downtime.length, draw.master.length];
  return [
    `${scenario.story}`,
    `File ini berisi tiga sheet data dari ${scenario.plant}: "${PRODUKSI_SHEET}" (A1:F${n + 1}, Output dalam ${scenario.unit}; kolom Periode menandai hari sebelum dan sesudah perbaikan setting mesin), "${DOWNTIME_SHEET}" (A1:D${d + 1}, durasi dalam menit) dan "${MASTER_SHEET}" (A1:C${k + 1}).`,
    `Langkah pertama: pindahkan tiap sheet itu ke workbook sendiri. Klik kanan tab sheet → Move or Copy → To book: (new book) → OK (jangan centang Create a copy), lalu simpan workbook baru itu (Excel Workbook) di folder yang sama dengan file soal ini. Nama file bebas, misalnya ${EXAMPLE_FILES[PRODUKSI_SHEET]}, ${EXAMPLE_FILES[DOWNTIME_SHEET]} dan ${EXAMPLE_FILES[MASTER_SHEET]}; nama sheet jangan diubah. Biarkan ketiga file terbuka saat mengerjakan.`,
    `Semua jawaban ditulis di sheet Data dengan rumus yang membaca file-file itu. Waktumu 60 menit: sisa waktu tampil di status bar Excel. Ujian Akhir tanpa hint.`,
  ].join("\n");
}

export function examOf(scenario: FinalExamScenario, draw: Draw, data: Record<string, ExamCellValue>, questions: ExamQuestion[]): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `Ujian Akhir — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]: scenarioText(scenario, draw),
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return {
    cells: {
      [INSTRUCTIONS_SHEET]: instructions,
      [DATA_SHEET]: data,
      [PRODUKSI_SHEET]: produksiCells(draw.produksi),
      [DOWNTIME_SHEET]: downtimeCells(draw.downtime),
      [MASTER_SHEET]: masterCells(draw.master),
    },
    questions,
    sourceSheets: [...SOURCE_SHEETS],
  };
}

/** Draws of an exam before one is kept. */
export const MAX_DRAWS = 1000;

/** Two values or more, not all one value: one number typed everywhere cannot pass. */
export const varied = (values: readonly ExamCellValue[]) => values.length < 2 || new Set(values.map((value) => (typeof value === "string" ? value.toUpperCase() : value))).size > 1;

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * it does not refuse the draw (`null`) and every question's keys (and
 * `pivot_values` cells) vary, at most `MAX_DRAWS` times; then it throws.
 */
export function drawVaried(build: () => GeneratedExam | null): GeneratedExam {
  for (let draw = 0; draw < MAX_DRAWS; draw++) {
    const exam = build();
    if (
      exam !== null &&
      exam.questions.every(
        (question) =>
          varied(Object.values(question.key)) &&
          question.checks.every((check) => check.name !== "pivot_values" || (check.expected.length >= 2 && varied(check.expected.map((cell) => cell.value)))),
      )
    ) {
      return exam;
    }
  }
  throw new Error(`No exam in ${MAX_DRAWS} draws`);
}

// ---------------------------------------------------------------------------
// Checks

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }];
export const externalLink: Check = { name: "external_link" };
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
/** A formula that refers to cells, with each of `functions`, and its value. */
export const cellChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, ...(functions.length > 0 ? [usesFunctions(...functions)] : []), valueCheck];
/** A formula that refers to cells, with at least one of `functions`, and its value. */
export const anyOfChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, { name: "uses_any_function", functions }, valueCheck];
/** A formula that reads another workbook (any name), with each of `functions`, and its value (cached). */
export const linkChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, externalLink, ...(functions.length > 0 ? [usesFunctions(...functions)] : []), valueCheck];
/** The functions a lookup of a Top N code may use (`INDEX`+`MATCH`, `INDEX`+`XMATCH`, or `XLOOKUP`). */
export const LOOKUP_FUNCTIONS = ["XLOOKUP", "MATCH", "XMATCH"] as const;

export const pivotSourceExternal = (pivot: PivotSpec): Check => ({ name: "pivot_source_external", pivot });
export const pivotValues = (pivot: PivotSpec, expected: { row: string; value: number }[]): Check => ({ name: "pivot_values", pivot, tolerance: KEY_TOLERANCE, expected });
export const columnChart = (values: string, categories: string): Check => ({ name: "chart_present", chartType: "column", values: `${DATA_SHEET}!${values}`, categories: `${DATA_SHEET}!${categories}` });
export const conditionalFormat = (range: string, rule: ConditionalRule): Check => ({ name: "conditional_format", range, rule });

/** The fields of a question graded on a workbook object (PivotTable, chart, conditional formatting): Data, the anchor, an empty key. */
export const objectAnswer = (anchor: string) => ({ sheet: DATA_SHEET, range: anchor, key: {} }) as const;

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

// ---------------------------------------------------------------------------
// Tips (one id, one content; Results shows them after the exam: no hints during it)

export const TIPS = {
  cleanLookup: {
    id: "ua-rapikan-nama",
    title: "Rapikan teks hasil lookup: `TRIM` lalu `PROPER`",
    body: "Data dari file lain sering membawa spasi berlebih dan huruf besar-kecil yang acak. Bungkus hasil lookup-nya: `=PROPER(TRIM(XLOOKUP(A2,…,…)))`. `TRIM` membuang spasi di ujung dan spasi ganda, `PROPER` membuat huruf pertama tiap kata kapital.",
    shortcuts: [],
  },
  xlookupLink: {
    id: "ua-xlookup-file-lain",
    title: "`XLOOKUP` ke master di file lain",
    body: "Ketik `=XLOOKUP(A2,` lalu pindah ke file master dengan Ctrl+Tab dan blok kolom kodenya, ketik koma, blok kolom yang mau diambil, lalu Enter. Excel menulis nama file dan sheet-nya sendiri. `XLOOKUP` tetap terhitung walau file master tertutup.",
    shortcuts: ["Ctrl+Tab"],
  },
  sumifsLink: {
    id: "ua-sumifs-file-lain",
    title: "`SUMIFS` ke file lain: biarkan file sumbernya terbuka",
    body: "`SUMIFS` dan `AVERAGEIFS` yang membaca file lain hanya bisa dihitung ulang kalau file itu terbuka; kalau tertutup hasilnya `#VALUE!`. Kunci range dari file sumber dengan `$` (F4) supaya rumus bisa disalin ke bawah, dan tekan Ctrl+Alt+F9 setelah membuka file sumbernya lagi.",
    shortcuts: ["F4", "Ctrl+Alt+F9"],
  },
  pivotExternal: {
    id: "ua-pivot-file-lain",
    title: "PivotTable dari file Downtime",
    body: "Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file downtime, pilih tabel Downtime$, lalu OK. Pilih Existing Worksheet dan klik sel tujuannya. Setelah file sumber diubah, Refresh dengan Alt+F5.",
    shortcuts: ["Alt+F5"],
  },
  kpi: {
    id: "ua-kpi-capaian",
    title: "KPI: total, lalu % capaian",
    body: "Total output dan total target dijumlah dari kolom penuh file Produksi. % capaian adalah total output dibagi total target, misalnya `=H2/H3`; jangan dikali 100, cukup format persen dengan Ctrl+Shift+%.",
    shortcuts: ["Ctrl+Shift+%"],
  },
  beforeAfter: {
    id: "ua-sebelum-sesudah",
    title: "Sebelum vs sesudah dengan `AVERAGEIFS`",
    body: "`AVERAGEIFS` merata-rata Output hanya untuk baris yang Periode-nya cocok. Ambil kriterianya dari sel label (`G7`), kunci kedua range dengan `$`, lalu salin rumusnya ke baris Sesudah.",
    shortcuts: ["F4"],
  },
  topN: {
    id: "ua-top-n-downtime",
    title: "Top N: `LARGE` lalu cari kodenya",
    body: "`=LARGE($E$2:$E$7,G11)` mengambil total terbesar ke-k (k dari sel peringkat). Kode mesinnya dicari dari nilai itu: `=INDEX($A$2:$A$7,MATCH(H11,$E$2:$E$7,0))` atau `=XLOOKUP(H11,$E$2:$E$7,$A$2:$A$7)`. Sesuaikan range dengan jumlah mesin.",
    shortcuts: ["F4"],
  },
  columnChart: {
    id: "ua-column-chart",
    title: "Column Chart dari dua kolom yang berjauhan",
    body: "Blok kolom label (misalnya `A1:A7`), tahan Ctrl, blok kolom angkanya (`D1:D7`), lalu Insert → Insert Column or Bar Chart → Clustered Column. Cek lewat klik kanan grafik → Select Data bila batangnya salah kolom.",
    shortcuts: [],
  },
  cfGreaterThan: {
    id: "ua-cf-greater-than",
    title: "Highlight Cells Rules → Greater Than",
    body: "Blok range angkanya, lalu Home → Conditional Formatting → Highlight Cells Rules → Greater Than. Isi batasnya dan pilih warna. Sel di atas batas langsung berwarna dan ikut berubah kalau datanya berubah; cek aturannya di Manage Rules.",
    shortcuts: [],
  },
} as const satisfies Record<string, Tip>;
