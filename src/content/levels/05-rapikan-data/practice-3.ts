import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  TIPS,
  columnKey,
  dataRows,
  drawBatchCodes,
  drawDate,
  drawVaried,
  examOf,
  excelDate,
  excelEdate,
  excelMonth,
  excelTextDate,
  headerCells,
  tableCells,
  tipOf,
  usesCell,
  usesFunctions,
} from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Practice 3 (`L05-P3`): dates. Data A1:E{n+1} (n = 6–9): Kode Batch,
 * then the production date split into Tahun, Bulan and Tgl (as a machine
 * export gives it) and Umur Simpan in months. Keys are Excel date serials.
 *
 * | # | Points | Answer    | Expected formula (top cell)      |
 * |---|--------|-----------|----------------------------------|
 * | 1 | 25     | F2:F{n+1} | `=DATE(B2,C2,D2)`                |
 * | 2 | 15     | G2:G{n+1} | `=TEXT(F2,"dd-mm-yyyy")`         |
 * | 3 | 25     | H2:H{n+1} | `=EDATE(F2,E2)`                  |
 * | 4 | 15     | I2:I{n+1} | `=MONTH(H2)`                     |
 * | 5 | 20     | J2:J{n+1} | `=H2-F2` (or `DATEDIF(F2,H2,"d")`) |
 *
 * At least one production date is on day 29–31, so `F2+30*E2` misses at
 * least one expiry date.
 */

export const P3_HEADERS = ["Kode Batch", "Tahun", "Bulan", "Tgl", "Umur Simpan (Bulan)"] as const;
export const P3_ANSWER_HEADERS = ["Tanggal Produksi", "Tanggal Teks", "Kedaluwarsa", "Bulan Kedaluwarsa", "Masa Simpan (Hari)"] as const;
export const P3_TIPS = [TIPS.date, TIPS.text, TIPS.edate, TIPS.month, TIPS.dayDiff] as const;

export interface DatedRow {
  code: string;
  year: number;
  month: number;
  day: number;
  shelfLife: number;
}

export const productionDate = (row: DatedRow) => excelDate(row.year, row.month, row.day);
export const expiryDate = (row: DatedRow) => excelEdate(productionDate(row), row.shelfLife);

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam {
  const n = random.int(6, 9);
  const codes = drawBatchCodes(random, scenario, n);
  const rows: DatedRow[] = codes.map((c) => ({ code: c.code, ...drawDate(random, scenario.year), shelfLife: random.int(scenario.shelfLife.min, scenario.shelfLife.max) }));
  // A month's end: EDATE keeps it in range where adding 30 days per month does not.
  const late = random.int(0, n - 1);
  const lateMonth = random.pick([1, 3, 5, 8, 10]);
  rows[late] = { ...rows[late], month: lateMonth, day: random.int(29, 31) };
  const end = n + 1;
  const copied = (column: string) => `${dataRows(n)} Isi ${column}2 lalu salin rumusnya ke bawah sampai ${column}${end}.`;

  const data = {
    ...tableCells("A", P3_HEADERS, rows.map((row) => [row.code, row.year, row.month, row.day, row.shelfLife])),
    ...headerCells("F", P3_ANSWER_HEADERS),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di F2:F${end}, gabungkan "Tahun", "Bulan", dan "Tgl" menjadi satu tanggal produksi. Pakai DATE. ${copied("F")}`,
      points: 25,
      sheet: "Data",
      range: `F2:F${end}`,
      checks: [...BASE_CHECKS, usesFunctions("DATE"), usesCell("B2")],
      key: columnKey("F", rows, productionDate),
      hints: ["Urutan argumennya tahun, bulan, lalu tanggal.", "Tiga argumen `DATE` diambil dari tiga sel di baris yang sama."],
      tip: tipOf(TIPS.date),
    },
    {
      number: 2,
      prompt: `Di G2:G${end}, tulis tanggal produksi dari kolom F sebagai teks berformat dd-mm-yyyy (misalnya 05-03-${scenario.year}). Pakai TEXT. ${copied("G")}`,
      points: 15,
      sheet: "Data",
      range: `G2:G${end}`,
      checks: [...BASE_CHECKS, usesFunctions("TEXT"), usesCell("F2")],
      key: columnKey("G", rows, (row) => excelTextDate(productionDate(row))),
      hints: ["`TEXT` butuh nilainya dan kode format di antara tanda kutip.", "Kode formatnya dua huruf `d`, dua huruf `m`, empat huruf `y`, dipisah tanda `-`."],
      tip: tipOf(TIPS.text),
    },
    {
      number: 3,
      prompt: `Di H2:H${end}, hitung tanggal kedaluwarsa: tanggal produksi di kolom F ditambah "Umur Simpan (Bulan)". Pakai EDATE. ${copied("H")}`,
      points: 25,
      sheet: "Data",
      range: `H2:H${end}`,
      checks: [...BASE_CHECKS, usesFunctions("EDATE"), usesCell("F2")],
      key: columnKey("H", rows, expiryDate),
      hints: ["Umur simpannya dalam bulan, jadi jangan dikali 30.", "`EDATE` butuh tanggal awal dan jumlah bulan yang ditambahkan."],
      tip: tipOf(TIPS.edate),
    },
    {
      number: 4,
      prompt: `Di I2:I${end}, ambil nomor bulan (1–12) dari tanggal kedaluwarsa di kolom H. Pakai MONTH. ${copied("I")}`,
      points: 15,
      sheet: "Data",
      range: `I2:I${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MONTH"), usesCell("H2")],
      key: columnKey("I", rows, (row) => excelMonth(expiryDate(row))),
      hints: ["Yang dibaca tanggal kedaluwarsa, bukan tanggal produksi.", "`MONTH` cukup diberi satu argumen: sel tanggalnya."],
      tip: tipOf(TIPS.month),
    },
    {
      number: 5,
      prompt: `Di J2:J${end}, hitung masa simpan dalam hari: selisih tanggal kedaluwarsa (kolom H) dan tanggal produksi (kolom F). ${copied("J")}`,
      points: 20,
      sheet: "Data",
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesCell("H2")],
      key: columnKey("J", rows, (row) => expiryDate(row) - productionDate(row)),
      hints: ["Tanggal di Excel sebenarnya angka hari, jadi bisa dikurangkan langsung.", "Tanggal akhir dikurangi tanggal awal; kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General."],
      tip: tipOf(TIPS.dayDiff),
    },
  ];

  return examOf("Level 5 · Practice 3", scenario, `Data batch ada di sheet "Data" (A1:E${end}).`, data, questions);
}

