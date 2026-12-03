import type { ExamCellValue, ExamQuestion, GeneratedExam, LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  TIPS,
  blockKey,
  columnKey,
  dataRows,
  drawBatchCodes,
  drawDate,
  drawVaried,
  examOf,
  excelDate,
  excelEdate,
  excelProper,
  excelTrim,
  headerCells,
  messyCase,
  messySpaces,
  tableCells,
  tipOf,
  usesCell,
  usesFunctions,
  valuesCheck,
  withDuplicates,
} from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Test (`L05-T`): P1–P5 mixed. Data A1:G{n+1}: u = 6–8 batches
 * (Kode Batch, Operator with extra spaces in random case, Tahun, Bulan, Tgl,
 * Umur Simpan (Bulan), Jumlah), 2 of them pasted twice (exact copies), so
 * n = u + 2. N1:O1 hold "Kode Batch" and "Jumlah" for the learner's copy.
 *
 * | # | Points | Answer    | Expected (top cell)                                             |
 * |---|--------|-----------|-----------------------------------------------------------------|
 * | 1 | 15     | H2:H{n+1} | `=PROPER(TRIM(B2))`                                             |
 * | 2 | 15     | I2:I{n+1} | `=LEFT(A2,FIND("-",A2)-1)`                                      |
 * | 3 | 20     | J2:J{n+1} | `=DATE(C2,D2,E2)`                                               |
 * | 4 | 15     | K2:K{n+1} | `=EDATE(J2,F2)`                                                 |
 * | 5 | 15     | L2:L{n+1} | `=COUNTIF($A$2:$A${n+1},A2)`                                       |
 * | 6 | 20     | N2:O{n+1} | A2:A{n+1} and G2:G{n+1} copied to N2 and O2, duplicates removed (Data → Remove Duplicates): the u batches in order, the rows below empty |
 *
 * Question 6 is graded on the values left (`values_equal_key`), not on how they got there.
 */

export const TEST_HEADERS = ["Kode Batch", "Operator", "Tahun", "Bulan", "Tgl", "Umur Simpan (Bulan)", "Jumlah"] as const;
export const TEST_ANSWER_HEADERS = ["Operator Rapi", "Kode Lini", "Tanggal Produksi", "Kedaluwarsa", "Jumlah Muncul"] as const;
export const TEST_COPY_HEADERS = ["Kode Batch", "Jumlah"] as const;
export const TEST_TIPS = [TIPS.trimProper, TIPS.leftFind, TIPS.date, TIPS.edate, TIPS.countif, TIPS.removeDuplicates] as const;

interface TestRow {
  code: string;
  line: string;
  operator: string;
  year: number;
  month: number;
  day: number;
  shelfLife: number;
  qty: number;
}

