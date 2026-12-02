import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  bestOf,
  linesWith,
  LINE_HEADER,
  PARAM_LABELS,
  average,
  dataCells,
  drawBatches,
  drawCovering,
  examOf,
  pick,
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
 * Level 3 · Practice 3 (`L03-P3`): AVERAGEIFS. I2:I{k+1} the lines; O2 the
 * monitored shift, O3 the downtime limit. Every key is above 0 (`positive`):
 * each line has a matching batch, so no answer is #DIV/0!.
 *
 * | # | Points | Answer    | Expected formula (top cell)                                    |
 * |---|--------|-----------|----------------------------------------------------------------|
 * | 1 | 30     | J2:J{k+1} | `=AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2)` (AVERAGEIF accepted)   |
 * | 2 | 35     | K2:K{k+1} | `=AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)`        |
 * | 3 | 35     | L2:L{k+1} | `=AVERAGEIFS($E$2:$E$13,$B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)`    |
 */

export const P3_HEADERS = { all: "Rata-rata Unit", shift: "Rata-rata Unit Shift Dipantau", long: "Rata-rata Unit Downtime Lama" } as const;

export const P3_TIPS = {
  averageifs: {
    id: "l03-averageifs-rata-rata-bersyarat",
    title: "`AVERAGEIFS`: rata-rata baris yang cocok saja",
    body:
      "`AVERAGEIFS` menjumlah baris yang cocok lalu membaginya dengan banyak baris itu. Bila tidak ada satu baris pun yang cocok, hasilnya `#DIV/0!`; " +
      "cek dulu banyak barisnya dengan `COUNTIFS`. Ketik `=AVERAGEIFS(` lalu Ctrl+A untuk melihat argumennya.",
    shortcuts: ["Ctrl+A"],
  },
  decimals: {
    id: "l03-desimal-tampilan-saja",
    title: "Desimal panjang? Atur tampilannya, jangan dibulatkan",
    body:
      "Hasil rata-rata sering berdesimal panjang. Ctrl+1 membuka Format Cells untuk mengatur jumlah desimal yang tampil; nilainya tetap utuh. " +
      "`ROUND` mengubah nilainya dan bisa membuat jawaban berbeda dari kunci.",
    shortcuts: ["Ctrl+1"],
  },
  limit: {
    id: "l03-kriteria-angka-batas",
    title: "Batas angka di sel, operatornya di kutip",
    body:
      'Untuk "lebih dari batas", tulis operatornya sebagai teks lalu sambung ke sel batas dengan &. ' +
      "Ganti angka di sel batas, rata-ratanya langsung ikut berubah tanpa mengedit rumus.",
    shortcuts: ["F2"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P3_OUTCOMES: Outcomes = [
  ["positive", "varied"],
  ["positive", "varied"],
  ["positive", "varied", strictOverLimit("L", (matching) => (matching.length === 0 ? 0 : average(matching.map((b) => b.units))))],
];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P3_OUTCOMES, () => build(random, scenario));
}

/** A key that stays a number when no batch matches (0, refused by `positive`), never NaN. */
const averageOr0 = (values: readonly number[]) => (values.length === 0 ? 0 : average(values));

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const lines = scenario.lines;
  // The shift that leaves the most lines a batch, so no average is #DIV/0!.
  const shift = bestOf(random, scenario.shifts, (s) => linesWith(lines, batches, (b) => b.shift === s));
  const limit = splitLimit(random, batches.map((b) => b.downtime));
  const end = lines.length + 1;
  const copied = (column: string) => `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(batches, [{ column: "I", header: LINE_HEADER, values: lines, answerHeaders: Object.values(P3_HEADERS) }], [
    [PARAM_LABELS.shift, shift],
    [PARAM_LABELS.downtime, limit],
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P3_HEADERS.all}: rata-rata "Unit Diproduksi" per batch untuk lini di kolom I. ${copied("J")}`,
      points: 30,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesAnyOf("AVERAGEIF", "AVERAGEIFS"), usesCriterion("I2")],
      key: tableKey("J", lines, (line) => averageOr0(pick(batches, (b) => b.line === line, (b) => b.units))),
      hints: [
        "Rata-rata hanya dari baris lini itu: `AVERAGEIFS`.",
        "Argumen pertama kolom yang dirata-rata, sesudahnya kolom Lini dan nama lini di tabel rekap.",
        "Kunci rentang data dengan F4; jangan bulatkan hasilnya.",
      ],
      tip: tipOf(P3_TIPS.averageifs),
    },
    {
      number: 2,
      prompt:
        `Di K2:K${end}, isi ${P3_HEADERS.shift}: rata-rata "Unit Diproduksi" batch lini itu yang "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. Pakai AVERAGEIFS. ${copied("K")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("AVERAGEIFS"), usesReference("$O$2"), usesCriterion("I2")],
      key: tableKey("K", lines, (line) => averageOr0(pick(batches, (b) => b.line === line && b.shift === shift, (b) => b.units))),
      hints: [
        "Tambah syarat shift sebagai pasangan kedua.",
        "Pasangan kedua memakai kolom Shift dan sel shift yang dipantau.",
        "Kunci sel shift dengan F4. Tampilan desimal boleh diatur, nilainya jangan diubah.",
      ],
      tip: tipOf(P3_TIPS.decimals),
    },
    {
      number: 3,
      prompt:
        `Di L2:L${end}, isi ${P3_HEADERS.long}: rata-rata "Unit Diproduksi" batch lini itu yang "Downtime (menit)"-nya lebih dari ${PARAM_LABELS.downtime} di O3. Pakai AVERAGEIFS. ${copied("L")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("AVERAGEIFS"), usesReference("$O$3"), usesCriterion("I2")],
      key: tableKey("L", lines, (line) => averageOr0(pick(batches, (b) => b.line === line && b.downtime > limit, (b) => b.units))),
      hints: [
        "Syarat kedua membandingkan downtime dengan batas: perlu operator lebih dari.",
        "Operator dalam tanda kutip, disambung ke sel batas dengan &.",
        "Kunci sel batas dengan F4 sebelum menyalin.",
      ],
      tip: tipOf(P3_TIPS.limit),
    },
  ];

  return examOf("Level 3 · Practice 3", scenario, batches, `daftar lini ada di I2:I${end}; parameter soal ada di N2:O3.`, "", data, questions);
}

