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
import type { RapikanScenario } from "./scenarios";

/**
 * What every Level 5 item shares: Excel's text and date functions written out
 * again (the keys are computed as Excel computes them), the messy-text draws,
 * the batch codes, the checks, the Tips and the Instructions layout. Draw
 * order is part of the content: changing it changes every exam (bump
 * contentVersion).
 */

export const FINISH_LINE = "Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.";

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
/** For answers that are values, not formulas: the result of Remove Duplicates or a Power Query load. */
export const valuesCheck: Check = { name: "values_equal_key", tolerance: KEY_TOLERANCE };
export const BASE_CHECKS: Check[] = [{ name: "formula_present" }, { name: "not_hard_coded" }, valueCheck];
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
/** The row's own cell (`A2` down the table), `$` or not: a value typed into the formula fails. */
export const usesCell = (ref: string): Check => ({ name: "uses_reference", ref, anyDollar: true });
export const usesQuerySteps = (...steps: string[]): Check => ({ name: "uses_query_steps", steps });
export const isTable = (ref: string, headers: readonly string[]): Check => ({ name: "is_table", ref, headers: [...headers] });

/** A fresh copy (mutable `shortcuts`) of a constant Tip. */
export const tipOf = (tip: Tip): Tip => ({ ...tip, shortcuts: [...tip.shortcuts] });

// ---------------------------------------------------------------------------
// Excel's text functions, written out again (ASCII text: the content has no other letters).

