import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { TIPS, cellChecks, columnKey, dataRows, datesOf, drawLog, drawVaried, examOf, lineChart, logCells, objectAnswer, outputByDate, tipOf, type LogSize } from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Practice 4 (`L09-P4`): the trend chart. Data A1:F{n+1}
 * (n = 14–20, 5–7 days); H2:H{k+1} list the k dates.
 *
 * | # | Points | Answer | Checks                                                                 |
 * |---|--------|--------|------------------------------------------------------------------------|
 * | 1 | 50     | I2:I{k+1} | formula · `SUMIFS` · value (total Output per date)                  |
 * | 2 | 50     | I2 (anchor) | `chart_present`: Line, values Data!I2:I{k+1}, labels Data!H2:H{k+1} |
 */

export const P4_TIPS = [TIPS.sumifsDate, TIPS.lineChart] as const;
export const P4_SIZES: readonly LogSize[] = [
  [5, 3],
  [6, 3],
  [7, 2],
  [5, 4],
];

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam {
  const rows = drawLog(random, scenario, random.pick(P4_SIZES));
  const n = rows.length;
  const end = n + 1;
  const dates = datesOf(rows);
  const last = dates.length + 1;
  const data = { ...logCells(rows), H1: "Tanggal", I1: "Total Output", ...columnKey("H", 2, dates) };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I${last}, hitung total "Output" (kolom C) tiap tanggal di H2:H${last} dengan SUMIFS (kolom "Tanggal" di kolom A). ${dataRows(n)}`,
      points: 50,
      sheet: DATA_SHEET,
      range: `I2:I${last}`,
      checks: cellChecks("SUMIFS"),
      key: columnKey("I", 2, outputByDate(rows)),
      hints: [`Di \`I2\`: \`=SUMIFS($C$2:$C$${end},$A$2:$A$${end},H2)\`, lalu salin ke bawah.`, "Kriterianya sel tanggal di kolom H, jangan diketik ulang."],
      tip: tipOf(TIPS.sumifsDate),
    },
    {
      number: 2,
      prompt: `Buat Line Chart dari tabel H1:I${last}: blok H1:I${last}, lalu Insert → Insert Line or Area Chart → Line. Garisnya harus dari I2:I${last} dengan label sumbu tanggal di H2:H${last}. Posisi, ukuran, dan judul grafik bebas. ${dataRows(n)}`,
      points: 50,
      ...objectAnswer("I2"),
      checks: [lineChart(`I2:I${last}`, `H2:H${last}`)],
      hints: ["Blok judul kolomnya juga (`H1:I1`), supaya Excel memakai kolom H sebagai label sumbu.", "Kalau garisnya salah range, klik kanan grafik → Select Data, lalu Edit seri atau label sumbunya."],
      tip: tipOf(TIPS.lineChart),
    },
  ];

  return examOf("Level 9 · Practice 4", scenario, n, data, questions);
}

/** The Materi of L09-P4: the steps on another log (daily deliveries of a warehouse). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l09-p4-sumifs-tanggal",
    lessonId: "grafik-tren",
    title: "Satu titik per tanggal",
    concept: "Log harian sering berisi beberapa baris per tanggal (per mesin, per shift). Grafik tren butuh satu angka per tanggal, jadi jumlahkan dulu dengan `SUMIFS`.",
    example: { formula: "=SUMIFS($D$2:$D$40,$A$2:$A$40,H2)", note: "total kolom `D` untuk tanggal yang tertulis di `H2`." },
    steps: ["Tulis daftar tanggal di satu kolom.", "Di sebelahnya, tulis `SUMIFS` dengan kriteria sel tanggal.", "Salin ke bawah."],
    shortcuts: [],
  },
  {
    id: "l09-p4-line",
    lessonId: "grafik-tren",
    title: "Insert Line Chart",
    concept: "Line Chart cocok untuk tren: naik-turunnya angka dari hari ke hari terlihat dari arah garisnya.",
    example: { formula: "=SUM(I2:I8)", note: "grafiknya sendiri tidak memakai rumus; yang digambar adalah isi `I2:I8` yang sudah dihitung." },
    steps: ["Blok tabel ringkasnya termasuk judul kolom.", "Insert → Insert Line or Area Chart → Line.", "Geser grafiknya supaya tidak menutupi data."],
    shortcuts: [],
  },
  {
    id: "l09-p4-select-data",
    lessonId: "grafik-tren",
    title: "Select Data: cek range grafik",
    concept: "Grafik menyimpan range seri dan label sumbunya. Kalau garisnya aneh, biasanya range-nya kurang satu baris atau ikut judul.",
    example: { formula: "=Data!$I$2:$I$8", note: "bentuk range seri yang terlihat di kotak Edit Series." },
    steps: ["Klik kanan grafik → Select Data.", "Edit seri di kiri untuk range nilainya.", "Edit Horizontal (Category) Axis Labels di kanan untuk range tanggalnya."],
    shortcuts: [],
  },
];

export const practice4: LevelItem<SummaryScenario> = {
  id: "L09-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
