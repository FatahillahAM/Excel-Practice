import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOG_HEADERS, TIPS, drawLog, drawVaried, examOf, isTable, logCells, logRow, querySourceFile, sourceFile, sourceRows, tableCells, tipOf, valuesCheck } from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Practice 5 (`L08-P5`): Power Query from another workbook. Data
 * A1:F{n+1} is the batch log the learner moves to `sumber-l08-p5.xlsx`; the
 * query reads that file (Data → Get Data → From File → From Workbook, sheet
 * Sumber) and loads it as a Table at H1 of Data (Close & Load To). The
 * result is the log itself, in its order.
 *
 * | # | Points | Answer      | Checks                                                                 |
 * |---|--------|-------------|------------------------------------------------------------------------|
 * | 1 | 40     | H2:I{n+1}   | values (Kode Batch, Mesin) · `query_source_file`                        |
 * | 2 | 60     | J2:M{n+1}   | values (Produk…Cacat) · Table over H1:M{n+1} · `query_source_file`      |
 */

export const P5_FILE = sourceFile("p5");
export const P5_TIPS = [TIPS.queryFromFile, TIPS.queryLoad] as const;
/** Where the query's result is loaded (its header row). */
export const P5_RESULT_COLUMN = "H";

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;
  // The loaded Table: the log's cells moved to H1:M{n+1}.
  const result = tableCells(P5_RESULT_COLUMN, LOG_HEADERS, rows.map(logRow));
  const keyOf = (columns: string) => Object.fromEntries(Object.entries(result).filter(([ref]) => columns.includes(ref.replace(/\d+$/, "")) && Number(ref.replace(/^[A-Z]+/, "")) >= 2));

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Buat query lewat Data → Get Data → From File → From Workbook, pilih file ${P5_FILE}, lalu sheet Sumber di Navigator. Muat hasilnya dengan Load To (atau Close & Load To) → Table → Existing worksheet di sel H1 sheet Data. ${sourceRows(P5_FILE, n)} Kolom "Kode Batch" dan "Mesin" hasilnya ada di H2:I${end}.`,
      points: 40,
      sheet: DATA_SHEET,
      range: `H2:I${end}`,
      checks: [valuesCheck, querySourceFile(P5_FILE)],
      key: keyOf("HI"),
      hints: ["From Table/Range membaca data di file ini; untuk soal ini pakai From Workbook supaya query membaca file sumber.", "Di Navigator, klik nama sheet `Sumber`, lalu tombol panah di sebelah Load → Load To."],
      tip: tipOf(TIPS.queryFromFile),
    },
    {
      number: 2,
      prompt: `Hasil query yang sama harus berupa tabel di H1:M${end} dengan judul kolom yang sama dengan file sumber. ${sourceRows(P5_FILE, n)} Kolom "Produk" sampai "Cacat" hasilnya ada di J2:M${end}.`,
      points: 60,
      sheet: DATA_SHEET,
      range: `J2:M${end}`,
      checks: [valuesCheck, isTable(`H1:M${end}`, LOG_HEADERS), querySourceFile(P5_FILE)],
      key: keyOf("JKLM"),
      hints: ["Pilih Table dan Existing worksheet di jendela Import Data, lalu klik sel `H1`.", "Judul kolom tidak muncul di baris 1? Di Power Query Editor, pakai Use First Row as Headers."],
      tip: tipOf(TIPS.queryLoad),
    },
  ];

  return examOf("Level 8 · Practice 5", scenario, P5_FILE, n, logCells(rows), questions);
}

/** The Materi of L08-P5: the steps on another pair of files (a supplier list). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l08-p5-from-workbook",
    lessonId: "power-query-file-lain",
    title: "Get Data dari workbook lain",
    concept: "Power Query bisa membaca sheet dari file lain. Query mencatat lokasi filenya, jadi setiap Refresh mengambil isi terbaru file itu.",
    example: { formula: "=ROWS(Pemasok)", note: "banyak baris tabel hasil query bernama `Pemasok` di file laporan." },
    steps: ["Data → Get Data → From File → From Workbook.", "Pilih file sumbernya → Import.", "Di Navigator, klik nama sheet-nya untuk melihat isinya."],
    shortcuts: [],
  },
  {
    id: "l08-p5-load-to",
    lessonId: "power-query-file-lain",
    title: "Load To: tabel di sel tertentu",
    concept: "Hasil query dimuat sebagai Excel Table di sel yang kamu pilih. Jangan mengetik di dalam tabel itu, karena isinya diganti setiap Refresh.",
    example: { formula: "=SUM(Pemasok[Nilai])", note: "total kolom `Nilai` tabel hasil query; ikut berubah setelah Refresh." },
    steps: ["Di Navigator, klik panah di tombol Load → Load To.", "Pilih Table → Existing worksheet → klik sel tujuan → OK.", "File sumber berubah? Data → Refresh All dengan [[Ctrl+Alt+F5]]."],
    shortcuts: ["Ctrl+Alt+F5"],
  },
  {
    id: "l08-p5-data-source",
    lessonId: "power-query-file-lain",
    title: "File sumber pindah folder",
    concept: "Kalau file sumber dipindah, Refresh gagal karena query mencari di folder lama. Ganti lokasinya lewat Data Source Settings.",
    example: { formula: "=COUNTA(Pemasok[Kode])", note: "cek jumlah baris setelah Refresh berhasil." },
    steps: ["Data → Get Data → Data Source Settings.", "Pilih sumber lama → Change Source → Browse, pilih file barunya.", "Close, lalu Refresh All."],
    shortcuts: [],
  },
];

export const practice5: LevelItem<LinkScenario> = {
  id: "L08-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