/** `TRIM`: spaces (char 32 only) off both ends, runs of spaces inside cut to one. */
export const excelTrim = (text: string) => text.replace(/^ +| +$/g, "").replace(/ {2,}/g, " ");
/** `CLEAN`: the control characters 0–31 removed. */
export const excelClean = (text: string) => text.replace(/[\x00-\x1f]/g, "");
/** `UPPER`. */
export const excelUpper = (text: string) => text.toUpperCase();
/** `PROPER`: a letter after a non-letter (or at the start) upper case, every other letter lower case. */
export function excelProper(text: string): string {
  let out = "";
  let afterLetter = false;
  for (const ch of text) {
    const letter = /[A-Za-z]/.test(ch);
    out += letter ? (afterLetter ? ch.toLowerCase() : ch.toUpperCase()) : ch;
    afterLetter = letter;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Excel's date serials (1900 date system; every date here is after 1 March 1900).

const DAY_MS = 86_400_000;
const EPOCH = Date.UTC(1899, 11, 30);

/** `DATE(year, month, day)` for a valid date: its serial number. */
export const excelDate = (year: number, month: number, day: number) => Math.round((Date.UTC(year, month - 1, day) - EPOCH) / DAY_MS);
const parts = (serial: number) => {
  const d = new Date(EPOCH + serial * DAY_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
};
export const excelYear = (serial: number) => parts(serial).year;
export const excelMonth = (serial: number) => parts(serial).month;
export const excelDay = (serial: number) => parts(serial).day;
export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
/** `EDATE(serial, months)`: the same day `months` later, the month's last day when it has fewer days. */
export function excelEdate(serial: number, months: number): number {
  const { year, month, day } = parts(serial);
  const total = year * 12 + (month - 1) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return excelDate(y, m, Math.min(day, daysInMonth(y, m)));
}
/** `TEXT(serial, "dd-mm-yyyy")`. */
export function excelTextDate(serial: number): string {
  const { year, month, day } = parts(serial);
  return `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`;
}

// ---------------------------------------------------------------------------
// Messy text

/** `text` in a random case: all lower, all upper, or as it is. */
export function messyCase(random: Random, text: string): string {
  const pick = random.int(0, 2);
  return pick === 0 ? text.toLowerCase() : pick === 1 ? text.toUpperCase() : text;
}

/** `text` with 1–2 spaces in front, 0–2 behind and, between words, 1–3 spaces (at least one gap doubled when there are words). */
export function messySpaces(random: Random, text: string): string {
  const words = text.split(" ");
  const gaps: number[] = words.slice(1).map(() => random.int(1, 3));
  if (gaps.length > 0 && !gaps.some((gap) => gap > 1)) gaps[random.int(0, gaps.length - 1)] = 2;
  const inner = words.map((word, i) => (i === 0 ? word : " ".repeat(gaps[i - 1]) + word)).join("");
  return " ".repeat(random.int(1, 2)) + inner + " ".repeat(random.int(0, 2));
}

/** `text` with only spaces at its ends (1–2 in front, 0–2 behind): what Power Query's `Text.Trim` removes. */
export function paddedEnds(random: Random, text: string): string {
  return " ".repeat(random.int(1, 2)) + text + " ".repeat(random.int(0, 2));
}

// ---------------------------------------------------------------------------
// Batch codes: `{prefix}{line}-{number}-{shift}` (`SA7-0315-A`, `SA11-20417-C`).

export interface BatchCode {
  code: string;
  /** The part before the first `-` (`SA7`): its length varies with the line number. */
  line: string;
  /** The digits between the two `-` (`0315`), text with its leading zeros. */
  number: string;
  shift: string;
}

export const SHIFTS = ["A", "B", "C"] as const;

/** A batch code: line 1–12 (so the part before `-` has two lengths), a number of 3–5 digits, shift A–C. */
export function drawBatchCode(random: Random, scenario: RapikanScenario, line = random.int(1, 12)): BatchCode {
  const digits = random.int(3, 5);
  const number = String(random.int(0, 10 ** digits - 1)).padStart(digits, "0");
  const shift = random.pick(SHIFTS);
  const prefix = `${scenario.codePrefix}${line}`;
  return { code: `${prefix}-${number}-${shift}`, line: prefix, number, shift };
}

/**
 * n distinct batch codes where the line part has a one-digit and a two-digit
 * line, the number part at least two lengths, and the shifts at least two
 * letters: so a fixed `LEFT(…,3)` or `MID(…,5,4)` cannot give every answer.
 */
export function drawBatchCodes(random: Random, scenario: RapikanScenario, n: number): BatchCode[] {
  for (;;) {
    const codes: BatchCode[] = [];
    const seen = new Set<string>();
    codes.push(drawBatchCode(random, scenario, random.int(1, 9)));
    codes.push(drawBatchCode(random, scenario, random.int(10, 12)));
    while (codes.length < n) codes.push(drawBatchCode(random, scenario));
    const shuffled = random.shuffle(codes);
    for (const c of shuffled) seen.add(c.code);
    const lengths = new Set(shuffled.map((c) => c.number.length));
    const shifts = new Set(shuffled.map((c) => c.shift));
    if (seen.size === n && lengths.size > 1 && shifts.size > 1) return shuffled;
  }
}

/** A random date of `year` (any valid day, month ends included). */
export function drawDate(random: Random, year: number): { year: number; month: number; day: number } {
  const month = random.int(1, 12);
  return { year, month, day: random.int(1, daysInMonth(year, month)) };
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

/** Answer headers in row 1 from `column` (the answer cells below them stay empty). */
export function headerCells(column: string, headers: readonly string[]): Record<string, ExamCellValue> {
  return Object.fromEntries(headers.map((header, c) => [`${offsetColumn(column, c)}1`, header]));
}

/** `{ D2: f(rows[0]), D3: … }`: one key per table row in column `letter`. */
export function columnKey<T>(letter: string, rows: readonly T[], value: (row: T) => ExamCellValue): Record<string, ExamCellValue> {
  return Object.fromEntries(rows.map((row, i) => [`${letter}${i + 2}`, value(row)]));
}

/** Keys of a block of columns from `column`, rows from row 2; `size` rows in all, rows past `rows` keyed `""` (must stay empty). */
export function blockKey(column: string, rows: readonly (readonly ExamCellValue[])[], width: number, size = rows.length): Record<string, ExamCellValue> {
  const key: Record<string, ExamCellValue> = {};
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < width; c++) key[`${offsetColumn(column, c)}${r + 2}`] = r < rows.length ? rows[r][c] : "";
  }
  return key;
}

/** "Data produksi ada di baris 2 sampai 9." — every prompt names the data's last row before its closing sentence. */
export const dataRows = (n: number) => `Data produksi ada di baris 2 sampai ${n + 1}.`;

/** The exam: Instructions (title, scenario with `where`, the prompts on B6…, the Finish line after them) and Data. */
export function examOf(title: string, scenario: RapikanScenario, where: string, data: Record<string, ExamCellValue>, questions: ExamQuestion[]): GeneratedExam {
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

/** Whether a question's keys are not all equal: one value typed and copied down cannot give every answer. */
export const variedKeys = (key: Readonly<Record<string, ExamCellValue>>) => new Set(Object.values(key)).size > 1;

/** Draws of an exam before one with varied keys in every question is kept. */
export const MAX_DRAWS = 1000;

/**
 * `build()` again (drawing on from the same `Random`, so deterministic) until
 * every question's keys are varied (`variedKeys`) and `build` did not refuse
 * the draw (`null`), at most `MAX_DRAWS` times; then it throws (never seen
 * over the tested seeds).
 */
export function drawVaried(build: () => GeneratedExam | null): GeneratedExam {
  for (let draw = 0; draw < MAX_DRAWS; draw++) {
    const exam = build();
    if (exam !== null && exam.questions.every((question) => variedKeys(question.key))) return exam;
  }
  throw new Error(`No exam with varied keys in ${MAX_DRAWS} draws`);
}

/** Rows in order with exact copies of some of them inserted after their original: the input of Remove Duplicates. */
export function withDuplicates<T>(random: Random, rows: readonly T[], copies: number): T[] {
  const out = [...rows];
  const picked = random.shuffle(rows.map((_, i) => i)).slice(0, copies);
  for (const index of picked) {
    const at = out.indexOf(rows[index]);
    out.splice(random.int(at + 1, out.length), 0, rows[index]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Tips (one id, one content across the level)

export const TIPS = {
  trimProper: {
    id: "l05-trim-lalu-proper",
    title: "`TRIM` dulu, baru `PROPER`",
    body:
      "`TRIM` membuang spasi di depan dan belakang teks, lalu memangkas spasi ganda di tengah jadi satu. Bungkus hasilnya dengan `PROPER` supaya tiap kata diawali huruf besar. " +
      "Urutan dari dalam ke luar: rapikan spasinya dulu, baru hurufnya.",
    shortcuts: ["Ctrl+D"],
  },
  clean: {
    id: "l05-clean-karakter-aneh",
    title: "`CLEAN` membuang enter dan karakter tak terlihat",
    body:
      "Teks hasil tempel dari mesin atau web sering membawa enter (pindah baris) yang tidak kelihatan. `CLEAN` membuangnya, `TRIM` merapikan spasi sisanya. " +
      "Kalau sel terlihat dua baris padahal isinya satu kalimat, itu tandanya ada enter di dalamnya.",
    shortcuts: [],
  },
  upper: {
    id: "l05-upper-kode",
    title: "Kode selalu huruf besar: `UPPER`",
    body:
      "Kode lini, kode part, dan kode batch lebih aman ditulis huruf besar semua supaya mudah dicari dan dibandingkan. `UPPER` mengubah semua huruf jadi besar; angka dan tanda baca tidak berubah.",
    shortcuts: [],
  },
  leftFind: {
    id: "l05-left-find",
    title: "`LEFT` + `FIND`: ambil teks sebelum tanda `-`",
    body:
      "`FIND` memberi posisi tanda `-` pertama. Kurangi 1, lalu pakai sebagai jumlah karakter di `LEFT`. " +
      "Dengan begitu panjang bagian depan boleh beda-beda, rumusnya tetap benar.",
    shortcuts: [],
  },
  right: {
    id: "l05-right-akhir",
    title: "`RIGHT`: ambil karakter paling belakang",
    body:
      "`RIGHT` mengambil sejumlah karakter dari ujung kanan teks. Cocok untuk kode yang bagian akhirnya selalu sama panjang, seperti satu huruf shift.",
    shortcuts: [],
  },
  len: {
    id: "l05-len-panjang",
    title: "`LEN` menghitung semua karakter",
    body:
      "`LEN` menghitung huruf, angka, tanda baca, dan spasi. Kalau hasilnya lebih besar dari dugaan, biasanya ada spasi tersembunyi: cek dengan `TRIM`.",
    shortcuts: [],
  },
  midFind: {
    id: "l05-mid-find",
    title: "`MID` + `FIND`: ambil bagian tengah",
    body:
      "Bagian tengah mulai satu karakter setelah tanda `-` pertama. Panjangnya = panjang teks dikurangi posisi tanda `-` pertama dikurangi bagian belakang. " +
      "Hasil `MID` selalu teks, jadi angka nol di depan tetap ada.",
    shortcuts: [],
  },
  date: {
    id: "l05-date-gabung",
    title: "`DATE` menggabungkan tahun, bulan, dan tanggal",
    body:
      "`DATE` butuh tiga angka berurutan: tahun, bulan, tanggal. Hasilnya nomor seri tanggal yang bisa dihitung. Kalau yang tampil angka lima digit seperti 46000, ubah ke format tanggal (Ctrl+Shift+3) atau Short Date di Home > Number Format.",
    shortcuts: ["Ctrl+Shift+3"],
  },
  text: {
    id: "l05-text-format-tanggal",
    title: "`TEXT` mengubah tanggal jadi teks berformat",
    body:
      "`TEXT` menulis tanggal dengan format yang kamu pilih, misalnya `\"dd-mm-yyyy\"`. Hasilnya teks, jadi bagus untuk label atau digabung dengan teks lain, tapi tidak bisa dihitung lagi. Kode format tanggal bisa berbeda kalau Excel memakai bahasa lain.",
    shortcuts: [],
  },
  edate: {
    id: "l05-edate-tambah-bulan",
    title: "`EDATE` menambah bulan, bukan hari",
    body:
      "Umur simpan dalam bulan? Pakai `EDATE`, jangan dikali 30. `EDATE` paham bulan yang pendek: 31 Januari ditambah 1 bulan jadi tanggal terakhir Februari.",
    shortcuts: [],
  },
  month: {
    id: "l05-month-ambil-bulan",
    title: "`YEAR`, `MONTH`, `DAY` memecah tanggal",
    body: "Ketiganya membaca satu bagian dari sebuah tanggal dan memberi angka biasa: `MONTH` memberi 1–12. Cocok untuk mengelompokkan data per bulan.",
    shortcuts: [],
  },
  dayDiff: {
    id: "l05-selisih-hari",
    title: "Selisih dua tanggal = jumlah hari",
    body:
      "Tanggal di Excel adalah angka hari, jadi tanggal akhir dikurangi tanggal awal langsung memberi jumlah hari. Kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General dengan Ctrl+Shift+~.",
    shortcuts: ["Ctrl+Shift+~"],
  },
  countif: {
    id: "l05-countif-tandai-dobel",
    title: "`COUNTIF` menandai data dobel",
    body:
      "Hitung berapa kali kode di baris itu muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel. Kunci range kolomnya supaya tidak bergeser saat rumus disalin ke bawah.",
    shortcuts: ["F4"],
  },
  removeDuplicates: {
    id: "l05-remove-duplicates",
    title: "Remove Duplicates menyisakan kemunculan pertama",
    body:
      "Data → Remove Duplicates menghapus baris yang sama persis di kolom yang dicentang dan menyisakan baris yang muncul pertama. Kerjakan di salinan data supaya data asli tetap utuh, dan centang My data has headers.",
    shortcuts: ["Ctrl+C", "Ctrl+V"],
  },
  powerQueryClean: {
    id: "l05-power-query-rapikan",
    title: "Power Query: Trim dan Capitalize lewat menu",
    body:
      "Di Power Query Editor, klik kanan judul kolom → Transform → Trim, `UPPERCASE` atau Capitalize Each Word. Setiap klik dicatat sebagai langkah di Applied Steps, jadi bisa diulang kapan saja dengan Refresh.",
    shortcuts: [],
  },
  powerQueryLoad: {
    id: "l05-power-query-muat",
    title: "Remove Duplicates di Power Query, lalu Close & Load To",
    body:
      "Pilih semua kolom (Ctrl+A) → Home → Remove Rows → Remove Duplicates. Setelah itu Home → Close & Load To… → Table → Existing worksheet, lalu klik sel tujuan. Data baru? Cukup Data → Refresh All (Ctrl+Alt+F5).",
    shortcuts: ["Ctrl+A", "Ctrl+Alt+F5"],
  },
} as const satisfies Record<string, Tip>;
