import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { PIVOT_ANCHOR, TIPS, drawLog, drawVaried, examOf, logCells, pivotAnswer, pivotKey, pivotPresent, pivotSourceExternal, pivotSpec, pivotValues, sourceFile, sourceRows, tipOf } from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Practice 4 (`L08-P4`): a PivotTable from another file. Data
 * A1:F{n+1} is the batch log the learner moves to `sumber-l08-p4.xlsx`; the
 * PivotTable is made with Insert → PivotTable → From External Data Source
 * at H3 of Data.
 *
 * | # | Points | Checks                                                              |
 * |---|--------|---------------------------------------------------------------------|
 * | 1 | 40     | `pivot_source_external`: the cache reads `sumber-l08-p4.xlsx`        |
 * | 2 | 30     | `pivot_present`: Rows Mesin, Values Sum of Jumlah                    |
 * | 3 | 30     | `pivot_values`: Sum of Jumlah per Mesin                              |
 *
 * All three grade the same PivotTable, found by its fields (position-independent).
 */

export const P4_FILE = sourceFile("p4");
export const P4_TIPS = [TIPS.pivotExternal, TIPS.pivotExternalRefresh, TIPS.editLinks] as const;
export const P4_PIVOT = pivotSpec({ rows: ["Mesin"], values: [{ field: "Jumlah", aggregation: "sum" }] });

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const answer = pivotAnswer(PIVOT_ANCHOR);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Buat PivotTable lewat Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file sumber, lalu tabel sheet datanya (misalnya Sumber$). Pilih Existing Worksheet dan isi Location dengan sel ${PIVOT_ANCHOR} di sheet Data. ${sourceRows(n)}`,
      points: 40,
      ...answer,
      checks: [pivotSourceExternal(P4_PIVOT)],
      hints: ["PivotTable dari range di file ini tidak dihitung: sumbernya harus koneksi ke file sumber.", "Di jendela Existing Connections, klik Browse for More, cari file sumber di folder yang sama, lalu pilih tabel sheet datanya (namanya diakhiri `$`, misalnya `Sumber$`)."],
      tip: tipOf(TIPS.pivotExternal),
    },
    {
      number: 2,
      prompt: `Di PivotTable itu, masukkan "Mesin" ke Rows dan "Jumlah" ke Values (Sum). ${sourceRows(n)} Cukup satu PivotTable.`,
      points: 30,
      ...answer,
      checks: [pivotPresent(P4_PIVOT)],
      hints: ["Field-nya sama dengan judul kolom di file sumber; seret ke kotak Rows dan Values.", "Cek judulnya \"Sum of Jumlah\"; kalau tertulis Count, ubah lewat Value Field Settings."],
      tip: tipOf(TIPS.pivotExternalRefresh),
    },
    {
      number: 3,
      prompt: `Angka di PivotTable itu harus total "Jumlah" tiap "Mesin" dari seluruh data file sumber. ${sourceRows(n)} Kalau file sumber kamu ubah, simpan lalu Refresh PivotTable-nya.`,
      points: 30,
      ...answer,
      checks: [pivotValues(P4_PIVOT, pivotKey(rows, P4_PIVOT))],
      hints: ["Pastikan file sumber sudah disimpan dengan semua baris data sebelum membuat PivotTable.", "Angkanya tidak cocok? Klik kanan PivotTable → Refresh."],
      tip: tipOf(TIPS.editLinks),
    },
  ];

  return examOf("Level 8 · Practice 4", scenario, P4_FILE, n, logCells(rows), questions);
}

/** The Materi of L08-P4: the steps on another pair of files (a purchase log). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l08-p4-external-source",
    lessonId: "pivot-file-lain",
    title: "PivotTable dari file lain",
    concept: "PivotTable bisa membaca data langsung dari file sumber lewat koneksi, tanpa menyalin datanya ke file laporan.",
    example: { formula: "=SUMIFS([beli.xlsx]Log!$D:$D,[beli.xlsx]Log!$B:$B,\"Pemasok A\")", note: "angka yang sama dengan baris `Pemasok A` di PivotTable dengan Rows Pemasok dan Values Sum of Nilai." },
    steps: [
      "Insert → PivotTable → From External Data Source.",
      "Choose Connection → Browse for More, pilih file sumbernya → Open.",
      "Pilih tabel nama sheet ber-`$` (misalnya `Log$`) → OK.",
      "Existing Worksheet → klik sel tujuan → OK.",
    ],
    shortcuts: [],
  },
  {
    id: "l08-p4-fields",
    lessonId: "pivot-file-lain",
    title: "Field dari judul kolom file sumber",
    concept: "Daftar field di panel PivotTable Fields diambil dari baris judul file sumber. Seret ke Rows dan Values seperti PivotTable biasa.",
    example: { formula: "=SUM([beli.xlsx]Log!$D:$D)", note: "sama dengan Grand Total PivotTable-nya." },
    steps: ["Seret field teks ke Rows.", "Seret field angka ke Values; cek judulnya Sum of …."],
    shortcuts: [],
  },
  {
    id: "l08-p4-change-source",
    lessonId: "pivot-file-lain",
    title: "Refresh dan Change Data Source",
    concept: "Koneksi menyimpan lokasi file sumber lengkap dengan foldernya. Kalau file dipindah ke komputer lain, sambungkan ulang lalu Refresh.",
    example: { formula: "=GETPIVOTDATA(\"Nilai\",$H$3,\"Pemasok\",\"Pemasok A\")", note: "mengambil angka `Pemasok A` dari PivotTable di `H3`." },
    steps: ["File sumber diubah? Simpan, lalu tekan [[Alt+F5]] di PivotTable.", "File sumber dipindah? PivotTable Analyze → Change Data Source → Choose Connection, pilih ulang filenya."],
    shortcuts: ["Alt+F5"],
  },
];

export const practice4: LevelItem<LinkScenario> = {
  id: "L08-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
