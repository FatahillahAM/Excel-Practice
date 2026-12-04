import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { TIPS, columnKey, drawLog, drawVaried, examOf, linkChecks, logCells, sourceFile, sourceRef, sourceRows, tipOf } from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Practice 1 (`L08-P1`): the first external link. Data A1:F{n+1}
 * (n = 14–20) is the batch log the learner moves to `sumber-l08-p1.xlsx`
 * (sheet Sumber). H2:H4 name three batches and the rows they are on.
 *
 * | # | Points | Answer | Checks                                                         |
 * |---|--------|--------|----------------------------------------------------------------|
 * | 1 | 40     | I2:I4  | formula · `external_link` to the source file · value (Jumlah)   |
 * | 2 | 60     | I7:I8  | formula · `external_link` · `SUM` · value (total Jumlah, Cacat) |
 */

export const P1_FILE = sourceFile("p1");
export const P1_TIPS = [TIPS.linkFormula, TIPS.editLinks] as const;

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  // Three distinct rows of the source (2…n+1), in the order the prompt lists them.
  const picked = random.shuffle(rows.map((_, i) => i)).slice(0, 3);
  const data = {
    ...logCells(rows),
    H1: "Kode Batch",
    I1: "Jumlah",
    ...Object.fromEntries(picked.map((i, k) => [`H${k + 2}`, rows[i].code])),
    H6: "Ringkasan",
    I6: "Nilai",
    H7: "Total Jumlah",
    H8: "Total Cacat",
  };
  const where = picked.map((i, k) => `H${k + 2} di baris ${i + 2}`).join(", ");

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I4, ambil "Jumlah" (kolom E) batch yang kodenya ada di H2:H4 dengan rumus yang merujuk langsung sel di file sumber, misalnya =${sourceRef(P1_FILE)}E5. Di file sumber, batch ${where}. ${sourceRows(P1_FILE, n)}`,
      points: 40,
      sheet: DATA_SHEET,
      range: "I2:I4",
      checks: linkChecks(P1_FILE),
      key: columnKey("I", 2, picked.map((i) => rows[i].qty)),
      hints: [
        "Ketik `=` di `I2`, pindah ke file sumber dengan Ctrl+Tab, klik sel Jumlah batch itu, lalu Enter.",
        "Rumusnya harus menyebut nama file sumber; kalau yang tertulis hanya `E5` atau `Data!E5`, rumusnya masih merujuk file ini.",
      ],
      tip: tipOf(TIPS.linkFormula),
    },
    {
      number: 2,
      prompt: `Di I7, hitung total "Jumlah" seluruh batch, dan di I8 total "Cacat", dengan SUM yang range-nya ada di file sumber (kolom E dan F). ${sourceRows(P1_FILE, n)}`,
      points: 60,
      sheet: DATA_SHEET,
      range: "I7:I8",
      checks: linkChecks(P1_FILE, "SUM"),
      key: { I7: rows.reduce((sum, row) => sum + row.qty, 0), I8: rows.reduce((sum, row) => sum + row.rejects, 0) },
      hints: ["Ketik `=SUM(`, pindah ke file sumber, blok `E2` sampai baris terakhir, lalu tutup kurung dan Enter.", "Range-nya harus mencakup semua baris data, dari baris 2 sampai baris terakhir."],
      tip: tipOf(TIPS.editLinks),
    },
  ];

  return examOf("Level 8 · Practice 1", scenario, P1_FILE, n, data, questions);
}

/** The Materi of L08-P1: the steps on another pair of files (a warehouse's stock list). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l08-p1-pindah",
    lessonId: "external-link",
    title: "Pindahkan data ke file sendiri",
    concept: "Data yang dipakai banyak laporan sebaiknya disimpan di satu file sumber. Laporan cukup mengambil angkanya lewat rumus, tanpa menyalin data.",
    example: { formula: "=[stok.xlsx]Gudang!C2", note: "mengambil isi `C2` sheet `Gudang` di file `stok.xlsx`." },
    steps: [
      "Blok datanya, tekan [[Ctrl+X]].",
      "Buat workbook baru dengan [[Ctrl+N]], klik `A1`, tekan [[Ctrl+V]].",
      "Ganti nama sheet-nya, lalu File → Save As di folder yang sama dengan file laporan.",
    ],
    shortcuts: ["Ctrl+X", "Ctrl+N", "Ctrl+V"],
  },
  {
    id: "l08-p1-klik-sel",
    lessonId: "external-link",
    title: "Membuat link dengan klik",
    concept: "Cara paling aman menulis external link: ketik `=`, pindah ke file sumber, klik selnya. Excel menulis nama file dan sheet-nya sendiri.",
    example: { formula: "=[stok.xlsx]Gudang!$C$2", note: "hasil klik sel di file lain: Excel memberi tanda `$`. Hapus `$`-nya kalau rumus mau disalin ke bawah." },
    steps: ["Ketik `=` di sel laporan.", "Tekan [[Ctrl+Tab]] untuk pindah ke file sumber, klik selnya.", "Tekan Enter: Excel kembali ke file laporan."],
    shortcuts: ["Ctrl+Tab"],
  },
  {
    id: "l08-p1-sum",
    lessonId: "external-link",
    title: "`SUM` dengan range di file lain",
    concept: "Range di file lain dipakai seperti range biasa di dalam fungsi. Total di laporan ikut berubah saat isi file sumber berubah.",
    example: { formula: "=SUM([stok.xlsx]Gudang!$C$2:$C$40)", note: "total stok dari file `stok.xlsx` baris 2 sampai 40." },
    steps: ["Ketik `=SUM(` di file laporan.", "Pindah ke file sumber, blok range-nya.", "Ketik `)` lalu Enter."],
    shortcuts: [],
  },
];

export const practice1: LevelItem<LinkScenario> = {
  id: "L08-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
