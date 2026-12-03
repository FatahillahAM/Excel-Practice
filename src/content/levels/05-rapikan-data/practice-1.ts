import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  TIPS,
  columnKey,
  dataRows,
  drawVaried,
  examOf,
  excelClean,
  excelProper,
  excelTrim,
  excelUpper,
  headerCells,
  messyCase,
  messySpaces,
  tableCells,
  tipOf,
  usesCell,
  usesFunctions,
} from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Practice 1 (`L05-P1`): spaces and letter case. Data A1:C{n+1}
 * (n = 6–9) is a raw log: operator names with extra spaces in random case,
 * product names with extra spaces and line breaks (char 10) pasted in, line
 * codes in lower case with spaces.
 *
 * | # | Points | Answer    | Expected formula (top cell) |
 * |---|--------|-----------|-----------------------------|
 * | 1 | 35     | D2:D{n+1} | `=PROPER(TRIM(A2))`         |
 * | 2 | 35     | E2:E{n+1} | `=TRIM(CLEAN(B2))`          |
 * | 3 | 30     | F2:F{n+1} | `=UPPER(TRIM(C2))`          |
 *
 * Text answers compare case-insensitively (as Excel's `=`), so the case
 * functions are required by `uses_functions`; at least one product name has a
 * line break between words, so `TRIM` alone gives another value.
 */

export const P1_HEADERS = ["Nama Operator", "Nama Produk", "Kode Lini"] as const;
export const P1_ANSWER_HEADERS = ["Operator Rapi", "Produk Rapi", "Lini Rapi"] as const;
export const P1_TIPS = [TIPS.trimProper, TIPS.clean, TIPS.upper] as const;

export interface P1Row {
  operator: string;
  product: string;
  line: string;
}

/** A product name with extra spaces and a line break: after a gap between words (`inside`), or at the end. */
function messyProduct(random: Random, name: string, inside: boolean): string {
  const spaced = messySpaces(random, name);
  if (!inside) return `${spaced}\n`;
  const gaps = [...spaced.matchAll(/(?<=\S) +(?=\S)/g)];
  const gap = gaps[random.int(0, gaps.length - 1)];
  const at = gap.index! + gap[0].length;
  return `${spaced.slice(0, at)}\n${spaced.slice(at)}`;
}

export function drawP1Rows(random: Random, scenario: RapikanScenario): P1Row[] {
  const n = random.int(6, 9);
  const operators = random.shuffle(scenario.operators).slice(0, n);
  const products = random.shuffle(scenario.products).slice(0, n);
  const insideAt = random.int(0, n - 1);
  return operators.map((operator, i) => ({
    operator: messyCase(random, messySpaces(random, operator)),
    product: i === insideAt || random.int(0, 2) === 0 ? messyProduct(random, products[i], i === insideAt || random.int(0, 1) === 0) : messySpaces(random, products[i]),
    line: messySpaces(random, `${scenario.codePrefix.toLowerCase()}-${random.int(1, 12)}`).replace(/^ +/, " "),
  }));
}

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam | null {
  const rows = drawP1Rows(random, scenario);
  const n = rows.length;
  const end = n + 1;
  const lines = rows.map((row) => excelUpper(excelTrim(row.line)));
  if (new Set(lines).size < 2) return null;
  const copied = (column: string) => `${dataRows(n)} Isi ${column}2 lalu salin rumusnya ke bawah sampai ${column}${end}.`;

  const data = {
    ...tableCells("A", P1_HEADERS, rows.map((row) => [row.operator, row.product, row.line])),
    ...headerCells("D", P1_ANSWER_HEADERS),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di D2:D${end}, tulis "Nama Operator" yang rapi: spasi berlebih dibuang dan tiap kata diawali huruf besar. Pakai TRIM dan PROPER. ${copied("D")}`,
      points: 35,
      sheet: "Data",
      range: `D2:D${end}`,
      checks: [...BASE_CHECKS, usesFunctions("TRIM", "PROPER"), usesCell("A2")],
      key: columnKey("D", rows, (row) => excelProper(excelTrim(row.operator))),
      hints: ["Kerjakan dari dalam ke luar: spasinya dirapikan dulu, baru hurufnya.", "`TRIM` dibungkus `PROPER`, dan isinya sel nama operator di baris yang sama."],
      tip: tipOf(TIPS.trimProper),
    },
    {
      number: 2,
      prompt: `Di E2:E${end}, tulis "Nama Produk" yang bersih: enter (pindah baris) di dalam teks dibuang, lalu spasinya dirapikan. Pakai CLEAN dan TRIM. ${copied("E")}`,
      points: 35,
      sheet: "Data",
      range: `E2:E${end}`,
      checks: [...BASE_CHECKS, usesFunctions("CLEAN", "TRIM"), usesCell("B2")],
      key: columnKey("E", rows, (row) => excelTrim(excelClean(row.product))),
      hints: ["Enter di dalam sel tidak hilang dengan `TRIM` saja.", "Buang enter-nya dulu dengan `CLEAN`, lalu bungkus hasilnya dengan `TRIM`."],
      tip: tipOf(TIPS.clean),
    },
    {
      number: 3,
      prompt: `Di F2:F${end}, tulis "Kode Lini" dalam huruf besar semua tanpa spasi di depan atau belakang. Pakai TRIM dan UPPER. ${copied("F")}`,
      points: 30,
      sheet: "Data",
      range: `F2:F${end}`,
      checks: [...BASE_CHECKS, usesFunctions("TRIM", "UPPER"), usesCell("C2")],
      key: columnKey("F", rows, (row) => excelUpper(excelTrim(row.line))),
      hints: ["Polanya sama dengan soal 1, hanya fungsi hurufnya yang lain.", "`UPPER` mengubah semua huruf jadi besar; bungkus hasil `TRIM` dengannya."],
      tip: tipOf(TIPS.upper),
    },
  ];

  return examOf("Level 5 · Practice 1", scenario, `Log mentah ada di sheet "Data" (A1:C${end}).`, data, questions);
}

/** The Materi of L05-P1: examples on other cells and other data (suppliers, customers). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l05-p1-trim",
    lessonId: "trim-clean",
    title: "`TRIM`: buang spasi berlebih",
    concept: "`TRIM` membuang spasi di depan dan di belakang teks, lalu memangkas spasi ganda di tengah menjadi satu spasi.",
    example: { formula: "=TRIM(K5)", note: "`\"  PT   Maju Jaya \"` di `K5` menjadi `\"PT Maju Jaya\"`." },
    steps: ["Ketik `=TRIM(` → klik sel teksnya → `)` → [[Enter]].", "Salin ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["Enter", "Ctrl+D"],
  },
  {
    id: "l05-p1-proper-upper",
    lessonId: "trim-clean",
    title: "`PROPER`, `UPPER`, `LOWER`: atur huruf",
    concept: "`PROPER` membuat huruf pertama tiap kata besar, `UPPER` membuat semua huruf besar, `LOWER` membuat semua huruf kecil. Bisa membungkus `TRIM`.",
    example: { formula: "=PROPER(TRIM(M3))", note: "`\" sinta   DEWI\"` di `M3` menjadi `\"Sinta Dewi\"`." },
    steps: ["Tulis fungsi spasi di dalam, fungsi huruf di luar.", "Cek hasilnya di satu baris dulu, baru salin ke bawah."],
    shortcuts: [],
  },
  {
    id: "l05-p1-clean",
    lessonId: "trim-clean",
    title: "`CLEAN`: buang enter dari hasil tempel",
    concept: "Teks yang ditempel dari mesin atau web bisa membawa enter dan karakter tak terlihat. `CLEAN` membuangnya; `TRIM` merapikan spasi yang tersisa.",
    example: { formula: "=TRIM(CLEAN(P8))", note: "alamat pemasok yang terpotong jadi dua baris di `P8` kembali jadi satu baris rapi." },
    steps: ["Ketik `=TRIM(CLEAN(` → klik selnya → `))` → [[Enter]].", "Sel yang tadinya tampil dua baris sekarang satu baris."],
    shortcuts: ["Enter"],
  },
];

export const practice1: LevelItem<RapikanScenario> = {
  id: "L05-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
