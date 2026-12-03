import type { ExamCellValue, ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  TIPS,
  blockKey,
  columnKey,
  dataRows,
  drawBatchCodes,
  drawVaried,
  examOf,
  headerCells,
  tableCells,
  tipOf,
  usesCell,
  usesFunctions,
  valuesCheck,
  withDuplicates,
} from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Practice 4 (`L05-P4`): duplicates. Data A1:D{n+1}: u = 6–8 batches
 * (Kode Batch, Produk, Lini, Jumlah), 2–3 of them pasted twice (exact copies,
 * after their original), so n = u + 2…3. H1:K1 hold the same headers for the
 * learner's copy.
 *
 * | # | Points | Answer    | Expected                                                        |
 * |---|--------|-----------|-----------------------------------------------------------------|
 * | 1 | 40     | E2:E{n+1} | `=COUNTIF($A$2:$A${n+1},A2)` (how often the row's code appears)     |
 * | 2 | 60     | H2:K{n+1} | A2:D{n+1} copied to H2, then Data → Remove Duplicates on H1:K{n+1}: the u first occurrences in order, the rows below empty |
 *
 * Question 2 is graded on the values left (`values_equal_key`), not formulas.
 */

export const P4_HEADERS = ["Kode Batch", "Produk", "Lini", "Jumlah"] as const;
export const P4_COUNT_HEADER = "Jumlah Muncul";
export const P4_TIPS = [TIPS.countif, TIPS.removeDuplicates] as const;

export type BatchRow = readonly [string, string, string, number];

/** u distinct batches (u = 6–8) with 2–3 of them copied once, in log order. */
export function drawBatchLog(random: Random, scenario: RapikanScenario): { unique: BatchRow[]; log: BatchRow[] } {
  const u = random.int(6, 8);
  const codes = drawBatchCodes(random, scenario, u);
  const products = random.shuffle(scenario.products);
  const unique: BatchRow[] = codes.map((c, i) => [c.code, products[i % products.length], `Lini ${random.int(1, 4)}`, random.int(scenario.qty.min, scenario.qty.max)]);
  return { unique, log: withDuplicates(random, unique, random.int(2, 3)) };
}

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam {
  const { unique, log } = drawBatchLog(random, scenario);
  const n = log.length;
  const end = n + 1;

  const data: Record<string, ExamCellValue> = {
    ...tableCells("A", P4_HEADERS, log),
    ...headerCells("E", [P4_COUNT_HEADER]),
    ...headerCells("H", P4_HEADERS),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di E2:E${end}, hitung berapa kali "Kode Batch" di baris itu muncul di seluruh kolom A (1 = unik, 2 atau lebih = dobel). Pakai COUNTIF. ${dataRows(n)} Isi E2 lalu salin rumusnya ke bawah sampai E${end}.`,
      points: 40,
      sheet: "Data",
      range: `E2:E${end}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIF"), usesCell("A2")],
      key: columnKey("E", log, (row) => log.filter((other) => other[0] === row[0]).length),
      hints: ["Range yang dihitung seluruh kolom kode dari baris 2 sampai baris terakhir, dan harus dikunci.", "Kriterianya kode di baris yang sama, tanpa dikunci, supaya ikut turun saat disalin."],
      tip: tipOf(TIPS.countif),
    },
    {
      number: 2,
      prompt: `Salin A2:D${end} ke H2 (judulnya sudah ada di H1:K1). Lalu blok H1:K${end} dan pakai Data → Remove Duplicates dengan semua kolom dicentang. ${dataRows(n)} Yang tersisa di H2:K${end} hanya baris unik, sisanya kosong.`,
      points: 60,
      sheet: "Data",
      range: `H2:K${end}`,
      checks: [valuesCheck],
      key: blockKey("H", unique, 4, n),
      hints: ["Kerjakan di salinan, bukan di data asli: data asli tetap dipakai soal 1.", "Di jendela Remove Duplicates, centang My data has headers dan semua kolom, lalu OK."],
      tip: tipOf(TIPS.removeDuplicates),
    },
  ];

  return examOf("Level 5 · Practice 4", scenario, `Log batch ada di sheet "Data" (A1:D${end}); ada beberapa baris yang tertempel dua kali.`, data, questions);
}

/** The Materi of L05-P4: examples on other lists (suppliers, invoices). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l05-p4-countif",
    lessonId: "hapus-duplikat",
    title: "Tandai dobel dengan `COUNTIF`",
    concept: "`COUNTIF` menghitung berapa kali sebuah nilai muncul di satu kolom. Lebih dari 1 berarti nilainya dobel.",
    example: { formula: "=COUNTIF($M$2:$M$40,M2)", note: "berapa kali nomor faktur di `M2` muncul di daftar faktur `M2:M40`." },
    steps: ["Blok range kolomnya lalu kunci dengan [[F4]].", "Kriterianya sel di baris yang sama tanpa `$` → [[Enter]] → salin ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["F4", "Enter", "Ctrl+D"],
  },
  {
    id: "l05-p4-remove-duplicates",
    lessonId: "hapus-duplikat",
    title: "Data → Remove Duplicates",
    concept: "Remove Duplicates menghapus baris yang isinya sama di kolom yang dicentang, dan menyisakan baris yang muncul pertama.",
    example: { formula: "=COUNTA(P2:P15)", note: "setelah Remove Duplicates, hitung baris pemasok yang tersisa di salinan `P2:P15`, lalu cocokkan dengan pesan Excel." },
    steps: [
      "Salin datanya dulu ke tempat lain dengan [[Ctrl+C]] dan [[Ctrl+V]].",
      "Klik satu sel di salinan → Data → Remove Duplicates.",
      "Centang My data has headers dan kolom yang dibandingkan → OK.",
      "Excel memberi tahu berapa baris dihapus dan berapa yang tersisa.",
    ],
    shortcuts: ["Ctrl+C", "Ctrl+V"],
  },
];

export const practice4: LevelItem<RapikanScenario> = {
  id: "L05-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
