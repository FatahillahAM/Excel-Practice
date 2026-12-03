import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOG_HEADERS, PIVOT_ANSWER, TIPS, dataRows, drawLog, drawVaried, examOf, logRow, makePivot, pivotKey, pivotPresent, pivotSpec, pivotValues, tableCells, tipOf } from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Practice 1 (`L07-P1`): the first PivotTable. Data A1:F{n+1}
 * (n = 14–20) is the batch log; 3–4 products, each repeated.
 *
 * | # | Points | Checks                                                     |
 * |---|--------|------------------------------------------------------------|
 * | 1 | 50     | `pivot_present`: Rows Produk, Values Sum of Jumlah          |
 * | 2 | 50     | `pivot_values`: Sum of Jumlah per Produk                   |
 *
 * Both questions grade the same PivotTable, found by its fields; the prompt
 * asks for it at H3 (Existing Worksheet), the answer range of both.
 */

export const P1_TIPS = [TIPS.pivotBasic, TIPS.refresh] as const;
export const P1_PIVOT = pivotSpec({ rows: ["Produk"], values: [{ field: "Jumlah", aggregation: "sum" }] });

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
      prompt: `${makePivot(n)} Masukkan "Produk" ke Rows dan "Jumlah" ke Values (Sum). ${dataRows(n)} Cukup satu PivotTable.`,
      points: 50,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(P1_PIVOT)],
      hints: ["Di panel PivotTable Fields, seret nama field ke kotak area di bawahnya: satu ke Rows, satu ke Values.", "Field angka yang masuk Values otomatis jadi Sum; cek judulnya \"Sum of ...\" di PivotTable."],
      tip: tipOf(TIPS.pivotBasic),
    },
    {
      number: 2,
      prompt: `Angka di PivotTable itu harus total "Jumlah" untuk tiap "Produk" dari seluruh data. ${dataRows(n)} Kalau datanya kamu ubah, Refresh PivotTable-nya.`,
      points: 50,
      ...PIVOT_ANSWER,
      checks: [pivotValues(P1_PIVOT, pivotKey(rows, P1_PIVOT))],
      hints: ["Pastikan range sumber PivotTable mencakup semua baris data, dari judul kolom sampai baris terakhir.", "Jangan mengetik angka di sel PivotTable; klik kanan PivotTable → Refresh kalau data berubah."],
      tip: tipOf(TIPS.refresh),
    },
  ];

  return examOf("Level 7 · Practice 1", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}).`, data, questions);
}

/** The Materi of L07-P1: the steps on another table (a warehouse's outgoing goods). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l07-p1-insert",
    lessonId: "pivottable-dasar",
    title: "Membuat PivotTable di sel tertentu",
    concept: "PivotTable meringkas data tanpa rumus. Pilih Existing Worksheet supaya PivotTable muncul di samping data, di sel yang kamu tentukan.",
    example: { formula: "=SUMIFS(D2:D40,B2:B40,\"Gudang A\")", note: "angka yang sama dengan baris `Gudang A` di PivotTable dengan Rows Gudang dan Values Sum of Qty, tanpa rumus." },
    steps: ["Klik satu sel di data → Insert → PivotTable.", "Cek Table/Range sudah mencakup judul dan semua baris.", "Pilih Existing Worksheet → klik sel tujuan di Location → OK."],
    shortcuts: [],
  },
  {
    id: "l07-p1-rows-values",
    lessonId: "area-field",
    title: "Seret field ke Rows dan Values",
    concept: "Field di Rows menjadi daftar label tanpa dobel. Field angka di Values dijumlahkan untuk tiap label.",
    example: { formula: "=SUM(D2:D40)", note: "sama dengan Grand Total PivotTable-nya: total seluruh Qty." },
    steps: ["Di panel PivotTable Fields, seret Gudang ke Rows.", "Seret Qty ke Values; judulnya jadi Sum of Qty.", "Panel hilang? Klik lagi di dalam PivotTable."],
    shortcuts: [],
  },
  {
    id: "l07-p1-refresh",
    lessonId: "pivottable-dasar",
    title: "Refresh setelah data berubah",
    concept: "PivotTable menyimpan salinan data. Setelah data sumber diubah, angka PivotTable baru ikut berubah sesudah di-Refresh.",
    example: { formula: "=GETPIVOTDATA(\"Qty\",$K$3,\"Gudang\",\"Gudang A\")", note: "mengambil angka `Gudang A` dari PivotTable di `K3`; hasilnya ikut berubah setelah Refresh." },
    steps: ["Klik di dalam PivotTable.", "Klik kanan → Refresh, atau tekan [[Alt+F5]]."],
    shortcuts: ["Alt+F5"],
  },
];

export const practice1: LevelItem<PivotScenario> = {
  id: "L07-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
