import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { AFTER, BASE_CHECKS, BEFORE, LOG_SIZES, TIPS, average, cellChecks, dataRows, drawLog, drawVaried, examOf, inPeriod, logCells, sum, tipOf, valueCheck } from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Practice 2 (`L09-P2`): before vs after the kaizen. Data
 * A1:F{n+1} (n = 15–20); I1:J1 hold the periods (`Sebelum`, `Sesudah`),
 * H2:H3 the measures.
 *
 * | # | Points | Answer | Checks                                                    |
 * |---|--------|--------|-----------------------------------------------------------|
 * | 1 | 25     | I2:J2  | formula · `AVERAGEIFS` · value (average Output per period) |
 * | 2 | 25     | I3:J3  | formula · `SUMIFS` · value (total Downtime per period)     |
 * | 3 | 20     | K2:K3  | formula · value (Sesudah − Sebelum)                        |
 * | 4 | 30     | L2:L3  | formula · value ((Sesudah − Sebelum) / Sebelum)            |
 */

export const P2_TIPS = [TIPS.averageifs, TIPS.sumifsPeriod, TIPS.difference, TIPS.percentChange] as const;

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam {
  const rows = drawLog(random, scenario, random.pick(LOG_SIZES));
  const n = rows.length;
  const end = n + 1;
  const [before, after] = [BEFORE, AFTER].map((period) => inPeriod(rows, period));
  const avg = [average(before.map((row) => row.output)), average(after.map((row) => row.output))];
  const down = [sum(before.map((row) => row.downtime)), sum(after.map((row) => row.downtime))];
  const data = {
    ...logCells(rows),
    H1: "Ukuran",
    I1: BEFORE,
    J1: AFTER,
    K1: "Selisih",
    L1: "% Perubahan",
    H2: "Rata-rata Output",
    H3: "Total Downtime (menit)",
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:J2, hitung rata-rata "Output" (kolom C) untuk tiap periode dengan AVERAGEIFS. Kriterianya kolom "Periode" (kolom F) sama dengan judul kolom di I1 dan J1. ${dataRows(n)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: "I2:J2",
      checks: cellChecks("AVERAGEIFS"),
      key: { I2: avg[0], J2: avg[1] },
      hints: [`Urutan argumennya: range rata-rata dulu (\`$C$2:$C$${end}\`), lalu range kriteria (\`$F$2:$F$${end}\`) dan kriterianya (\`I$1\`).`, "Kunci range dengan `$` supaya rumus di `I2` bisa disalin ke `J2`."],
      tip: tipOf(TIPS.averageifs),
    },
    {
      number: 2,
      prompt: `Di I3:J3, hitung total "Downtime (menit)" (kolom E) untuk tiap periode dengan SUMIFS, kriterianya judul kolom di I1 dan J1. ${dataRows(n)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: "I3:J3",
      checks: cellChecks("SUMIFS"),
      key: { I3: down[0], J3: down[1] },
      hints: ["Bentuknya sama dengan baris 2, hanya fungsinya `SUMIFS` dan range jumlahnya kolom E.", "Range jumlah dan range kriteria harus sama panjang."],
      tip: tipOf(TIPS.sumifsPeriod),
    },
    {
      number: 3,
      prompt: `Di K2:K3, hitung selisihnya: nilai Sesudah dikurangi nilai Sebelum di baris yang sama. ${dataRows(n)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: "K2:K3",
      checks: [...BASE_CHECKS, valueCheck],
      key: { K2: avg[1] - avg[0], K3: down[1] - down[0] },
      hints: ["`K2` cukup `=J2-I2`, lalu salin ke `K3`.", "Selisih downtime yang negatif berarti downtime turun."],
      tip: tipOf(TIPS.difference),
    },
    {
      number: 4,
      prompt: `Di L2:L3, hitung % perubahan: selisih dibagi nilai Sebelum. Jangan dikali 100; tampilkan sebagai persen dengan Ctrl+Shift+%. ${dataRows(n)}`,
      points: 30,
      sheet: DATA_SHEET,
      range: "L2:L3",
      checks: [...BASE_CHECKS, valueCheck],
      key: { L2: (avg[1] - avg[0]) / avg[0], L3: (down[1] - down[0]) / down[0] },
      hints: ["`L2` bisa `=K2/I2` atau `=(J2-I2)/I2`.", "Pembaginya nilai Sebelum (kolom I), bukan Sesudah."],
      tip: tipOf(TIPS.percentChange),
    },
  ];

  return examOf("Level 9 · Practice 2", scenario, n, data, questions);
}

/** The Materi of L09-P2: the steps on another log (a packing line before and after a new layout). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l09-p2-averageifs",
    lessonId: "before-after",
    title: "`AVERAGEIFS`: rata-rata per periode",
    concept: "Untuk membandingkan sebelum dan sesudah perbaikan, hitung rata-rata tiap periode dari log yang sama, dengan kriteria kolom periode.",
    example: { formula: "=AVERAGEIFS($D$2:$D$41,$E$2:$E$41,I$1)", note: "rata-rata kolom `D` untuk baris yang kolom `E`-nya sama dengan judul di `I1` (misalnya `Lama`)." },
    steps: ["Tulis nama periode sebagai judul kolom, misalnya `I1` dan `J1`.", "Tulis rumus di `I2` dengan kriteria `I$1`.", "Salin ke `J2`: kriterianya ikut bergeser ke `J$1`."],
    shortcuts: ["F4"],
  },
  {
    id: "l09-p2-sumifs",
    lessonId: "before-after",
    title: "`SUMIFS`: total per periode",
    concept: "Total yang dibandingkan, misalnya menit downtime, dijumlah per periode dengan `SUMIFS` dan kriteria yang sama.",
    example: { formula: "=SUMIFS($F$2:$F$41,$E$2:$E$41,I$1)", note: "total kolom `F` untuk periode di `I1`." },
    steps: ["Range jumlah dulu, lalu pasangan range kriteria dan kriterianya.", "Kunci range dengan [[F4]], biarkan baris judul kriteria terkunci (`I$1`)."],
    shortcuts: ["F4"],
  },
  {
    id: "l09-p2-perubahan",
    lessonId: "before-after",
    title: "Selisih dan % perubahan",
    concept: "Selisih menunjukkan berapa banyak angkanya berubah; % perubahan menunjukkan seberapa besar perubahan itu dibanding angka awal.",
    example: { formula: "=(J2-I2)/I2", note: "dari 480 ke 540: (540 − 480) / 480 = 0,125, tampil 12,5% setelah diformat persen." },
    steps: ["Selisih: `=J2-I2` (sesudah dikurangi sebelum).", "% perubahan: selisih dibagi nilai sebelum.", "Format persen dengan [[Ctrl+Shift+%]]."],
    shortcuts: ["Ctrl+Shift+%"],
  },
];

export const practice2: LevelItem<SummaryScenario> = {
  id: "L09-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
