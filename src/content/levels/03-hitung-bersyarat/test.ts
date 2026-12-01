import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem } from "@/core/content/level-module";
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
  splitLimit,
  strictOverLimit,
  sum,
  tableKey,
  tipOf,
  usesAnyOf,
  usesFunctions,
  usesCriterion,
  usesReference,
  type Outcomes,
} from "./batches";
import { P1_HEADERS, P1_TIPS } from "./practice-1";
import { P2_HEADERS, P2_TIPS } from "./practice-2";
import { P3_TIPS } from "./practice-3";
import { P4_HEADERS, P4_TIPS } from "./practice-4";
import { P5_HEADERS } from "./practice-5";
import type { HitungScenario } from "./scenarios";

/**
 * Level 3 · Test (`L03-T`): six questions (the instruction-line cap) over the
 * whole level, no time limit, passed at 80. Lines in I2:I{k+1} (answers J…M),
 * products in Q2:Q{p+1} (answers R, S); O2 the monitored shift, O3 the
 * downtime limit.
 *
 * | # | Points | Answer    | Expected formula (top cell)                                  |
 * |---|--------|-----------|--------------------------------------------------------------|
 * | 1 | 15     | J2:J{k+1} | `=COUNTIFS($B$2:$B$13,I2)` (COUNTIF accepted)                |
 * | 2 | 20     | K2:K{k+1} | `=COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)`               |
 * | 3 | 15     | L2:L{k+1} | `=SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)`          |
 * | 4 | 15     | M2:M{k+1} | `=MAXIFS($E$2:$E$13,$B$2:$B$13,I2)`                          |
 * | 5 | 20     | R2:R{p+1} | `=AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)` (AVERAGEIF accepted) |
 * | 6 | 15     | S2:S{p+1} | `=SUMIFS($F$2:$F$13,$D$2:$D$13,Q2)` (SUMIF accepted)         |
 *
 * Tips are the practices' own cards (one id, one card).
 */

export const TEST_HEADERS = {
  count: P1_HEADERS.count,
  long: P1_HEADERS.long,
  shift: P2_HEADERS.shift,
  max: P4_HEADERS.max,
  average: P5_HEADERS.average,
  defects: P2_HEADERS.defects,
} as const;

export const TEST_TIPS = {
  countifs: P1_TIPS.countifs,
  operator: P1_TIPS.operator,
  twoCriteria: P2_TIPS.twoCriteria,
  maxifs: P4_TIPS.maxifs,
  averageifs: P3_TIPS.averageifs,
  order: P2_TIPS.order,
} as const;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const TEST_OUTCOMES: Outcomes = [["varied"], ["varied", strictOverLimit("K", (matching) => matching.length)], ["varied"], ["positive", "varied"], ["positive", "varied"], ["varied"]];

