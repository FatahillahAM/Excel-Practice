import type { PivotAggregation } from "@/core/content/checks";
import type { ExamQuestion, GeneratedExam, LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  AGGREGATION_LABEL,
  LOG_HEADERS,
  PARAM_CELL,
  PIVOT_ANSWER,
  TIPS,
  byLabel,
  dataRows,
  drawLog,
  drawVaried,
  examOf,
  logRow,
  makePivot,
  paramCells,
  pivotChart,
  pivotFilter,
  pivotKey,
  pivotPresent,
  pivotSpec,
  pivotValues,
  slicerPresent,
  tableCells,
  tipOf,
  type LogField,
} from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Test (`L07-T`): P1–P5 mixed on one PivotTable. Data A1:F{n+1}
 * (n = 18–24, 3–4 machines, 3 products); O2 holds the machine to filter on
 * (label in N2). Per draw, Values is either Count of Kode Batch or Average
 * of Cacat.
 *
 * | # | Points | Checks                                                        |
 * |---|--------|---------------------------------------------------------------|
 * | 1 | 20     | `pivot_present` (Rows, Columns): Rows Produk, Columns Shift     |
 * | 2 | 25     | `pivot_values`: per Produk × Shift for the machine in O2       |
 * | 3 | 15     | `pivot_present` (Values): Count of Kode Batch / Average of Cacat |
 * | 4 | 15     | `pivot_filter`: Filters Mesin = O2                             |
 * | 5 | 15     | `pivotchart_present`: Clustered Column                         |
 * | 6 | 10     | `slicer_present`: a Slicer of Produk (every item selected)     |
 *
 * Q6 does not check the Slicer's selection itself: a Slicer that hides a
 * product changes the Q2 values, so "every item selected" is graded there.
 *
 * The machine has batches of at least two products and the keys vary.
 */

export const TEST_LABEL = "Mesin Dipilih";
export const TEST_TIPS = [TIPS.columns, TIPS.refresh, TIPS.valueSettings, TIPS.filters, TIPS.pivotChart, TIPS.slicer] as const;

/** The Test's PivotTable with its Values field of the draw. */
export function testPivot(aggregation: "count" | "average") {
  const value: { field: LogField; aggregation: PivotAggregation } = aggregation === "count" ? { field: "Kode Batch", aggregation: "count" } : { field: "Cacat", aggregation: "average" };
  return pivotSpec({ rows: ["Produk"], columns: ["Shift"], filters: ["Mesin"], values: [value] });
}

function generate(seed: number, scenario: PivotScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: PivotScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, { minRows: 18, maxRows: 24, productCount: 3 });
  const n = rows.length;
  const aggregation = random.pick(["count", "average"] as const);
  const pivot = testPivot(aggregation);
  const value = pivot.values[0];
  const machines = [...new Set(rows.map((row) => row.machine))].sort(byLabel);
  const machine = random.pick(machines);
  const picked = rows.filter((row) => row.machine === machine);
  if (new Set(picked.map((row) => row.product)).size < 2) return null;
  const key = pivotKey(picked, pivot);
  if (key.length < 3) return null;

  const data = { ...tableCells("A", LOG_HEADERS, rows.map(logRow)), ...paramCells(TEST_LABEL, machine) };
  const values = `"${value.field}" ke Values (${AGGREGATION_LABEL[value.aggregation]})`;

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `${makePivot(n)} Masukkan "Produk" ke Rows dan "Shift" ke Columns. ${dataRows(n)} Field lain menyusul di soal berikutnya.`,
      points: 20,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(pivot, ["rows", "columns"])],
      hints: ["Rows untuk label baris, Columns untuk judul kolom.", "Satu PivotTable saja untuk semua soal Test ini."],
      tip: tipOf(TIPS.columns),
    },
    {
      number: 2,
      prompt: `Angka PivotTable harus sesuai data untuk mesin di ${PARAM_CELL} saja, per "Produk" dan "Shift". ${dataRows(n)} Sel tanpa data biarkan kosong.`,
      points: 25,
      ...PIVOT_ANSWER,
      checks: [pivotValues(pivot, key)],
      hints: ["Angkanya benar sendiri kalau susunan field, agregasi, dan filter soal 3 dan 4 sudah benar.", "Data diubah? Refresh PivotTable sebelum Finish."],
      tip: tipOf(TIPS.refresh),
    },
    {
      number: 3,
      prompt: `Masukkan ${values} di PivotTable yang sama. ${dataRows(n)} Atur lewat Value Field Settings kalau perlu.`,
      points: 15,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(pivot, ["values"])],
      hints: ["Klik panah field di area Values → Value Field Settings.", "Hanya satu field di Values untuk Test ini."],
      tip: tipOf(TIPS.valueSettings),
    },
    {
      number: 4,
      prompt: `Masukkan "Mesin" ke Filters, lalu pilih mesin sesuai isi ${PARAM_CELL}. ${dataRows(n)} Pilih satu item saja.`,
      points: 15,
      ...PIVOT_ANSWER,
      checks: [pivotFilter(pivot, "Mesin", machine, "filter")],
      hints: ["Filters muncul di atas PivotTable; klik panahnya untuk memilih.", `Tulisan item harus sama dengan \`${PARAM_CELL}\`.`],
      tip: tipOf(TIPS.filters),
    },
    {
      number: 5,
      prompt: `Buat PivotChart jenis Clustered Column dari PivotTable itu. ${dataRows(n)} Letak grafiknya bebas.`,
      points: 15,
      ...PIVOT_ANSWER,
      checks: [pivotChart(pivot)],
      hints: ["Klik di dalam PivotTable → PivotTable Analyze → PivotChart.", "Pilih Column → Clustered Column."],
      tip: tipOf(TIPS.pivotChart),
    },
    {
      number: 6,
      prompt: `Tambahkan Slicer untuk "Produk" yang tersambung ke PivotTable itu, dan biarkan semua item terpilih. ${dataRows(n)} Letak Slicer-nya bebas.`,
      points: 10,
      ...PIVOT_ANSWER,
      checks: [slicerPresent(pivot, "Produk")],
      hints: ["Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer.", "Kalau ada item yang tersaring, klik Clear Filter di pojok Slicer supaya angka soal 2 tetap benar."],
      tip: tipOf(TIPS.slicer),
    },
  ];

  return examOf("Level 7 · Test", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}); mesin yang dipilih ada di ${PARAM_CELL}.`, data, questions);
}

export const levelTest: LevelItem<PivotScenario> = {
  id: "L07-T",
  kind: "test",
  number: 6,
  generate,
};
