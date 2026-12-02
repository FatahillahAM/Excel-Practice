import { cellRef } from "@/core/content/a1";
import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  LINE_HEADER,
  PARAM_LABELS,
  PRODUCT_HEADER,
  average,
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
import { P3_TIPS } from "./practice-3";
import type { HitungScenario } from "./scenarios";

/**
 * Level 3 · Practice 5 (`L03-P5`): mixed, criteria from cells and `$`. The
 * lines in I2:I{k+1} and the shifts in J1…, a lines × shifts grid between
 * them; the products in Q2:Q{p+1}; O2 the monitored shift.
 *
 * | # | Points | Answer           | Expected formula (top cell)                               |
 * |---|--------|------------------|-----------------------------------------------------------|
 * | 1 | 40     | J2:{J+s−1}{k+1}  | `=COUNTIFS($B$2:$B$13,$I2,$C$2:$C$13,J$1)`                |
 * | 2 | 30     | R2:R{p+1}        | `=SUMIFS($E$2:$E$13,$D$2:$D$13,Q2,$C$2:$C$13,$O$2)`       |
 * | 3 | 30     | S2:S{p+1}        | `=AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)` (AVERAGEIF accepted) |
 *
 * Q1 is filled right and down, so it requires the mixed references `$I2`
 * (column locked) and `J$1` (row locked).
 */

export const P5_HEADERS = { shiftUnits: "Unit Shift Dipantau", average: "Rata-rata Unit" } as const;

export const P5_TIPS = {
  mixed: {
    id: "l03-referensi-campuran",
    title: "Tabel dua arah butuh referensi campuran",
    body:
      "Di tabel lini × shift, kolom nama lini dikunci tapi barisnya bebas, sedangkan baris nama shift dikunci tapi kolomnya bebas. " +
      "Tekan F4 berulang pada satu referensi untuk berganti: terkunci penuh, baris saja, kolom saja, lalu bebas lagi.",
    shortcuts: ["F4"],
  },
  product: {
    id: "l03-rekap-per-produk",
    title: "Rekap per produk, pola yang sama",
    body:
      "Tabel produk memakai pola yang sama dengan tabel lini: kriteria dari sel di sebelah kiri, rentang data dikunci. " +
      "Yang berubah hanya kolom kriteria di data. Salin ke bawah dengan Ctrl+D.",
    shortcuts: ["Ctrl+D"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P5_OUTCOMES: Outcomes = [["varied"], ["varied"], ["positive", "varied"]];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P5_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const shift = random.pick([...new Set(batches.map((b) => b.shift))]);
  const lines = scenario.lines;
  const shifts = scenario.shifts;
  const products = scenario.products.map((p) => p.name);
  const lineEnd = lines.length + 1;
  const productEnd = products.length + 1;
  const lastColumn = cellRef(9 + shifts.length, 1).replace(/\d+$/, "");

  const data = dataCells(
    batches,
    [
      { column: "I", header: LINE_HEADER, values: lines, answerHeaders: shifts },
      { column: "Q", header: PRODUCT_HEADER, values: products, answerHeaders: Object.values(P5_HEADERS) },
    ],
    [[PARAM_LABELS.shift, shift]],
  );
  const grid: Record<string, number> = {};
  lines.forEach((line, r) =>
    shifts.forEach((s, c) => (grid[cellRef(10 + c, r + 2)] = batches.filter((b) => b.line === line && b.shift === s).length)),
  );

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt:
        `Di J2:${lastColumn}${lineEnd}, isi tabel lini × shift: hitung batch yang "Lini"-nya sama dengan nama lini di kolom I dan "Shift"-nya sama dengan nama shift di baris 1. ` +
        `Pakai COUNTIFS. Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di J2 harus tetap benar saat disalin ke kanan sampai kolom ${lastColumn} dan ke bawah sampai baris ${lineEnd}.`,
      points: 40,
      sheet: DATA_SHEET,
      range: `J2:${lastColumn}${lineEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIFS"), usesReference("$I2"), usesReference("J$1")],
      key: grid,
      hints: [
        "Dua syarat: lini dari kolom di kiri tabel, shift dari baris di atas tabel. Keduanya diambil dari sel, tidak diketik.",
        "Saat disalin ke kanan, nama lini harus tetap di kolomnya; saat disalin ke bawah, nama shift harus tetap di barisnya.",
        "Tekan F4 berulang sampai hanya kolom yang terkunci untuk nama lini, dan hanya baris yang terkunci untuk nama shift. Rentang data dikunci penuh.",
      ],
      tip: tipOf(P5_TIPS.mixed),
    },
    {
      number: 2,
      prompt:
        `Di R2:R${productEnd}, isi ${P5_HEADERS.shiftUnits}: jumlahkan "Unit Diproduksi" batch yang "Produk"-nya sama dengan nama produk di kolom Q dan "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. ` +
        `Pakai SUMIFS. Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di R2 harus tetap benar saat disalin ke bawah sampai R${productEnd}.`,
      points: 30,
      sheet: DATA_SHEET,
      range: `R2:R${productEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("SUMIFS"), usesReference("$O$2"), usesCriterion("Q2")],
      key: tableKey("R", products, (product) => sum(pick(batches, (b) => b.product === product && b.shift === shift, (b) => b.units))),
      hints: [
        "Kriteria pertama sekarang produk, bukan lini; kriteria kedua shift yang dipantau.",
        "Kolom yang dijumlah paling depan, lalu pasangan kolom Produk dengan nama produk di tabel, dan kolom Shift dengan sel shift yang dipantau.",
        "Nama produk ikut turun; sel shift yang dipantau dan rentang data dikunci dengan F4.",
      ],
      tip: tipOf(P5_TIPS.product),
    },
    {
      number: 3,
      prompt:
        `Di S2:S${productEnd}, isi ${P5_HEADERS.average}: rata-rata "Unit Diproduksi" per batch untuk produk di kolom Q. ` +
        `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di S2 harus tetap benar saat disalin ke bawah sampai S${productEnd}.`,
      points: 30,
      sheet: DATA_SHEET,
      range: `S2:S${productEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf("AVERAGEIF", "AVERAGEIFS"), usesCriterion("Q2")],
      key: tableKey("S", products, (product) => {
        const units = pick(batches, (b) => b.product === product, (b) => b.units);
        return units.length === 0 ? 0 : average(units);
      }),
      hints: [
        "Rata-rata bersyarat dengan satu syarat: produk.",
        "Kolom yang dirata-rata paling depan, lalu kolom Produk dan nama produk di tabel.",
        "Jangan bulatkan hasilnya; atur tampilan desimal saja bila perlu.",
      ],
      tip: tipOf(P3_TIPS.averageifs),
    },
  ];

  return examOf(
    "Level 3 · Practice 5",
    scenario,
    batches,
    `daftar lini ada di I2:I${lineEnd} dengan nama shift di J1:${lastColumn}1, daftar produk di Q2:Q${productEnd}, dan parameter soal di N2:O2.`,
    "",
    data,
    questions,
  );
}