/** The Materi of L05-P3: examples on other dates (contracts, maintenance). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l05-p3-date",
    lessonId: "fungsi-tanggal",
    title: "`DATE`: tahun, bulan, tanggal jadi satu",
    concept: "`DATE` menyusun tanggal dari tiga angka. Hasilnya nomor seri tanggal: bisa dihitung, diurutkan, dan diformat.",
    example: { formula: "=DATE(L4,M4,N4)", note: "2025, 7, dan 14 di `L4:N4` menjadi tanggal 14 Juli 2025." },
    steps: ["Ketik `=DATE(` → klik sel tahun → `,` → sel bulan → `,` → sel tanggal → `)`.", "Kalau tampil angka 45000-an, tekan [[Ctrl+Shift+3]] untuk format tanggal."],
    shortcuts: ["Ctrl+Shift+3"],
  },
  {
    id: "l05-p3-text",
    lessonId: "fungsi-tanggal",
    title: "`TEXT` dan `YEAR`/`MONTH`/`DAY`",
    concept: "`TEXT` menulis tanggal sebagai teks berformat. `YEAR`, `MONTH`, dan `DAY` mengambil satu bagian tanggal sebagai angka.",
    example: { formula: "=TEXT(K9,\"dd-mm-yyyy\")", note: "tanggal servis 3 Februari 2025 di `K9` menjadi teks `\"03-02-2025\"`." },
    steps: ["Tulis kode format di antara tanda kutip; kode format tanggal bisa berbeda kalau Excel memakai bahasa lain.", "Pakai `MONTH(K9)` kalau yang dibutuhkan angka bulannya saja."],
    shortcuts: [],
  },
  {
    id: "l05-p3-edate",
    lessonId: "fungsi-tanggal",
    title: "`EDATE` dan selisih hari",
    concept: "`EDATE` menambah sejumlah bulan ke sebuah tanggal. Dua tanggal yang dikurangkan memberi jumlah hari di antaranya.",
    example: { formula: "=EDATE(P2,6)-P2", note: "kontrak mulai 31 Agustus 2025 di `P2`: enam bulan kemudian 28 Februari 2026, jadi 181 hari." },
    steps: ["`EDATE` untuk menambah bulan, pengurangan biasa untuk menghitung hari.", "Hasil selisih tampil sebagai tanggal? Ubah format selnya ke General dengan [[Ctrl+Shift+~]]."],
    shortcuts: ["Ctrl+Shift+~"],
  },
];

export const practice3: LevelItem<RapikanScenario> = {
  id: "L05-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
