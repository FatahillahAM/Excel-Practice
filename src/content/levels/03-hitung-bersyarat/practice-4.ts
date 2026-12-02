import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  bestOf,
  linesWith,
  LINE_HEADER,
  PARAM_LABELS,
  dataCells,
  drawBatches,
  drawCovering,
  examOf,
  pick,
  tableKey,
  tipOf,
  usesFunctions,
  usesCriterion,
  usesReference,
  type Outcomes,
} from "./batches";
import type { HitungScenario } from "./scenarios";

/**
 * Level 3 · Practice 4 (`L03-P4`): MAXIFS and MINIFS (both in Excel 2021).
 * I2:I{k+1} the lines; O2 the monitored shift, O3 the monitored product.
 * Every key is above 0 (`positive`): each line has a matching batch (and, for
 * Q3, one with downtime), so 0 never stands for "no match" (plan › I/O matrix).
 *
 * | # | Points | Answer    | Expected formula (top cell)                               |
 * |---|--------|-----------|-----------------------------------------------------------|
 * | 1 | 25     | J2:J{k+1} | `=MAXIFS($E$2:$E$13,$B$2:$B$13,I2)`                       |
 * | 2 | 25     | K2:K{k+1} | `=MINIFS($E$2:$E$13,$B$2:$B$13,I2)`                       |
 * | 3 | 25     | L2:L{k+1} | `=MAXIFS($G$2:$G$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)`       |
 * | 4 | 25     | M2:M{k+1} | `=MINIFS($E$2:$E$13,$B$2:$B$13,I2,$D$2:$D$13,$O$3)`       |
 */

export const P4_HEADERS = { max: "Unit Tertinggi", min: "Unit Terendah", downtime: "Downtime Terlama Shift Dipantau", product: "Unit Terendah Produk Dipantau" } as const;