/** The Materi of L03-P5: examples on other sheets and situations (warehouse × month, overtime per section). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l03-p5-campuran",
    lessonId: "kriteria-dari-sel",
    title: "Referensi campuran: `$A5` dan `B$4`",
    concept: "`$` di depan huruf mengunci kolom, `$` di depan angka mengunci baris. Tabel dua arah memakai keduanya: satu kriteria di kolom kiri, satu di baris atas.",
    example: { formula: "=SUMIFS(Kirim!$E:$E,Kirim!$A:$A,$U5,Kirim!$C:$C,V$4)", note: "total kiriman gudang di kolom U untuk bulan di baris 4; disalin ke kanan dan ke bawah." },
    steps: ["Klik referensi di formula bar → [[F4]] berulang sampai bentuk kuncinya pas.", "Isi sel pojok kiri atas tabel → salin ke kanan [[Ctrl+R]] dan ke bawah [[Ctrl+D]]."],
    shortcuts: ["F4", "Ctrl+R", "Ctrl+D"],
  },
  {
    id: "l03-p5-kolom-penuh",
    lessonId: "kriteria-dari-sel",
    title: "Rentang terbatas atau kolom penuh",
    concept: "Rentang data boleh ditulis terbatas (`$C$5:$C$90`) atau satu kolom penuh (`C:C`). Kolom penuh tidak perlu dikunci barisnya dan ikut mencakup data baru.",
    example: { formula: '=COUNTIFS(C:C,"Lembur",F:F,W1)', note: "banyak catatan lembur untuk bagian di `W1`." },
    steps: ["Klik huruf kolom di atas sheet untuk memilih kolom penuh saat menulis rumus.", "Pastikan judul kolom tidak ikut cocok dengan kriteria."],
    shortcuts: [],
  },
];

export const practice5: LevelItem<HitungScenario> = {
  id: "L03-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
