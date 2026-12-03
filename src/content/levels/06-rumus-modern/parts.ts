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
import type { ModernScenario } from "./scenarios";

/**
 * What every Level 6 item shares: the batch log draw, Excel's dynamic array
 * results written out again (the keys are computed as Excel computes them),
 * the checks, the Tips and the Instructions layout. Draw order is part of the
 * content: changing it changes every exam (bump contentVersion).
 */

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }];
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
/** One formula in the anchor that spills over exactly the answer range, with these functions. */
export const spillChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, usesFunctions(...functions), { name: "spills" }, valueCheck];
/** One formula in one cell (a single result), with these functions. */
export const cellChecks = (...functions: string[]): Check[] => [...BASE_CHECKS, usesFunctions(...functions), valueCheck];

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

// ---------------------------------------------------------------------------
// Excel's dynamic array results, written out again

/**
 * Excel's text order for the names of this level (letters, digits, single
 * spaces; `modernScenarioSchema`): case-insensitive, space before digits
 * before letters, which is the character order of the upper-cased text.
 */
export function excelCompareText(a: string, b: string): number {
  const x = a.toUpperCase();
  const y = b.toUpperCase();
  return x < y ? -1 : x > y ? 1 : 0;
}

/** `UNIQUE` of one column: first appearances, in order (case-insensitive, as Excel). */
export function excelUnique<T extends string | number>(values: readonly T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const value of values) {
    const key = typeof value === "string" ? value.toUpperCase() : `#${value}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(value);
    }
  }
  return out;
}

/** `UNIQUE` of rows: first appearances of each whole row, in order. */
export function excelUniqueRows(rows: readonly (readonly string[])[]): string[][] {
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const row of rows) {
    const key = row.map((value) => value.toUpperCase()).join("\u0000");
    if (!seen.has(key)) {
      seen.add(key);
      out.push([...row]);
    }
  }
  return out;
}

/** `SORT` of text, A to Z (a stable sort, as Excel's). */
export const sortText = (values: readonly string[]) => [...values].sort(excelCompareText);

// ---------------------------------------------------------------------------
// The batch log

export const LOG_HEADERS = ["Kode Batch", "Mesin", "Produk", "Shift", "Jumlah", "Cacat"] as const;
export const SHIFTS = ["Pagi", "Siang", "Malam"] as const;

export interface LogRow {
  code: string;
  machine: string;
  product: string;
  shift: string;
  qty: number;
  rejects: number;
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
 * once (so a name repeats), random shifts, distinct Jumlah and distinct Cacat
 * (no ties when a formula sorts by them).
 */
export function drawLog(
  random: Random,
  scenario: ModernScenario,
  { minRows = 10, maxRows = 14, machineCount = random.int(4, 5), productCount = random.int(4, 5) } = {},
): LogRow[] {
  const n = random.int(minRows, maxRows);
  const machines = random.shuffle(scenario.machines).slice(0, machineCount);
  const products = random.shuffle(scenario.products).slice(0, productCount);
  const numbers = distinctInts(random, 100, 9999, n);
  const qty = distinctInts(random, scenario.qty.min, scenario.qty.max, n);
  const rejects = distinctInts(random, scenario.rejects.min, scenario.rejects.max, n);
  const machineOf = random.shuffle(Array.from({ length: n }, (_, i) => (i < machines.length ? machines[i] : random.pick(machines))));
  const productOf = random.shuffle(Array.from({ length: n }, (_, i) => (i < products.length ? products[i] : random.pick(products))));
  return Array.from({ length: n }, (_, i) => ({
    code: `${scenario.codePrefix}-${String(numbers[i]).padStart(4, "0")}`,
    machine: machineOf[i],
    product: productOf[i],
    shift: random.pick(SHIFTS),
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

/** Answer headers in row 1, each at its column (the answer cells below stay empty). */
export function headersAt(headers: Readonly<Record<string, string>>): Record<string, ExamCellValue> {
  return Object.fromEntries(Object.entries(headers).map(([column, header]) => [`${column}1`, header]));
}

/** Labels in `column` and their values in the next column, from row 2 (the cells a formula's criteria refer to). */
export function paramCells(column: string, params: readonly (readonly [string, ExamCellValue])[]): Record<string, ExamCellValue> {
  const cells: Record<string, ExamCellValue> = {};
  params.forEach(([label, value], i) => {
    cells[`${column}${i + 2}`] = label;
    cells[`${offsetColumn(column, 1)}${i + 2}`] = value;
  });
  return cells;
}

/** The key of a spilled block from `column` row 2: one entry per cell. */
export function spillKey(column: string, rows: readonly (readonly ExamCellValue[])[]): Record<string, ExamCellValue> {
  const key: Record<string, ExamCellValue> = {};
  rows.forEach((row, r) => row.forEach((value, c) => (key[`${offsetColumn(column, c)}${r + 2}`] = value)));
  return key;
}

/** The key of a one-column spill. */
export const listKey = (column: string, values: readonly ExamCellValue[]) => spillKey(column, values.map((value) => [value]));

/** The range a block of `rows` × `width` from `column` row 2 fills (`H2:H6`, `N2:R5`). */
export const spillRange = (column: string, rows: number, width = 1) => `${column}2:${offsetColumn(column, width - 1)}${rows + 1}`;

/** "Data produksi ada di baris 2 sampai 13." — every prompt names the data's last row before its closing sentence. */
export const dataRows = (n: number) => `Data produksi ada di baris 2 sampai ${n + 1}.`;

/** The closing sentence of a spill question: one formula, no copying. */
export const spillClose = (anchor: string) => `Cukup satu rumus di ${anchor}; hasilnya tumpah (spill) sendiri.`;

/** The exam: Instructions (title, scenario with `where`, the prompts on B6…, the Finish line after them) and Data. */
export function examOf(title: string, scenario: ModernScenario, where: string, data: Record<string, ExamCellValue>, questions: ExamQuestion[]): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]: `${scenario.story}\n${where} Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.`,
  };
  questions.forEach((question) => {
    instructions[INSTRUCTIONS_CELLS.lines[question.number - 1]] = `${question.number}. ${question.prompt}`;
  });
  instructions[INSTRUCTIONS_CELLS.lines[questions.length]] = FINISH_LINE;
  return { cells: { [INSTRUCTIONS_SHEET]: instructions, [DATA_SHEET]: data }, questions };
}

/**
 * Whether a question's keys are not all equal: one value typed and copied
 * cannot give every answer. A one-cell answer (a count, a `LET` result) is
 * varied by definition: it has one value.
 */
export const variedKeys = (key: Readonly<Record<string, ExamCellValue>>) => Object.keys(key).length === 1 || new Set(Object.values(key)).size > 1;

/** Draws of an exam before one is kept. */
export const MAX_DRAWS = 1000;

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * it does not refuse the draw (`null`) and every question's keys are varied,
 * at most `MAX_DRAWS` times; then it throws (never seen over the tested seeds).
 */
export function drawVaried(build: () => GeneratedExam | null): GeneratedExam {
  for (let draw = 0; draw < MAX_DRAWS; draw++) {
    const exam = build();
    if (exam !== null && exam.questions.every((question) => variedKeys(question.key))) return exam;
  }
  throw new Error(`No exam in ${MAX_DRAWS} draws`);
}

/** The values of `rows` that pass `keep`, mapped (`FILTER`: data order). */
export const filtered = <T>(rows: readonly LogRow[], keep: (row: LogRow) => boolean, value: (row: LogRow) => T): T[] => rows.filter(keep).map(value);

/** The if_empty text of the level's `FILTER` questions. */
export const IF_EMPTY_TEXT = "Tidak ada";

// ---------------------------------------------------------------------------
// Tips (one id, one content across the level)

export const TIPS = {
  unique: {
    id: "l06-unique-daftar",
    title: "`UNIQUE`: daftar tanpa dobel yang ikut berubah",
    body:
      "`UNIQUE` mengambil tiap nilai sekali saja, sesuai urutan kemunculan pertamanya. Kalau log ditambah mesin baru di dalam range-nya, daftarnya langsung bertambah tanpa Remove Duplicates ulang.",
    shortcuts: [],
  },
  uniqueRows: {
    id: "l06-unique-baris",
    title: "`UNIQUE` beberapa kolom: kombinasi yang unik",
    body:
      "Kalau range-nya dua kolom atau lebih, `UNIQUE` membandingkan seluruh baris. Satu mesin boleh muncul beberapa kali asal pasangannya berbeda.",
    shortcuts: [],
  },
  countaUnique: {
    id: "l06-counta-unique",
    title: "`COUNTA` + `UNIQUE`: berapa yang berbeda",
    body:
      "`COUNTA` menghitung sel yang berisi. Bungkus hasil `UNIQUE` dengannya untuk tahu ada berapa nilai berbeda, tanpa menampilkan daftarnya.",
    shortcuts: [],
  },
  filter: {
    id: "l06-filter-dasar",
    title: "`FILTER`: syarat dari sel, bukan diketik",
    body:
      "Rujuk sel syaratnya di rumus, jangan ketik isinya. Ganti isi sel syarat, hasil `FILTER` ikut berubah. Range yang ditampilkan dan range syarat harus sama panjang.",
    shortcuts: [],
  },
  filterAnd: {
    id: "l06-filter-dan",
    title: "Dua syarat sekaligus: kalikan dengan `*`",
    body:
      "Tiap syarat menghasilkan `TRUE` atau `FALSE` per baris. Dikalikan, hasilnya 1 hanya kalau keduanya benar. Bungkus tiap syarat dengan kurung sendiri.",
    shortcuts: [],
  },
  filterOr: {
    id: "l06-filter-atau",
    title: "Salah satu syarat: jumlahkan dengan `+`",
    body:
      "Dua syarat yang dijumlah memberi angka lebih dari 0 kalau salah satunya benar, dan `FILTER` menganggap angka selain 0 sebagai lolos. Kurung tiap syarat supaya urutan hitungnya benar.",
    shortcuts: [],
  },
  ifEmpty: {
    id: "l06-filter-if-empty",
    title: "Argumen ketiga `FILTER`: kalau tidak ada yang cocok",
    body:
      "Tanpa argumen ketiga, `FILTER` yang tidak menemukan apa-apa menampilkan `#CALC!`. Isi argumen ketiga dengan teks dalam tanda kutip supaya yang tampil pesan yang jelas.",
    shortcuts: [],
  },
  sortby: {
    id: "l06-sortby-kolom-lain",
    title: "`SORTBY`: urutkan menurut kolom yang tidak ditampilkan",
    body:
      "`SORTBY` mengurutkan satu range menurut range lain yang sama panjang. Angka -1 berarti dari besar ke kecil, 1 dari kecil ke besar. Data aslinya tidak ikut berubah.",
    shortcuts: [],
  },
  sortbyLevels: {
    id: "l06-sortby-bertingkat",
    title: "Urutan bertingkat: pasangan patokan berikutnya",
    body:
      "Tambahkan pasangan patokan dan arah lagi di `SORTBY`. Patokan kedua hanya dipakai untuk baris yang patokan pertamanya sama, seperti Sort dengan Add Level.",
    shortcuts: [],
  },
  sortFilter: {
    id: "l06-sort-filter",
    title: "`SORT` membungkus `FILTER`",
    body:
      "Saring dulu dengan `FILTER`, lalu urutkan hasilnya dengan `SORT`. Argumen kedua `SORT` boleh dikosongkan kalau hasilnya hanya satu kolom, tapi komanya tetap ditulis.",
    shortcuts: [],
  },
  sortColumn: {
    id: "l06-sort-kolom-ke",
    title: "`SORT` beberapa kolom: patokannya nomor kolom",
    body:
      "Untuk hasil beberapa kolom, argumen kedua `SORT` adalah nomor kolom di dalam hasil itu, dihitung dari kiri mulai 1. Bukan huruf kolom sheet-nya.",
    shortcuts: [],
  },
  let: {
    id: "l06-let-nama",
    title: "`LET`: beri nama hasil antara",
    body:
      "`LET` berisi pasangan nama dan nilai, lalu satu perhitungan terakhir yang memakai nama-nama itu. Rumus panjang jadi mudah dibaca, dan bagian yang dipakai dua kali cukup dihitung sekali.",
    shortcuts: [],
  },
  letFilter: {
    id: "l06-let-filter",
    title: "`LET` menyimpan hasil `FILTER`",
    body:
      "Simpan hasil `FILTER` di satu nama, lalu pakai nama itu di `MAX` dan `MIN`. Tanpa `LET`, `FILTER` yang sama harus ditulis dua kali.",
    shortcuts: [],
  },
  letArray: {
    id: "l06-let-array",
    title: "Nama di `LET` boleh berisi satu kolom hitungan",
    body:
      "Satu nama bisa menyimpan hasil hitung per baris, misalnya kolom cacat dibagi kolom jumlah. Nama itu lalu dipakai sebagai syarat `FILTER`. Nama tidak boleh mirip alamat sel seperti `AB1`.",
    shortcuts: [],
  },
  sortUniqueFilter: {
    id: "l06-sort-unique-filter",
    title: "Baca dari dalam ke luar: `FILTER`, `UNIQUE`, lalu `SORT`",
    body:
      "Saring baris yang cocok, buang yang dobel, lalu urutkan. Kalau hasilnya aneh, tulis bagian paling dalam dulu di sel kosong, cek, baru bungkus dengan fungsi berikutnya.",
    shortcuts: [],
  },
  stepByStep: {
    id: "l06-cek-bertahap",
    title: "Cek rumus gabungan bagian demi bagian",
    body:
      "Di formula bar, blok satu bagian rumus, misalnya isi `FILTER`-nya saja, lalu tekan F9 untuk melihat hasilnya. Tekan Esc sesudahnya supaya rumus tidak berubah jadi nilai.",
    shortcuts: ["F9", "Esc"],
  },
  sequence: {
    id: "l06-sequence-nomor",
    title: "`SEQUENCE`: nomor urut yang menyesuaikan",
    body:
      "`SEQUENCE` membuat deret angka 1, 2, 3, dan seterusnya. Isi jumlah barisnya dengan `COUNTA` dari kolom data, supaya nomornya bertambah sendiri saat data bertambah.",
    shortcuts: [],
  },
  spillRef: {
    id: "l06-spill-hapus",
    title: "Mengedit rumus spill: cukup sel pertamanya",
    body:
      "Sel hasil spill selain sel pertama tampil abu-abu di formula bar dan tidak bisa diedit sendiri. Klik sel pertamanya untuk mengubah rumus; tekan Delete di sel itu untuk menghapus seluruh hasil.",
    shortcuts: ["Delete"],
  },
} as const satisfies Record<string, Tip>;
