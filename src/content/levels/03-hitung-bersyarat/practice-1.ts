import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  LINE_HEADER,
  PARAM_LABELS,
  dataCells,
  drawBatches,
  drawCovering,
  examOf,
  splitLimit,
  strictOverLimit,
  tableKey,
  tipOf,
  usesAnyOf,
  usesFunctions,
  usesCriterion,
  usesReference,
  type Outcomes,
} from "./batches";
import type { HitungScenario } from "./scenarios";

/**
 * Level 3 · Practice 1 (`L03-P1`): COUNTIFS. Data A1:G{n+1} holds the
 * batches (n = 12–20); I2:I{k+1} the scenario's lines (k = 2–4); O2 the
 * monitored shift, O3 the downtime limit. Each answer is filled down the
 * lines table:
 *
 * | # | Points | Answer    | Expected formula (top cell)                               |
 * |---|--------|-----------|-----------------------------------------------------------|
 * | 1 | 30     | J2:J{k+1} | `=COUNTIFS($B$2:$B$13,I2)` (COUNTIF accepted)             |
 * | 2 | 35     | K2:K{k+1} | `=COUNTIFS($B$2:$B$13,I2,$C$2:$C$13,$O$2)`                |
 * | 3 | 35     | L2:L{k+1} | `=COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)`            |
 *
 * (`13` is the last data row.) Whole columns (`B:B`) are accepted: only the
 * values, the function and the parameter cells are checked. The keys of each
 * question are never all equal (`varied`), so one line typed into the formula
 * and copied down cannot pass.
 */

export const P1_HEADERS = { count: "Jumlah Batch", shift: "Batch Shift Dipantau", long: "Batch Downtime Lama" } as const;

export const P1_TIPS = {
  countifs: {
    id: "l03-countifs-hitung-baris",
    title: "`COUNTIFS` menghitung baris yang cocok",
    body:
      "`COUNTIFS` bekerja berpasangan: rentang kriteria, lalu kriterianya. Tambah satu pasangan lagi untuk syarat kedua; sebuah baris dihitung hanya bila semua pasangan cocok. " +
      "Ketik `=COUNTIFS(` lalu tekan Ctrl+A untuk membuka kotak Function Arguments.",
    shortcuts: ["Ctrl+A"],
  },
  lock: {
    id: "l03-kunci-rentang-data",
    title: "Kunci rentang data, biarkan sel kriteria ikut turun",
    body:
      "Saat rumus disalin ke bawah, rentang data harus tetap menunjuk baris data yang sama: klik rentangnya di formula bar lalu tekan F4. " +
      "Sel kriteria di tabel rekap justru dibiarkan tanpa tanda dolar supaya ikut turun ke lini berikutnya.",
    shortcuts: ["F4"],
  },
  operator: {
    id: "l03-kriteria-operator-sel",
    title: "Operator dan sel batas digabung dengan &",
    body:
      'Kriteria "lebih dari batas" ditulis sebagai teks operator di dalam tanda kutip, lalu &, lalu sel batasnya. ' +
      "Bila sel itu ditulis di dalam kutip, Excel membacanya sebagai teks biasa dan hasilnya 0.",
    shortcuts: ["F2"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P1_OUTCOMES: Outcomes = [["varied"], ["varied"], ["varied", strictOverLimit("L", (matching) => matching.length)]];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P1_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const shift = random.pick([...new Set(batches.map((b) => b.shift))]);
  const limit = splitLimit(random, batches.map((b) => b.downtime));
  const lines = scenario.lines;
  const end = lines.length + 1;
  const copied = (column: string) => `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(batches, [{ column: "I", header: LINE_HEADER, values: lines, answerHeaders: Object.values(P1_HEADERS) }], [
    [PARAM_LABELS.shift, shift],
    [PARAM_LABELS.downtime, limit],
  ]);
  const count = (match: (line: string) => (b: (typeof batches)[number]) => boolean) => (line: string) => batches.filter(match(line)).length;

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P1_HEADERS.count}: hitung batch yang "Lini"-nya sama dengan nama lini di kolom I pada baris itu. ${copied("J")}`,
      points: 30,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesAnyOf("COUNTIF", "COUNTIFS"), usesCriterion("I2")],
      key: tableKey("J", lines, count((line) => (b) => b.line === line)),
      hints: [
        "Yang dicari adalah banyaknya baris data, bukan jumlah unitnya. Itu tugas `COUNTIFS`.",
        "Pasangan pertama: kolom Lini di data sebagai rentang kriteria, lalu nama lini di tabel rekap sebagai kriterianya.",
        "Rentang data dikunci dengan F4 supaya tidak bergeser saat disalin; sel nama lini dibiarkan bebas.",
      ],
      tip: tipOf(P1_TIPS.countifs),
    },
    {
      number: 2,
      prompt:
        `Di K2:K${end}, isi ${P1_HEADERS.shift}: hitung batch lini itu yang "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. Pakai COUNTIFS. ${copied("K")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIFS"), usesReference("$O$2"), usesCriterion("I2")],
      key: tableKey("K", lines, count((line) => (b) => b.line === line && b.shift === shift)),
      hints: [
        "Dua syarat sekaligus: lininya cocok dan shift-nya shift yang dipantau. Tiap syarat satu pasangan di `COUNTIFS`.",
        "Pasangan kedua memakai kolom Shift di data dan sel shift yang dipantau. Jangan ketik nama shift-nya.",
        "Sel shift yang dipantau tidak boleh bergeser saat rumus disalin: kunci dengan F4, sama seperti rentang data.",
      ],
      tip: tipOf(P1_TIPS.lock),
    },
    {
      number: 3,
      prompt:
        `Di L2:L${end}, isi ${P1_HEADERS.long}: hitung batch lini itu yang "Downtime (menit)"-nya lebih dari ${PARAM_LABELS.downtime} di O3. Pakai COUNTIFS. ${copied("L")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIFS"), usesReference("$O$3"), usesCriterion("I2")],
      key: tableKey("L", lines, count((line) => (b) => b.line === line && b.downtime > limit)),
      hints: [
        "Syarat kedua bukan sama dengan, tapi lebih dari: kriterianya perlu operator.",
        "Operator ditulis sebagai teks dalam tanda kutip, lalu disambung ke sel batas dengan tanda &.",
        "Sel batas downtime dikunci dengan F4 sebelum menyalin ke bawah.",
      ],
      tip: tipOf(P1_TIPS.operator),
    },
  ];

  return examOf(
    "Level 3 · Practice 1",
    scenario,
    batches,
    `daftar lini ada di I2:I${end}; parameter soal ada di N2:O3.`,
    "",
    data,
    questions,
  );
}

