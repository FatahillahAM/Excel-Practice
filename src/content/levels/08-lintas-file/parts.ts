import { KEY_TOLERANCE, type Check, type PivotSpec } from "@/core/content/checks";
import {
  DATA_SHEET,
  INSTRUCTIONS_CELLS,
  INSTRUCTIONS_SHEET,
  type ExamCellValue,
  type ExamQuestion,
  type GeneratedExam,
  type Tip,
} from "@/core/content/level-module";
import { LOG_HEADERS, logRow, tableCells, type LogRow } from "../07-pivot/parts";
import type { LinkScenario } from "./scenarios";

export { LOG_HEADERS, drawLog, logRow, pivotKey, pivotPresent, pivotSpec, pivotValues, tableCells, tipOf, type LogRow } from "../07-pivot/parts";

/**
 * What every Level 8 item shares (plan › Keputusan desain, option A): the
 * exam is still one `.xlsm` from template v1. The batch log is written on
 * Data A1:F{n+1}; the learner's first step is to cut it into a new workbook
 * and save it in the same folder. The source file and its sheet may have any
 * name: `sumber-l08-pN.xlsx` (Test: `sumber-l08-t.xlsx`) with sheet `Sumber`
 * is only the prompts' example. The questions live from column H, so every
 * formula, PivotTable and query must read the other file.
 *
 * Grading reads only the uploaded file: the formulas' cached results, and
 * that the formulas, the PivotTable's cache source and the Power Query M read
 * another workbook (any name; the checks carry no `file`). Draw order is part of the content: changing
 * it changes every exam (bump contentVersion).
 */

export const SOURCE_SHEET = "Sumber";

/** The example source workbook file name of an item (`p1`…`p5`, `t`); any name is accepted. */
export const sourceFile = (item: string) => `sumber-l08-${item}.xlsx`;

/** `[sumber-l08-p1.xlsx]Sumber!`: how a formula refers to the source sheet. */
export const sourceRef = (file: string) => `[${file}]${SOURCE_SHEET}!`;

export const FINISH_LINE = "Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.";

/** "Data sumber ada di file sumber, baris 2 sampai 15." — every prompt names the data's last row. */
export const sourceRows = (n: number) => `Data sumber ada di file sumber, baris 2 sampai ${n + 1}.`;

/** The first step of every item: move the log out of this file (`file` is only the example name). */
export const moveStep = (file: string, n: number) =>
  `Langkah pertama: blok A1:F${n + 1} di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Simpan workbook baru itu (Excel Workbook) di folder yang sama dengan file soal ini. Nama file dan sheet-nya bebas, misalnya ${file} dengan sheet Sumber. Biarkan file sumber tetap terbuka saat mengerjakan.`;

/** The log of an item: Data A1:F{n+1}. */
export const logCells = (rows: readonly LogRow[]) => tableCells("A", LOG_HEADERS, rows.map(logRow));

/** The exam: Instructions (title, scenario with `where` and the move step, the prompts on B6…, the Finish line) and Data. */
export function examOf(title: string, scenario: LinkScenario, file: string, n: number, data: Record<string, ExamCellValue>, questions: ExamQuestion[]): GeneratedExam {
  const instructions: Record<string, string> = {
    [INSTRUCTIONS_CELLS.title]: `${title} — ${scenario.title}`,
    [INSTRUCTIONS_CELLS.scenario]: `${scenario.story}\nLog batch ada di sheet "Data" (A1:F${n + 1}). ${moveStep(file, n)} Semua jawaban ditulis di sheet Data mulai kolom H.`,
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
const varied = (values: readonly ExamCellValue[]) => values.length < 2 || new Set(values.map((value) => (typeof value === "string" ? value.toUpperCase() : value))).size > 1;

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
          varied(Object.values(question.key)) && question.checks.every((check) => check.name !== "pivot_values" || (check.expected.length >= 2 && varied(check.expected.map((cell) => cell.value)))),
      )
    ) {
      return exam;
    }
  }
  throw new Error(`No exam in ${MAX_DRAWS} draws`);
}

/** Per row r (from 2), the key of `column` from `values`. */
export function columnKey(column: string, firstRow: number, values: readonly ExamCellValue[]): Record<string, ExamCellValue> {
  return Object.fromEntries(values.map((value, i) => [`${column}${firstRow + i}`, value]));
}

// ---------------------------------------------------------------------------
// Checks

export const valueCheck: Check = { name: "value_equals_key", tolerance: KEY_TOLERANCE };
export const valuesCheck: Check = { name: "values_equal_key", tolerance: KEY_TOLERANCE };
export const formulaPresent: Check = { name: "formula_present" };
/** Like Level 4's BASE_CHECKS: `=[1]Sumber!A1*0+1234` links, but the answer is typed. */
export const notHardCoded: Check = { name: "not_hard_coded" };
export const externalLink: Check = { name: "external_link" };
export const usesFunctions = (...functions: string[]): Check => ({ name: "uses_functions", functions });
export const pivotSourceExternal = (pivot: PivotSpec): Check => ({ name: "pivot_source_external", pivot });
export const querySourceFile: Check = { name: "query_source_file" };
export const isTable = (ref: string, headers: readonly string[]): Check => ({ name: "is_table", ref, headers: [...headers] });

/** The checks of a formula question that reads the source file (any name): a formula, the link, the functions, the value (cached). */
export const linkChecks = (...functions: string[]): Check[] => [formulaPresent, notHardCoded, externalLink, ...(functions.length > 0 ? [usesFunctions(...functions)] : []), valueCheck];

