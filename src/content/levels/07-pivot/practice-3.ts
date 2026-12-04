import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOG_HEADERS, PIVOT_ANSWER, TIPS, dataRows, drawLog, drawVaried, examOf, logRow, makePivot, pivotKey, pivotPresent, pivotSpec, pivotValues, tableCells, tipOf } from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Practice 3 (`L07-P3`): Value Field Settings. Data A1:F{n+1}
 * (n = 14–20, 3–4 machines).
 *
 * | # | Points | Checks                                                                      |
 * |---|--------|-----------------------------------------------------------------------------|
 * | 1 | 50     | `pivot_present`: Rows Mesin, Values Count of Kode Batch and Average of Cacat |
 * | 2 | 50     | `pivot_values`: both per Mesin                                              |
 *
 * The machines have different batch counts (Count is not one number for all).
 */

export const P3_TIPS = [TIPS.valueSettings, TIPS.twoValues] as const;
export const P3_PIVOT = pivotSpec({
  rows: ["Mesin"],
  values: [
    { field: "Kode Batch", aggregation: "count" },
    { field: "Cacat", aggregation: "average" },
  ],
});

function generate(seed: number, scenario: PivotScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: PivotScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const key = pivotKey(rows, P3_PIVOT);
  if (new Set(key.filter((cell) => cell.data === 0).map((cell) => cell.value)).size < 2) return null;
  const data = tableCells("A", LOG_HEADERS, rows.map(logRow));

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `${makePivot(n)} Masukkan "Mesin" ke Rows, lalu "Kode Batch" ke Values (Count) dan "Cacat" ke Values (Average). ${dataRows(n)} Atur agregasinya lewat Value Field Settings.`,
      points: 50,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(P3_PIVOT)],
      hints: ["Field teks seperti kode batch otomatis dihitung dengan Count saat masuk Values.", "Cacat masuk sebagai Sum; klik panahnya di area Values → Value Field Settings → Average."],
      tip: tipOf(TIPS.valueSettings),
    },
    {
      number: 2,
      prompt: `Angka PivotTable itu harus banyak batch dan rata-rata "Cacat" untuk tiap "Mesin". ${dataRows(n)} Format angka desimalnya bebas.`,
      points: 50,
      ...PIVOT_ANSWER,
      checks: [pivotValues(P3_PIVOT, key)],
      hints: ["Kalau kolom kedua masih Sum of Cacat, angkanya pasti terlalu besar.", "Mengubah jumlah desimal lewat Number Format tidak mengubah nilainya, jadi aman."],
      tip: tipOf(TIPS.twoValues),
    },
  ];

  return examOf("Level 7 · Practice 3", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}).`, data, questions);
}

/** The Materi of L07-P3: the settings on other data (orders per salesperson). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l07-p3-summarize",
    lessonId: "value-field-settings",
    title: "Ganti Sum jadi Average atau Count",
    concept: "Value Field Settings mengatur cara field di Values diringkas: Sum menjumlahkan, Count menghitung baris, Average merata-rata.",
    example: { formula: "=AVERAGEIFS(F2:F80,C2:C80,\"Rina\")", note: "angka yang tampil di Average of Nilai untuk sales `Rina`." },
    steps: ["Klik panah field di area Values → Value Field Settings.", "Tab Summarize Values By → pilih Average → OK."],
    shortcuts: [],
  },
  {
    id: "l07-p3-count",
    lessonId: "value-field-settings",
    title: "Count: berapa baris",
    concept: "Count menghitung banyak baris per label. Field teks, misalnya nomor order, otomatis jadi Count saat diseret ke Values.",
    example: { formula: "=COUNTIFS(C2:C80,\"Rina\")", note: "sama dengan Count of No Order untuk `Rina`." },
    steps: ["Seret No Order ke Values: judulnya Count of No Order.", "Field angka ingin dihitung barisnya? Ganti ke Count di Value Field Settings."],
    shortcuts: [],
  },
  {
    id: "l07-p3-dua-values",
    lessonId: "value-field-settings",
    title: "Dua field di Values",
    concept: "Area Values bisa berisi beberapa field. Tiap field menjadi satu kolom dengan agregasinya sendiri.",
    example: { formula: "=SUMIFS(F2:F80,C2:C80,\"Rina\")/COUNTIFS(C2:C80,\"Rina\")", note: "rata-rata manual: sama dengan Average of Nilai untuk `Rina`." },
    steps: ["Seret field pertama ke Values, atur agregasinya.", "Seret field kedua ke Values di bawahnya, atur agregasinya sendiri.", "Number Format di Value Field Settings mengatur desimal."],
    shortcuts: [],
  },
];

export const practice3: LevelItem<PivotScenario> = {
  id: "L07-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