export const P4_TIPS = {
  maxifs: {
    id: "l03-maxifs-minifs",
    title: "`MAXIFS` dan `MINIFS`: terbesar dan terkecil bersyarat",
    body:
      "Susunannya sama dengan `SUMIFS`: kolom yang dicari nilainya dulu, lalu pasangan rentang kriteria dan kriteria. " +
      "Keduanya ada di Excel 2021; di Excel versi lama yang belum punya, rumusnya tampil `#NAME?`. Shift+F3 membuka Insert Function bila lupa namanya.",
    shortcuts: ["Shift+F3"],
  },
  zero: {
    id: "l03-minifs-tanpa-cocok",
    title: "Tanpa baris cocok, hasilnya 0",
    body:
      "`MAXIFS` dan `MINIFS` memberi 0 bila tidak ada baris yang memenuhi kriteria, bukan error. Angka 0 itu bisa menyesatkan, " +
      "jadi bila hasilnya mencurigakan, hitung barisnya dengan `COUNTIFS`. Tekan F2 untuk membuka rumus dan melihat rentang mana yang dirujuk.",
    shortcuts: ["F2"],
  },
  more: {
    id: "l03-maxifs-dua-kriteria",
    title: "Tambah syarat tanpa mengganti fungsi",
    body:
      "`MAXIFS` menerima beberapa pasangan kriteria sekaligus, jadi tidak perlu rumus array atau `MAX` bersarang. " +
      "Blok satu bagian rumus di formula bar lalu tekan F9 untuk melihat hasil sementaranya; tekan Esc supaya rumus tidak berubah.",
    shortcuts: ["F9", "Esc"],
  },
  fill: {
    id: "l03-salin-rekap-ke-bawah",
    title: "Salin rumus rekap sekaligus",
    body:
      "Setelah rumus di baris pertama tabel rekap benar, blok sampai baris terakhir tabel lalu tekan Ctrl+D. " +
      "Klik sel terakhir dan cek di formula bar: sel kriterianya ikut turun, rentang datanya tidak.",
    shortcuts: ["Ctrl+D"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P4_OUTCOMES: Outcomes = [
  ["positive", "varied"],
  ["positive", "varied"],
  ["positive", "varied"],
  ["positive", "varied"],
];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P4_OUTCOMES, () => build(random, scenario));
}

/** Excel's MAXIFS/MINIFS: 0 when no batch matches. */
const maxOr0 = (values: readonly number[]) => (values.length === 0 ? 0 : Math.max(...values));
const minOr0 = (values: readonly number[]) => (values.length === 0 ? 0 : Math.min(...values));

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const lines = scenario.lines;
  // The shift and product that leave the most lines a match, so every key can be above 0.
  const shift = bestOf(random, scenario.shifts, (s) => linesWith(lines, batches, (b) => b.shift === s && b.downtime > 0));
  const product = bestOf(random, scenario.products.map((p) => p.name), (p) => linesWith(lines, batches, (b) => b.product === p));
  const end = lines.length + 1;
  const copied = (column: string) => `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(batches, [{ column: "I", header: LINE_HEADER, values: lines, answerHeaders: Object.values(P4_HEADERS) }], [
    [PARAM_LABELS.shift, shift],
    [PARAM_LABELS.product, product],
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P4_HEADERS.max}: "Unit Diproduksi" terbesar dari batch lini di kolom I. Pakai MAXIFS. ${copied("J")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MAXIFS"), usesCriterion("I2")],
      key: tableKey("J", lines, (line) => maxOr0(pick(batches, (b) => b.line === line, (b) => b.units))),
      hints: [
        "Nilai terbesar, tapi hanya dari baris lini itu: `MAXIFS`, bukan `MAX`.",
        "Argumen pertama kolom yang dicari nilainya, lalu kolom Lini dan nama lini di tabel rekap.",
        "Kunci rentang data dengan F4; sel nama lini dibiarkan bebas.",
      ],
      tip: tipOf(P4_TIPS.maxifs),
    },
    {
      number: 2,
      prompt: `Di K2:K${end}, isi ${P4_HEADERS.min}: "Unit Diproduksi" terkecil dari batch lini itu. Pakai MINIFS. ${copied("K")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MINIFS"), usesCriterion("I2")],
      key: tableKey("K", lines, (line) => minOr0(pick(batches, (b) => b.line === line, (b) => b.units))),
      hints: [
        "Kebalikan soal 1: nilai terkecil bersyarat.",
        "`MINIFS` memakai susunan argumen yang sama dengan `MAXIFS`.",
        "Hasil 0 berarti tidak ada baris cocok; cek kriterianya bila muncul.",
      ],
      tip: tipOf(P4_TIPS.zero),
    },
    {
      number: 3,
      prompt:
        `Di L2:L${end}, isi ${P4_HEADERS.downtime}: "Downtime (menit)" terlama dari batch lini itu yang "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. Pakai MAXIFS. ${copied("L")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MAXIFS"), usesReference("$O$2"), usesCriterion("I2")],
      key: tableKey("L", lines, (line) => maxOr0(pick(batches, (b) => b.line === line && b.shift === shift, (b) => b.downtime))),
      hints: [
        "Kolom yang dicari sekarang downtime, dengan dua syarat: lini dan shift.",
        "Pasangan kedua: kolom Shift dan sel shift yang dipantau.",
        "Kunci sel shift dengan F4 sebelum menyalin.",
      ],
      tip: tipOf(P4_TIPS.more),
    },
    {
      number: 4,
      prompt:
        `Di M2:M${end}, isi ${P4_HEADERS.product}: "Unit Diproduksi" terkecil dari batch lini itu yang "Produk"-nya sama dengan ${PARAM_LABELS.product} di O3. Pakai MINIFS. ${copied("M")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `M2:M${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MINIFS"), usesReference("$O$3"), usesCriterion("I2")],
      key: tableKey("M", lines, (line) => minOr0(pick(batches, (b) => b.line === line && b.product === product, (b) => b.units))),
      hints: [
        "Terkecil dengan dua syarat: lini dan produk.",
        "Pasangan kedua: kolom Produk dan sel produk yang dipantau, bukan nama produk yang diketik.",
        "Kunci sel produk dengan F4; salin ke bawah setelah baris pertama benar.",
      ],
      tip: tipOf(P4_TIPS.fill),
    },
  ];

  return examOf("Level 3 · Practice 4", scenario, batches, `daftar lini ada di I2:I${end}; parameter soal ada di N2:O3.`, "", data, questions);
}

/** The Materi of L03-P4: examples on other sheets and situations (machine temperatures, supplier prices). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l03-p4-maxifs",
    lessonId: "maxifs-minifs",
    title: "`MAXIFS`: nilai terbesar bersyarat",
    concept: "`MAXIFS` mencari angka terbesar dari baris yang cocok saja. Kolom yang dicari nilainya ditulis paling depan.",
    example: { formula: '=MAXIFS(E6:E70,A6:A70,"Kompresor")', note: "suhu tertinggi yang pernah dicatat mesin Kompresor." },
    steps: ["Ketik `=MAXIFS(` → blok kolom angka → `,`.", "Pasangan rentang kriteria dan kriteria → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l03-p4-minifs",
    lessonId: "maxifs-minifs",
    title: "`MINIFS`: nilai terkecil bersyarat",
    concept: "`MINIFS` sama persis dengan `MAXIFS`, hanya mencari yang terkecil. Tanpa baris cocok, keduanya memberi 0, bukan error.",
    example: { formula: "=MINIFS(G6:G70,C6:C70,Z2,D6:D70,Z3)", note: "harga termurah dari pemasok di `Z2` untuk bahan di `Z3`." },
    steps: ["Tambah pasangan kriteria kedua dengan `,`.", "Hasil 0? Hitung barisnya dengan `COUNTIFS` untuk memastikan ada yang cocok."],
    shortcuts: [],
  },
];

export const practice4: LevelItem<HitungScenario> = {
  id: "L03-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
