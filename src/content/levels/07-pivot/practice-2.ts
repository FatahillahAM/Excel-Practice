import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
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
  pivotFilter,
  pivotKey,
  pivotPresent,
  pivotSpec,
  pivotValues,
  tableCells,
  tipOf,
} from "./parts";
import type { PivotScenario } from "./scenarios";

/**
 * Level 7 · Practice 2 (`L07-P2`): Columns and Filters. Data A1:F{n+1}
 * (n = 16–22, 3–4 machines, 3 products); O2 holds the product to filter on
 * (label in N2).
 *
 * | # | Points | Checks                                                                    |
 * |---|--------|---------------------------------------------------------------------------|
 * | 1 | 35     | `pivot_present`: Rows Mesin, Columns Shift, Filters Produk, Sum of Jumlah |
 * | 2 | 25     | `pivot_filter`: Filters Produk = O2                                       |
 * | 3 | 40     | `pivot_values`: Sum of Jumlah per Mesin × Shift for that product          |
 *
 * The product has batches on at least two machines (a cross table, not one
 * row), and at least one other product exists (the filter matters).
 */

export const P2_LABEL = "Produk Dipilih";
export const P2_TIPS = [TIPS.columns, TIPS.filters, TIPS.refresh] as const;
export const P2_PIVOT = pivotSpec({ rows: ["Mesin"], columns: ["Shift"], filters: ["Produk"], values: [{ field: "Jumlah", aggregation: "sum" }] });

function generate(seed: number, scenario: PivotScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: PivotScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, { minRows: 16, maxRows: 22, productCount: 3 });
  const n = rows.length;
  const products = [...new Set(rows.map((row) => row.product))].sort(byLabel);
  const product = random.pick(products);
  const picked = rows.filter((row) => row.product === product);
  if (new Set(picked.map((row) => row.machine)).size < 2) return null;
  const key = pivotKey(picked, P2_PIVOT);
  if (key.length < 3) return null;

  const data = { ...tableCells("A", LOG_HEADERS, rows.map(logRow)), ...paramCells(P2_LABEL, product) };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `${makePivot(n)} Susun: "Mesin" di Rows, "Shift" di Columns, "Produk" di Filters, dan "Jumlah" di Values (Sum). ${dataRows(n)} Filters akan muncul di atas PivotTable.`,
      points: 35,
      ...PIVOT_ANSWER,
      checks: [pivotPresent(P2_PIVOT)],
      hints: ["Ada empat kotak area di panel PivotTable Fields: Filters, Columns, Rows, Values. Seret tiap field ke kotaknya.", "Kalau field masuk ke kotak yang salah, seret lagi ke kotak yang benar atau keluarkan dari panel."],
      tip: tipOf(TIPS.columns),
    },
    {
      number: 2,
      prompt: `Di Filters PivotTable itu, pilih "Produk" sesuai isi ${PARAM_CELL}. ${dataRows(n)} Pilih satu item saja.`,
      points: 25,
      ...PIVOT_ANSWER,
      checks: [pivotFilter(P2_PIVOT, "Produk", product, "filter")],
      hints: ["Klik panah di sebelah filter di atas PivotTable, lalu klik nama produknya.", `Samakan dengan tulisan di \`${PARAM_CELL}\`; jangan centang Select Multiple Items.`],
      tip: tipOf(TIPS.filters),
    },
    {
      number: 3,
      prompt: `Angka PivotTable harus total "Jumlah" per "Mesin" dan "Shift" untuk produk di ${PARAM_CELL} saja. ${dataRows(n)} Sel tanpa data biarkan kosong.`,
      points: 40,
      ...PIVOT_ANSWER,
      checks: [pivotValues(P2_PIVOT, key)],
      hints: ["Angkanya benar sendiri kalau range sumber, susunan field, dan filter-nya sudah benar.", "Sel kosong di PivotTable berarti tidak ada batch untuk pasangan itu; jangan diisi manual."],
      tip: tipOf(TIPS.refresh),
    },
  ];

  return examOf("Level 7 · Practice 2", scenario, `Log batch ada di sheet "Data" (A1:F${n + 1}); produk yang dipilih ada di ${PARAM_CELL}.`, data, questions);
}

/** The Materi of L07-P2: the steps on other data (deliveries per driver and day). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l07-p2-columns",
    lessonId: "area-field",
    title: "Columns: tabel silang",
    concept: "Field di Columns menjadi judul kolom. Dengan satu field di Rows dan satu di Columns, PivotTable menjadi tabel silang lengkap dengan Grand Total.",
    example: { formula: "=SUMIFS(E2:E60,B2:B60,\"Andi\",C2:C60,\"Senin\")", note: "isi satu sel tabel silang: pengiriman sopir `Andi` di hari `Senin`." },
    steps: ["Seret Sopir ke Rows.", "Seret Hari ke Columns.", "Seret Berat ke Values."],
    shortcuts: [],
  },
  {
    id: "l07-p2-filters",
    lessonId: "area-field",
    title: "Filters: saring dari atas",
    concept: "Field di Filters tidak tampil sebagai baris atau kolom, tetapi menyaring seluruh PivotTable. Pilihannya muncul di atas PivotTable.",
    example: { formula: "=SUMIFS(E2:E60,D2:D60,\"Kota B\")", note: "total yang tampil di Grand Total kalau filter Kota diisi `Kota B`." },
    steps: ["Seret Kota ke Filters.", "Klik panah filter di atas PivotTable → pilih satu item → OK.", "Kembali ke semua item: pilih (All)."],
    shortcuts: [],
  },
  {
    id: "l07-p2-kosong",
    lessonId: "area-field",
    title: "Sel kosong di tabel silang",
    concept: "Sel PivotTable kosong kalau tidak ada data untuk pasangan baris dan kolom itu. Itu bukan nol yang hilang, jadi biarkan saja.",
    example: { formula: "=COUNTIFS(B2:B60,\"Andi\",C2:C60,\"Minggu\")", note: "hasil `0` berarti sel `Andi`–`Minggu` di PivotTable kosong." },
    steps: ["Jangan mengetik angka di sel PivotTable.", "Ingin tampil 0? PivotTable Options → For empty cells show: 0."],
    shortcuts: [],
  },
];

export const practice2: LevelItem<PivotScenario> = {
  id: "L07-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
