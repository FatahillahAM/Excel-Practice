import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  LOG_HEADERS,
  PARAM_CELL,
  PIVOT_ANSWER,
  SHIFTS,
  TIPS,
  dataRows,
  drawLog,
  drawVaried,
  examOf,
  logRow,
  makePivot,
  paramCells,
  pivotFilter,
  pivotKey,
  pivotPresent,
  pivotSpec,
  pivotValues,
  slicerPresent,
  tableCells,
  tipOf,
} from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Practice 5 (`L07-P5`): Slicer. Data A1:F{n+1} (n = 16–22, 3–4
 * machines); O2 holds the shift to pick in the Slicer (label in N2).
 *
 * | # | Points | Checks                                                              |
 * |---|--------|---------------------------------------------------------------------|
 * | 1 | 30     | `pivot_present`: Rows Mesin, Values Sum of Jumlah                     |
 * | 2 | 35     | `slicer_present`: a Slicer of Shift linked to it                    |
 * | 3 | 35     | `pivot_filter` (Slicer Shift = O2) and `pivot_values` for that shift |
 *
 * The shift has batches on at least two machines, and filtering by it
 * changes at least one machine's total (the Slicer matters).
 */

export const P5_LABEL = "Shift Dipilih";
export const P5_TIPS = [TIPS.pivotBasic, TIPS.slicer, TIPS.slicerPick] as const;
export const P5_PIVOT = pivotSpec({ rows: ["Mesin"], values: [{ field: "Jumlah", aggregation: "sum" }] });

function generate(seed: number, scenario: PivotScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: PivotScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, { minRows: 16, maxRows: 22 });
  const n = rows.length;
  const shift = random.pick(SHIFTS);
  const picked = rows.filter((row) => row.shift === shift);
  const key = pivotKey(picked, P5_PIVOT);
  if (key.length < 2) return null;
  const all = pivotKey(rows, P5_PIVOT);
  if (all.every((cell) => key.some((k) => k.row === cell.row && k.value === cell.value))) return null;

  const data = { ...tableCells("A", LOG_HEADERS, rows.map(logRow)), ...paramCells(P5_LABEL, shift) };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `${makePivot(n)} Masukkan "Mesin" ke Rows dan "Jumlah" ke Values (Sum). ${dataRows(n)} Slicer menyusul di soal 2.`,
      points: 30,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(P5_PIVOT)],
      hints: ["Shift tidak perlu dimasukkan ke area mana pun; nanti dia jadi Slicer.", "Cek judul kolom angkanya: Sum of Jumlah."],
      tip: tipOf(TIPS.pivotBasic),
    },
    {
      number: 2,
      prompt: `Tambahkan Slicer untuk "Shift" yang tersambung ke PivotTable itu (PivotTable Analyze → Insert Slicer). ${dataRows(n)} Letak Slicer-nya bebas.`,
      points: 35,
      ...PIVOT_ANSWER,
      checks: [slicerPresent(P5_PIVOT, "Shift")],
      hints: ["Klik di dalam PivotTable dulu, baru Insert Slicer; centang Shift → OK.", "Slicer yang dibuat dari Insert → Slicer juga boleh, asal sumbernya PivotTable ini."],
      tip: tipOf(TIPS.slicer),
    },
    {
      number: 3,
      prompt: `Di Slicer itu, pilih shift sesuai isi ${PARAM_CELL}, sehingga PivotTable hanya menjumlah "Jumlah" shift tersebut. ${dataRows(n)} Pilih satu item saja.`,
      points: 35,
      ...PIVOT_ANSWER,
      checks: [pivotFilter(P5_PIVOT, "Shift", shift, "slicer"), pivotValues(P5_PIVOT, key)],
      hints: [`Klik satu tombol di Slicer yang tulisannya sama dengan \`${PARAM_CELL}\`.`, "Kalau beberapa tombol menyala, klik Clear Filter di pojok Slicer, lalu klik satu tombol saja."],
      tip: tipOf(TIPS.slicerPick),
    },
  ];

  return examOf("Level 7 · Practice 5", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}); shift yang dipilih ada di ${PARAM_CELL}.`, data, questions);
}

/** The Materi of L07-P5: a Slicer on other data (sales per region). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l07-p5-insert-slicer",
    lessonId: "slicer",
    title: "Insert Slicer",
    concept: "Slicer adalah kotak berisi tombol untuk menyaring PivotTable. Bedanya dengan Filters: pilihan yang aktif terlihat jelas.",
    example: { formula: "=SUMIFS(D2:D90,B2:B90,\"Utara\")", note: "Grand Total PivotTable setelah tombol `Utara` di Slicer Wilayah diklik." },
    steps: ["Klik di dalam PivotTable.", "PivotTable Analyze → Insert Slicer.", "Centang Wilayah → OK."],
    shortcuts: [],
  },
  {
    id: "l07-p5-pilih",
    lessonId: "slicer",
    title: "Memilih item di Slicer",
    concept: "Klik satu tombol untuk memilih satu item. Tahan tombol Ctrl sambil klik untuk beberapa item, dan Clear Filter untuk kembali ke semua.",
    example: { formula: "=COUNTIFS(B2:B90,\"Utara\")", note: "banyak baris yang ikut dihitung setelah `Utara` dipilih." },
    steps: ["Klik tombol item yang diminta.", "Terpilih lebih dari satu? Klik Clear Filter, lalu klik satu tombol saja."],
    shortcuts: [],
  },
];

export const practice5: LevelItem<PivotScenario> = {
  id: "L07-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
