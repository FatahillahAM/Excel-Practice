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
  sum,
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
 * Level 3 · Practice 2 (`L03-P2`): SUMIFS. I2:I{k+1} the lines; O2 the
 * monitored shift, O3 the monitored product.
 *
 * | # | Points | Answer    | Expected formula (top cell)                               |
 * |---|--------|-----------|-----------------------------------------------------------|
 * | 1 | 25     | J2:J{k+1} | `=SUMIFS($E$2:$E$13,$B$2:$B$13,I2)` (SUMIF accepted)      |
 * | 2 | 25     | K2:K{k+1} | `=SUMIFS($F$2:$F$13,$B$2:$B$13,I2)` (SUMIF accepted)      |
 * | 3 | 25     | L2:L{k+1} | `=SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)`       |
 * | 4 | 25     | M2:M{k+1} | `=SUMIFS($G$2:$G$13,$B$2:$B$13,I2,$D$2:$D$13,$O$3)`       |
 *
 * The Excel fixture item of Level 3 (README.md › L03-P2).
 */

export const P2_HEADERS = { units: "Total Unit", defects: "Total Cacat", shift: "Unit Shift Dipantau", product: "Downtime Produk Dipantau" } as const;

export const P2_TIPS = {
  order: {
    id: "l03-sumifs-rentang-jumlah-dulu",
    title: "`SUMIFS`: kolom yang dijumlah ditulis paling depan",
    body:
      "Beda dengan `SUMIF`, argumen pertama `SUMIFS` adalah kolom yang dijumlah, baru sesudahnya pasangan rentang kriteria dan kriteria. " +
      "Semua rentang harus sama tinggi; kalau tidak, hasilnya `#VALUE!`. Lupa urutannya? Shift+F3 membuka Insert Function.",
    shortcuts: ["Shift+F3"],
  },
  check: {
    id: "l03-cek-total-dengan-filter",
    title: "Cek total dengan filter dan status bar",
    body:
      "Nyalakan filter dengan Ctrl+Shift+L, saring satu lini, lalu blok kolom yang dijumlah: status bar di bawah menampilkan Sum. " +
      "Angkanya harus sama dengan hasil rumusmu. Matikan lagi filternya dengan Ctrl+Shift+L sebelum Finish.",
    shortcuts: ["Ctrl+Shift+L"],
  },
  twoCriteria: {
    id: "l03-dua-kriteria-sumifs",
    title: "Syarat tambahan, pasangan tambahan",
    body:
      "Setiap syarat baru di `SUMIFS` adalah satu pasangan baru: rentang kriteria lalu kriterianya. " +
      "Kriteria dari sel parameter dikunci supaya tidak bergeser saat rumus disalin.",
    shortcuts: ["F4"],
  },
  textCell: {
    id: "l03-kriteria-teks-dari-sel",
    title: "Kriteria teks dari sel, bukan diketik",
    body:
      "Nama produk yang diketik di rumus mudah salah eja dan harus diganti satu per satu. Merujuk sel yang berisi nama produk membuat rekap ikut berubah begitu isi sel itu diganti. " +
      "Besar-kecil huruf tidak berpengaruh pada kriteria.",
    shortcuts: ["F4"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P2_OUTCOMES: Outcomes = [["positive", "varied"], ["varied"], ["varied"], ["positive", "varied"]];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P2_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const shift = random.pick([...new Set(batches.map((b) => b.shift))]);
  const lines = scenario.lines;
  // The product that leaves the most lines a batch with downtime, so every key of Q4 can be above 0.
  const product = bestOf(random, scenario.products.map((p) => p.name), (p) => linesWith(lines, batches, (b) => b.product === p && b.downtime > 0));
  const end = lines.length + 1;
  const copied = (column: string) => `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(batches, [{ column: "I", header: LINE_HEADER, values: lines, answerHeaders: Object.values(P2_HEADERS) }], [
    [PARAM_LABELS.shift, shift],
    [PARAM_LABELS.product, product],
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P2_HEADERS.units}: jumlahkan "Unit Diproduksi" semua batch yang "Lini"-nya sama dengan nama lini di kolom I. ${copied("J")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesAnyOf("SUMIF", "SUMIFS"), usesCriterion("I2")],
      key: tableKey("J", lines, (line) => sum(pick(batches, (b) => b.line === line, (b) => b.units))),
      hints: [
        "Yang dijumlah kolom Unit Diproduksi, tapi hanya baris lini itu: penjumlahan bersyarat, tugas `SUMIFS`.",
        "Argumen pertama `SUMIFS` kolom yang dijumlah; sesudahnya kolom Lini dan nama lini di tabel rekap.",
        "Semua rentang data dikunci dengan F4; sel nama lini dibiarkan bebas supaya ikut turun.",
      ],
      tip: tipOf(P2_TIPS.order),
    },
    {
      number: 2,
      prompt: `Di K2:K${end}, isi ${P2_HEADERS.defects}: jumlahkan "Unit Cacat" batch lini itu. ${copied("K")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesAnyOf("SUMIF", "SUMIFS"), usesCriterion("I2")],
      key: tableKey("K", lines, (line) => sum(pick(batches, (b) => b.line === line, (b) => b.defects))),
      hints: [
        "Polanya sama dengan soal 1; hanya kolom yang dijumlah yang berbeda.",
        "Ganti rentang jumlah dengan kolom Unit Cacat, kriteria tetap kolom Lini dan nama lini.",
        "Cocokkan satu lini dengan filter: total cacatnya harus sama dengan hasil rumus.",
      ],
      tip: tipOf(P2_TIPS.check),
    },
    {
      number: 3,
      prompt:
        `Di L2:L${end}, isi ${P2_HEADERS.shift}: jumlahkan "Unit Diproduksi" batch lini itu yang "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. Pakai SUMIFS. ${copied("L")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("SUMIFS"), usesReference("$O$2"), usesCriterion("I2")],
      key: tableKey("L", lines, (line) => sum(pick(batches, (b) => b.line === line && b.shift === shift, (b) => b.units))),
      hints: [
        "Dua syarat: lini dan shift. `SUMIFS` menerima keduanya sebagai dua pasangan.",
        "Pasangan kedua memakai kolom Shift dan sel shift yang dipantau, bukan nama shift yang diketik.",
        "Sel shift yang dipantau dikunci dengan F4 supaya tetap sama di setiap baris rekap.",
      ],
      tip: tipOf(P2_TIPS.twoCriteria),
    },
    {
      number: 4,
      prompt:
        `Di M2:M${end}, isi ${P2_HEADERS.product}: jumlahkan "Downtime (menit)" batch lini itu yang "Produk"-nya sama dengan ${PARAM_LABELS.product} di O3. Pakai SUMIFS. ${copied("M")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `M2:M${end}`,
      checks: [...BASE_CHECKS, usesFunctions("SUMIFS"), usesReference("$O$3"), usesCriterion("I2")],
      key: tableKey("M", lines, (line) => sum(pick(batches, (b) => b.line === line && b.product === product, (b) => b.downtime))),
      hints: [
        "Yang dijumlah sekarang downtime, dengan syarat lini dan produk.",
        "Pasangan kedua: kolom Produk dan sel produk yang dipantau.",
        "Kunci sel produk dengan F4. Lini yang tidak membuat produk itu memang hasilnya 0.",
      ],
      tip: tipOf(P2_TIPS.textCell),
    },
  ];

  return examOf("Level 3 · Practice 2", scenario, batches, `daftar lini ada di I2:I${end}; parameter soal ada di N2:O3.`, "", data, questions);
}

/** The Materi of L03-P2: examples on other sheets and situations (purchasing, overtime). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l03-p2-sumifs",
    lessonId: "sumif-sumifs",
    title: "`SUMIFS`: jumlah dengan syarat",
    concept: "`SUMIFS` menjumlah satu kolom, tapi hanya baris yang memenuhi syarat. Kolom yang dijumlah ditulis paling depan.",
    example: { formula: '=SUMIFS(F4:F80,A4:A80,"Solar")', note: "total liter pembelian yang jenisnya Solar." },
    steps: ["Ketik `=SUMIFS(` → blok kolom yang dijumlah → `,`.", "Blok rentang kriteria → `,` → kriteria → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l03-p2-sumif-vs-sumifs",
    lessonId: "sumif-sumifs",
    title: "`SUMIF` atau `SUMIFS`?",
    concept: "`SUMIF` hanya untuk satu syarat dan kolom jumlahnya di belakang. `SUMIFS` bisa satu atau banyak syarat, jadi lebih aman dibiasakan.",
    example: { formula: "=SUMIFS(H4:H80,C4:C80,W1,D4:D80,W2)", note: "jam lembur bagian di `W1` pada bulan di `W2`." },
    steps: ["Tiap syarat tambahan: `,` rentang kriteria `,` kriteria.", "Cek urutan argumen di kotak Function Arguments: ketik `=SUMIFS(` → [[Ctrl+A]]."],
    shortcuts: ["Ctrl+A"],
  },
  {
    id: "l03-p2-salin-rekap",
    lessonId: "kriteria-dari-sel",
    title: "Satu rumus untuk seluruh tabel rekap",
    concept: "Rentang data dikunci dengan `$` supaya tidak bergeser, sel kriteria di tabel rekap dibiarkan bebas supaya ikut turun.",
    example: { formula: "=SUMIFS($K$4:$K$80,$A$4:$A$80,V3)", note: "`V3` berisi jenis bahan bakar; disalin ke bawah menjadi `V4`, `V5`, dan seterusnya." },
    steps: ["Klik tiap rentang di rumus → [[F4]].", "Blok rumus sampai baris terakhir tabel rekap → [[Ctrl+D]]."],
    shortcuts: ["F4", "Ctrl+D"],
  },
];

export const practice2: LevelItem<HitungScenario> = {
  id: "L03-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