function generate(seed: number, scenario: HitungScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(TEST_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: HitungScenario): GeneratedExam {
  const batches = drawBatches(random, scenario);
  const shift = random.pick([...new Set(batches.map((b) => b.shift))]);
  const limit = splitLimit(random, batches.map((b) => b.downtime));
  const lines = scenario.lines;
  const products = scenario.products.map((p) => p.name);
  const lineEnd = lines.length + 1;
  const productEnd = products.length + 1;
  const copied = (column: string, end: number) => `Data batch ada di baris 2 sampai ${batches.length + 1}. Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(
    batches,
    [
      { column: "I", header: LINE_HEADER, values: lines, answerHeaders: [TEST_HEADERS.count, TEST_HEADERS.long, TEST_HEADERS.shift, TEST_HEADERS.max] },
      { column: "Q", header: PRODUCT_HEADER, values: products, answerHeaders: [TEST_HEADERS.average, TEST_HEADERS.defects] },
    ],
    [
      [PARAM_LABELS.shift, shift],
      [PARAM_LABELS.downtime, limit],
    ],
  );

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${lineEnd}, isi ${TEST_HEADERS.count}: hitung batch yang "Lini"-nya sama dengan nama lini di kolom I. ${copied("J", lineEnd)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `J2:J${lineEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf("COUNTIF", "COUNTIFS"), usesCriterion("I2")],
      key: tableKey("J", lines, (line) => batches.filter((b) => b.line === line).length),
      hints: [
        "Banyaknya baris, bukan jumlah unit: `COUNTIFS`.",
        "Rentang kriteria kolom Lini di data, kriterianya nama lini di tabel rekap.",
        "Kunci rentang data dengan F4; nama lini dibiarkan ikut turun.",
      ],
      tip: tipOf(TEST_TIPS.countifs),
    },
    {
      number: 2,
      prompt:
        `Di K2:K${lineEnd}, isi ${TEST_HEADERS.long}: hitung batch lini itu yang "Downtime (menit)"-nya lebih dari ${PARAM_LABELS.downtime} di O3. Pakai COUNTIFS. ${copied("K", lineEnd)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: `K2:K${lineEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIFS"), usesReference("$O$3"), usesCriterion("I2")],
      key: tableKey("K", lines, (line) => batches.filter((b) => b.line === line && b.downtime > limit).length),
      hints: [
        "Dua syarat: lini, dan downtime lebih dari batas.",
        "Kriteria lebih dari ditulis sebagai operator dalam kutip yang disambung ke sel batas dengan &.",
        "Kunci sel batas dengan F4 sebelum menyalin.",
      ],
      tip: tipOf(TEST_TIPS.operator),
    },
    {
      number: 3,
      prompt:
        `Di L2:L${lineEnd}, isi ${TEST_HEADERS.shift}: jumlahkan "Unit Diproduksi" batch lini itu yang "Shift"-nya sama dengan ${PARAM_LABELS.shift} di O2. Pakai SUMIFS. ${copied("L", lineEnd)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `L2:L${lineEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("SUMIFS"), usesReference("$O$2"), usesCriterion("I2")],
      key: tableKey("L", lines, (line) => sum(pick(batches, (b) => b.line === line && b.shift === shift, (b) => b.units))),
      hints: [
        "Penjumlahan dengan dua syarat: lini dan shift.",
        "Kolom yang dijumlah paling depan, lalu dua pasangan kriteria.",
        "Sel shift yang dipantau dikunci dengan F4.",
      ],
      tip: tipOf(TEST_TIPS.twoCriteria),
    },
    {
      number: 4,
      prompt: `Di M2:M${lineEnd}, isi ${TEST_HEADERS.max}: "Unit Diproduksi" terbesar dari batch lini itu. Pakai MAXIFS. ${copied("M", lineEnd)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `M2:M${lineEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("MAXIFS"), usesCriterion("I2")],
      key: tableKey("M", lines, (line) => Math.max(0, ...pick(batches, (b) => b.line === line, (b) => b.units))),
      hints: [
        "Nilai terbesar per lini: `MAXIFS`, bukan `MAX`.",
        "Kolom yang dicari nilainya paling depan, lalu kolom Lini dan nama lini.",
        "Kunci rentang data dengan F4.",
      ],
      tip: tipOf(TEST_TIPS.maxifs),
    },
    {
      number: 5,
      prompt: `Di R2:R${productEnd}, isi ${TEST_HEADERS.average}: rata-rata "Unit Diproduksi" per batch untuk produk di kolom Q. ${copied("R", productEnd)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: `R2:R${productEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf("AVERAGEIF", "AVERAGEIFS"), usesCriterion("Q2")],
      key: tableKey("R", products, (product) => {
        const units = pick(batches, (b) => b.product === product, (b) => b.units);
        return units.length === 0 ? 0 : average(units);
      }),
      hints: [
        "Rata-rata bersyarat per produk.",
        "Kolom yang dirata-rata paling depan, lalu kolom Produk dan nama produk di tabel.",
        "Jangan bulatkan hasilnya.",
      ],
      tip: tipOf(TEST_TIPS.averageifs),
    },
    {
      number: 6,
      prompt: `Di S2:S${productEnd}, isi ${TEST_HEADERS.defects}: jumlahkan "Unit Cacat" batch produk itu. ${copied("S", productEnd)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `S2:S${productEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf("SUMIF", "SUMIFS"), usesCriterion("Q2")],
      key: tableKey("S", products, (product) => sum(pick(batches, (b) => b.product === product, (b) => b.defects))),
      hints: [
        "Penjumlahan bersyarat per produk.",
        "Kolom Unit Cacat yang dijumlah, kriterianya kolom Produk dan nama produk di tabel.",
        "Kunci rentang data dengan F4 sebelum menyalin.",
      ],
      tip: tipOf(TEST_TIPS.order),
    },
  ];

  return examOf(
    "Level 3 · Test",
    scenario,
    batches,
    `daftar lini ada di I2:I${lineEnd}, daftar produk di Q2:Q${productEnd}, parameter soal di N2:O3.`,
    "Test ini tanpa batas waktu; lulus dengan skor 80. ",
    data,
    questions,
  );
}

export const levelTest: LevelItem<HitungScenario> = {
  id: "L03-T",
  kind: "test",
  number: 6,
  generate,
};
