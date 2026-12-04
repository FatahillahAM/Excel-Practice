import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOG_HEADERS, PIVOT_ANSWER, TIPS, dataRows, drawLog, drawVaried, examOf, logRow, makePivot, pivotChart, pivotKey, pivotPresent, pivotSpec, pivotValues, tableCells, tipOf } from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Practice 4 (`L07-P4`): PivotChart. Data A1:F{n+1} (n = 14–20,
 * 3–4 products).
 *
 * | # | Points | Checks                                                      |
 * |---|--------|-------------------------------------------------------------|
 * | 1 | 30     | `pivot_present`: Rows Produk, Values Sum of Cacat            |
 * | 2 | 30     | `pivot_values`: Sum of Cacat per Produk                     |
 * | 3 | 40     | `pivotchart_present`: a Clustered Column PivotChart of it    |
 */

export const P4_TIPS = [TIPS.chartCheck, TIPS.refresh, TIPS.pivotChart] as const;
export const P4_PIVOT = pivotSpec({ rows: ["Produk"], values: [{ field: "Cacat", aggregation: "sum" }] });

function generate(seed: number, scenario: PivotScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: PivotScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const data = tableCells("A", LOG_HEADERS, rows.map(logRow));

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `${makePivot(n)} Masukkan "Produk" ke Rows dan "Cacat" ke Values (Sum). ${dataRows(n)} PivotTable ini jadi sumber grafik di soal 3.`,
      points: 30,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(P4_PIVOT)],
      hints: ["Yang diringkas kali ini cacatnya, bukan jumlah produksinya.", "Cek judul kolom angkanya di PivotTable: harus Sum of Cacat."],
      tip: tipOf(TIPS.chartCheck),
    },
    {
      number: 2,
      prompt: `Angka PivotTable itu harus total "Cacat" untuk tiap "Produk". ${dataRows(n)} Jangan mengetik angka di PivotTable.`,
      points: 30,
      ...PIVOT_ANSWER,
      checks: [pivotValues(P4_PIVOT, pivotKey(rows, P4_PIVOT))],
      hints: ["Range sumbernya harus sampai baris data terakhir.", "Kalau data diubah, Refresh dulu sebelum Finish."],
      tip: tipOf(TIPS.refresh),
    },
    {
      number: 3,
      prompt: `Buat PivotChart jenis Clustered Column dari PivotTable itu (PivotTable Analyze → PivotChart). ${dataRows(n)} Letak grafiknya bebas.`,
      points: 40,
      ...PIVOT_ANSWER,
      checks: [pivotChart(P4_PIVOT)],
      hints: ["Klik dulu di dalam PivotTable supaya tab PivotTable Analyze muncul.", "Di jendela Insert Chart pilih Column, lalu ikon pertama: Clustered Column."],
      tip: tipOf(TIPS.pivotChart),
    },
  ];

  return examOf("Level 7 · Practice 4", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}).`, data, questions);
}

/** The Materi of L07-P4: a chart of other data (complaints per branch). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l07-p4-pivotchart",
    lessonId: "pivotchart",
    title: "PivotChart dari PivotTable",
    concept: "PivotChart adalah grafik yang tersambung ke PivotTable. Kalau PivotTable disaring atau diubah, grafiknya ikut.",
    example: { formula: "=SUMIFS(C2:C50,A2:A50,\"Cabang Timur\")", note: "tinggi batang `Cabang Timur` di PivotChart dengan Rows Cabang dan Sum of Keluhan." },
    steps: ["Klik di dalam PivotTable.", "PivotTable Analyze → PivotChart.", "Pilih Column → Clustered Column → OK."],
    shortcuts: [],
  },
  {
    id: "l07-p4-jenis",
    lessonId: "pivotchart",
    title: "Clustered Column atau Clustered Bar",
    concept: "Clustered Column menggambar batang tegak, Clustered Bar batang mendatar. Untuk membandingkan beberapa item, Clustered Column paling umum.",
    example: { formula: "=MAX(C2:C50)", note: "batang tertinggi di grafik tidak pernah lebih tinggi dari total terbesar di PivotTable." },
    steps: ["Jenis salah? Klik grafiknya → Design → Change Chart Type.", "Pilih Column → Clustered Column → OK."],
    shortcuts: [],
  },
  {
    id: "l07-p4-ikut",
    lessonId: "pivotchart",
    title: "Grafik ikut berubah",
    concept: "PivotChart selalu menggambar isi PivotTable. Ganti field atau filter di PivotTable, dan grafiknya langsung menyesuaikan.",
    example: { formula: "=GETPIVOTDATA(\"Keluhan\",$F$3,\"Cabang\",\"Cabang Timur\")", note: "angka batang `Cabang Timur`, diambil dari PivotTable di `F3`." },
    steps: ["Saring PivotTable lewat Filters atau Slicer.", "Lihat grafiknya: batang yang tersaring ikut hilang."],
    shortcuts: [],
  },
];

export const practice4: LevelItem<PivotScenario> = {
  id: "L07-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