/** The Materi of L03-P1: examples on other sheets and situations (warehouse returns, maintenance log). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l03-p1-countifs",
    lessonId: "countifs",
    title: "`COUNTIFS`: hitung baris yang cocok",
    concept: "`COUNTIFS` menghitung berapa baris yang memenuhi syarat. Tiap syarat ditulis berpasangan: rentang kriteria, lalu kriterianya.",
    example: { formula: '=COUNTIFS(C5:C60,"Retur")', note: "berapa baris di gudang yang statusnya Retur." },
    steps: ["Ketik `=COUNTIFS(` → blok rentang kriteria → `,`.", "Isi kriteria (teks dalam kutip atau sel) → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l03-p1-dua-syarat",
    lessonId: "countifs",
    title: "Dua syarat, dua pasangan",
    concept: "Tambah pasangan rentang–kriteria untuk tiap syarat baru. Baris dihitung hanya bila semua syarat cocok. Kriteria boleh diambil dari sel.",
    example: { formula: "=COUNTIFS(A5:A60,R1,D5:D60,R2)", note: "baris dengan gudang sama dengan `R1` dan pemasok sama dengan `R2`." },
    steps: ["Setelah pasangan pertama, ketik `,` lalu pasangan kedua.", "Klik sel kriteria di rumus → [[F4]] bila rumus akan disalin."],
    shortcuts: ["F4"],
  },
  {
    id: "l03-p1-operator",
    lessonId: "countifs",
    title: "Kriteria lebih dari / kurang dari",
    concept: "Untuk perbandingan, tulis operatornya sebagai teks dalam kutip lalu sambung ke sel batas dengan `&`.",
    example: { formula: '=COUNTIFS(D5:D60,"<"&T1)', note: "baris dengan stok kurang dari angka di `T1`." },
    steps: ["Ketik operator di dalam kutip, misalnya `\"<\"`.", "Ketik `&` lalu klik sel batasnya → [[Enter]]."],
    shortcuts: ["Enter"],
  },
];

export const practice1: LevelItem<HitungScenario> = {
  id: "L03-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