const production = (row: TestRow) => excelDate(row.year, row.month, row.day);

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam {
  const u = random.int(6, 8);
  const codes = drawBatchCodes(random, scenario, u);
  const operators = random.shuffle(scenario.operators);
  const unique: TestRow[] = codes.map((c, i) => ({
    code: c.code,
    line: c.line,
    operator: messyCase(random, messySpaces(random, operators[i % operators.length])),
    ...drawDate(random, scenario.year),
    shelfLife: random.int(scenario.shelfLife.min, scenario.shelfLife.max),
    qty: random.int(scenario.qty.min, scenario.qty.max),
  }));
  const log = withDuplicates(random, unique, 2);
  const n = log.length;
  const end = n + 1;
  const copied = (column: string) => `${dataRows(n)} Isi ${column}2 lalu salin rumusnya ke bawah sampai ${column}${end}.`;

  const data: Record<string, ExamCellValue> = {
    ...tableCells("A", TEST_HEADERS, log.map((row) => [row.code, row.operator, row.year, row.month, row.day, row.shelfLife, row.qty])),
    ...headerCells("H", TEST_ANSWER_HEADERS),
    ...headerCells("N", TEST_COPY_HEADERS),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2:H${end}, tulis "Operator" yang rapi: tanpa spasi berlebih dan tiap kata diawali huruf besar. ${copied("H")}`,
      points: 15,
      sheet: "Data",
      range: `H2:H${end}`,
      checks: [...BASE_CHECKS, usesFunctions("TRIM", "PROPER"), usesCell("B2")],
      key: columnKey("H", log, (row) => excelProper(excelTrim(row.operator))),
      hints: ["Satu fungsi merapikan spasi, satu lagi merapikan huruf.", "`TRIM` di dalam, `PROPER` di luar."],
      tip: tipOf(TIPS.trimProper),
    },
    {
      number: 2,
      prompt: `Di I2:I${end}, ambil kode lini dari "Kode Batch": semua karakter sebelum tanda - pertama (panjangnya beda-beda). ${copied("I")}`,
      points: 15,
      sheet: "Data",
      range: `I2:I${end}`,
      checks: [...BASE_CHECKS, usesFunctions("LEFT", "FIND"), usesCell("A2")],
      key: columnKey("I", log, (row) => row.line),
      hints: ["Panjang bagian depan tidak selalu sama, jadi cari dulu posisi tanda `-`.", "`LEFT` dengan jumlah karakter dari `FIND` dikurangi 1."],
      tip: tipOf(TIPS.leftFind),
    },
    {
      number: 3,
      prompt: `Di J2:J${end}, gabungkan "Tahun", "Bulan", dan "Tgl" menjadi tanggal produksi. ${copied("J")}`,
      points: 20,
      sheet: "Data",
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("DATE"), usesCell("C2")],
      key: columnKey("J", log, production),
      hints: ["Ada fungsi yang menyusun tanggal dari tiga angka.", "Urutan argumen `DATE`: tahun, bulan, tanggal."],
      tip: tipOf(TIPS.date),
    },
    {
      number: 4,
      prompt: `Di K2:K${end}, hitung tanggal kedaluwarsa: tanggal produksi di kolom J ditambah "Umur Simpan (Bulan)". ${copied("K")}`,
      points: 15,
      sheet: "Data",
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("EDATE"), usesCell("J2")],
      key: columnKey("K", log, (row) => excelEdate(production(row), row.shelfLife)),
      hints: ["Yang ditambahkan bulan, bukan hari.", "`EDATE` dengan tanggal produksi dan umur simpannya."],
      tip: tipOf(TIPS.edate),
    },
    {
      number: 5,
      prompt: `Di L2:L${end}, hitung berapa kali "Kode Batch" di baris itu muncul di seluruh kolom A. ${copied("L")}`,
      points: 15,
      sheet: "Data",
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("COUNTIF"), usesCell("A2")],
      key: columnKey("L", log, (row) => log.filter((other) => other.code === row.code).length),
      hints: ["Fungsi hitung dengan satu kriteria.", "Range kode dikunci, kriterianya kode di baris yang sama."],
      tip: tipOf(TIPS.countif),
    },
    {
      number: 6,
      prompt: `Salin A2:A${end} ke N2 dan G2:G${end} ke O2 (judulnya sudah ada di N1:O1), lalu buang baris dobelnya dengan Data → Remove Duplicates. ${dataRows(n)} Yang tersisa di N2:O${end} hanya baris unik, sisanya kosong.`,
      points: 20,
      sheet: "Data",
      range: `N2:O${end}`,
      checks: [valuesCheck],
      key: blockKey("N", unique.map((row) => [row.code, row.qty]), 2, n),
      hints: ["Kerjakan di salinan supaya data asli tetap utuh untuk soal lain.", "Blok salinan beserta judulnya → Data → Remove Duplicates, centang kedua kolom."],
      tip: tipOf(TIPS.removeDuplicates),
    },
  ];

  return examOf("Level 5 · Test", scenario, `Log produksi ada di sheet "Data" (A1:G${end}); ada beberapa baris yang tertempel dua kali.`, data, questions);
}

export const levelTest: LevelItem<RapikanScenario> = {
  id: "L05-T",
  kind: "test",
  number: 6,
  generate,
};