/** The fields of a pivot question: Data sheet, the anchor, an empty key. */
export const pivotAnswer = (anchor: string) => ({ sheet: DATA_SHEET, range: anchor, key: {} }) as const;

/** Where every Practice PivotTable starts. */
export const PIVOT_ANCHOR = "H3";

// ---------------------------------------------------------------------------
// Tips (one id, one content across the level)

export const TIPS = {
  moveSource: {
    id: "l08-pindah-sumber",
    title: "Pindahkan data ke file sendiri",
    body:
      "Blok datanya, Ctrl+X, Ctrl+N, lalu Ctrl+V di A1 workbook baru. Ganti nama sheet-nya dan Save As di folder yang sama dengan file laporan. Simpan dulu file sumbernya sebelum membuat rumus, supaya rumus mencatat nama file yang benar.",
    shortcuts: ["Ctrl+X", "Ctrl+N", "Ctrl+V"],
  },
  linkFormula: {
    id: "l08-rumus-link",
    title: "Rumus yang merujuk file lain",
    body:
      "Ketik = lalu pindah ke file sumber dengan Ctrl+Tab, klik selnya, dan tekan Enter. Excel menulis sendiri nama file dan sheet-nya, misalnya `[sumber.xlsx]Sumber!$E$2`. Hapus tanda `$` kalau rumusnya mau disalin ke bawah.",
    shortcuts: ["Ctrl+Tab", "F4"],
  },
  editLinks: {
    id: "l08-edit-links",
    title: "Edit Links saat file dipindah",
    body:
      "Excel menyimpan nilai terakhir dari file sumber. Kalau file sumber dipindah atau diganti nama, buka Data → Edit Links → Change Source dan pilih file barunya, lalu Update Values. Simpan kedua file di folder yang sama supaya link tetap tersambung saat dibawa ke komputer lain.",
    shortcuts: [],
  },
  sumifsLink: {
    id: "l08-sumifs-file-lain",
    title: "`SUMIFS` ke file lain: buka file sumbernya",
    body:
      "`SUMIFS` dan `COUNTIFS` yang merujuk file lain hanya bisa dihitung ulang kalau file sumbernya terbuka. Kalau tertutup, hasilnya bisa jadi `#VALUE!` setelah Update. Buka file sumbernya, lalu tekan Ctrl+Alt+F9 untuk menghitung ulang.",
    shortcuts: ["Ctrl+Alt+F9"],
  },
  countifsLink: {
    id: "l08-countifs-file-lain",
    title: "`COUNTIFS` dengan dua kriteria dari file lain",
    body:
      "Setiap pasangan range dan kriteria di `COUNTIFS` boleh dari file sumber, sementara kriterianya boleh sel di file laporan, misalnya `=COUNTIFS([sumber.xlsx]Sumber!$B:$B,H2,[sumber.xlsx]Sumber!$D:$D,$M$2)`. Kunci sel kriteria yang sama untuk semua baris dengan F4.",
    shortcuts: ["F4"],
  },
  xlookupLink: {
    id: "l08-xlookup-file-lain",
    title: "`XLOOKUP` ke tabel di file lain",
    body:
      "`XLOOKUP` bisa mencari di range file sumber: `lookup_array` dan `return_array` diambil dari file itu, `lookup_value` dari file laporan. Berbeda dengan `SUMIFS`, `XLOOKUP` tetap bisa dihitung walau file sumbernya tertutup.",
    shortcuts: [],
  },
  indexMatchLink: {
    id: "l08-index-match-file-lain",
    title: "`INDEX` dan `MATCH` lintas file",
    body:
      "`MATCH` mencari posisi kode di kolom kode file sumber, `INDEX` mengambil isi kolom lain di posisi itu. Pastikan kedua range dimulai di baris yang sama, misalnya `$A$2:$A$40` dan `$F$2:$F$40`.",
    shortcuts: [],
  },
  pivotExternal: {
    id: "l08-pivot-file-lain",
    title: "PivotTable dari file lain",
    body:
      "Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file sumber, pilih tabel Sumber$, lalu OK. Pilih Existing Worksheet dan klik sel tujuannya. Field-nya diambil dari judul kolom file sumber.",
    shortcuts: [],
  },
  pivotExternalRefresh: {
    id: "l08-pivot-file-lain-refresh",
    title: "Refresh PivotTable yang bersumber file lain",
    body:
      "PivotTable dari file lain menyimpan salinan datanya. Setelah file sumber diubah dan disimpan, klik kanan PivotTable → Refresh atau tekan Alt+F5. Kalau file sumber dipindah, sambungkan ulang lewat PivotTable Analyze → Change Data Source.",
    shortcuts: ["Alt+F5"],
  },
  queryFromFile: {
    id: "l08-query-dari-file",
    title: "Power Query dari workbook lain",
    body:
      "Data → Get Data → From File → From Workbook, pilih file sumber, lalu di Navigator pilih sheet Sumber → Transform Data atau Load To. Query mencatat lokasi file itu dan membacanya lagi setiap Refresh.",
    shortcuts: [],
  },
  queryLoad: {
    id: "l08-query-muat-tabel",
    title: "Close & Load To di sel tertentu",
    body:
      "Di Power Query Editor, Home → Close & Load → Close & Load To, pilih Table dan Existing worksheet, lalu klik sel tujuannya. Data sumber berubah? Data → Refresh All dengan Ctrl+Alt+F5.",
    shortcuts: ["Ctrl+Alt+F5"],
  },
} as const satisfies Record<string, Tip>;