/** The Materi of L03-P3: examples on other sheets and situations (delivery times, temperatures). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l03-p3-averageifs",
    lessonId: "averageif-averageifs",
    title: "`AVERAGEIFS`: rata-rata bersyarat",
    concept: "`AVERAGEIFS` merata-rata satu kolom dari baris yang cocok saja. Susunannya sama dengan `SUMIFS`: kolom yang dirata-rata paling depan.",
    example: { formula: '=AVERAGEIFS(D3:D90,B3:B90,"Ekspedisi A")', note: "rata-rata lama kirim (hari) untuk Ekspedisi A." },
    steps: ["Ketik `=AVERAGEIFS(` → blok kolom yang dirata-rata → `,`.", "Pasangan rentang kriteria dan kriteria → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l03-p3-div0",
    lessonId: "averageif-averageifs",
    title: "Kenapa muncul `#DIV/0!`?",
    concept: "Bila tidak ada baris yang cocok, tidak ada yang bisa dibagi dan `AVERAGEIFS` memberi `#DIV/0!`. Cek kriterianya dengan `COUNTIFS` di sel lain.",
    example: { formula: "=COUNTIFS(B3:B90,X1)", note: "0 berarti kriteria di `X1` tidak cocok dengan baris mana pun, misalnya salah eja." },
    steps: ["Tulis `COUNTIFS` dengan kriteria yang sama di sel kosong.", "Hasil 0 → periksa ejaan atau spasi di sel kriteria."],
    shortcuts: [],
  },
  {
    id: "l03-p3-format",
    lessonId: "averageif-averageifs",
    title: "Atur desimal tanpa mengubah nilai",
    concept: "Rata-rata sering berdesimal panjang. Ubah tampilannya lewat Format Cells; nilai di sel tetap utuh.",
    example: { formula: '=AVERAGEIFS(F3:F90,C3:C90,">="&Y1)', note: "rata-rata suhu oven dari baris yang tekanannya minimal angka di `Y1`." },
    steps: ["Pilih sel hasil → [[Ctrl+1]] → Number.", "Atur Decimal places → OK."],
    shortcuts: ["Ctrl+1"],
  },
];

export const practice3: LevelItem<HitungScenario> = {
  id: "L03-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
