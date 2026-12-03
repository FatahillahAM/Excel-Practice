import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  LOG_HEADERS,
  TIPS,
  cellChecks,
  dataRows,
  drawLog,
  drawVaried,
  examOf,
  excelUnique,
  excelUniqueRows,
  headersAt,
  listKey,
  logRow,
  spillChecks,
  spillClose,
  spillKey,
  spillRange,
  tableCells,
  tipOf,
} from "./parts";
import type { ModernScenario } from "./scenarios";

/**
 * Level 6 · Practice 1 (`L06-P1`): `UNIQUE` and `COUNTA`. Data A1:F{n+1}
 * (n = 10–14) is the batch log; 4–5 machines and 4–5 products, each repeated.
 *
 * | # | Points | Answer          | Expected formula                    |
 * |---|--------|-----------------|-------------------------------------|
 * | 1 | 25     | H2:H{m+1}       | `=UNIQUE(B2:B{n+1})`                |
 * | 2 | 25     | J2:J{p+1}       | `=UNIQUE(C2:C{n+1})`                |
 * | 3 | 25     | L2:M{k+1}       | `=UNIQUE(B2:C{n+1})`                |
 * | 4 | 25     | O2              | `=COUNTA(UNIQUE(C2:C{n+1}))`        |
 *
 * m machines, p products, k distinct machine–product pairs (k < n: at least
 * one pair repeats, so `UNIQUE` really removes a row). Prompts name only the
 * anchor: the end of a spill would give the count away.
 */

export const P1_ANSWER_HEADERS = { H: "Mesin Unik", J: "Produk Unik", L: "Pasangan Mesin", M: "Pasangan Produk", O: "Jumlah Produk Unik" } as const;
export const P1_TIPS = [TIPS.unique, TIPS.spillRef, TIPS.uniqueRows, TIPS.countaUnique] as const;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;
  const machines = excelUnique(rows.map((row) => row.machine));
  const products = excelUnique(rows.map((row) => row.product));
  const pairs = excelUniqueRows(rows.map((row) => [row.machine, row.product]));
  if (pairs.length >= n || pairs.length < 3) return null;

  const data = { ...tableCells("A", LOG_HEADERS, rows.map(logRow)), ...headersAt(P1_ANSWER_HEADERS) };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, tulis satu rumus UNIQUE yang menampilkan daftar "Mesin" tanpa dobel. ${dataRows(n)} ${spillClose("H2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("H", machines.length),
      checks: spillChecks("UNIQUE"),
      key: listKey("H", machines),
      hints: ["Isi `UNIQUE` cukup satu hal: range kolom mesin dari baris data pertama sampai terakhir.", "Sel di bawah `H2` harus kosong supaya hasilnya bisa tumpah; jangan salin rumusnya ke bawah."],
      tip: tipOf(TIPS.unique),
    },
    {
      number: 2,
      prompt: `Di J2, tulis satu rumus UNIQUE yang menampilkan daftar "Produk" tanpa dobel. ${dataRows(n)} ${spillClose("J2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("J", products.length),
      checks: spillChecks("UNIQUE"),
      key: listKey("J", products),
      hints: ["Bentuknya sama dengan soal 1, hanya kolomnya yang lain.", "Urutan hasil `UNIQUE` mengikuti kemunculan pertama di data, jadi tidak perlu diurutkan."],
      tip: tipOf(TIPS.spillRef),
    },
    {
      number: 3,
      prompt: `Di L2, tulis satu rumus UNIQUE yang menampilkan pasangan "Mesin" dan "Produk" yang berbeda (dua kolom sekaligus). ${dataRows(n)} ${spillClose("L2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("L", pairs.length, 2),
      checks: spillChecks("UNIQUE"),
      key: spillKey("L", pairs),
      hints: ["Range-nya dua kolom yang bersebelahan: mesin dan produk.", "`UNIQUE` dengan range dua kolom membuang baris yang mesin dan produknya sama persis."],
      tip: tipOf(TIPS.uniqueRows),
    },
    {
      number: 4,
      prompt: `Di O2, hitung ada berapa "Produk" yang berbeda dengan COUNTA dan UNIQUE. ${dataRows(n)} Hasilnya satu angka.`,
      points: 25,
      sheet: "Data",
      range: "O2",
      checks: cellChecks("COUNTA", "UNIQUE"),
      key: { O2: products.length },
      hints: ["Hitung isi hasil soal 2, tapi dalam satu rumus tanpa merujuk `J2`.", "`UNIQUE` di dalam, `COUNTA` di luar."],
      tip: tipOf(TIPS.countaUnique),
    },
  ];

  return examOf("Level 6 · Practice 1", scenario, `Log batch ada di sheet "Data" (A1:F${end}).`, data, questions);
}

/** The Materi of L06-P1: examples on other cells and other data (suppliers, warehouses). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l06-p1-unique",
    lessonId: "unique",
    title: "`UNIQUE`: daftar tanpa dobel",
    concept: "`UNIQUE` menampilkan tiap nilai sekali saja, sesuai urutan kemunculan pertamanya. Hasilnya tumpah (spill) ke bawah dari satu sel.",
    example: { formula: "=UNIQUE(D2:D20)", note: "nama pemasok di `D2:D20` tanpa dobel, mulai dari sel rumusnya." },
    steps: ["Klik sel kosong yang di bawahnya juga kosong.", "Ketik `=UNIQUE(` → blok kolomnya → `)` → [[Enter]].", "Jangan salin ke bawah: hasilnya tumpah sendiri."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p1-unique-dua-kolom",
    lessonId: "unique",
    title: "`UNIQUE` dua kolom",
    concept: "Kalau range-nya dua kolom, yang dibandingkan seluruh baris: satu nilai boleh muncul lagi asal pasangannya berbeda.",
    example: { formula: "=UNIQUE(F2:G30)", note: "pasangan gudang dan rak di `F2:G30` yang berbeda." },
    steps: ["Blok dua kolom yang bersebelahan sekaligus.", "Hasilnya dua kolom, jadi kedua kolom di sebelah kanan sel rumus juga harus kosong."],
    shortcuts: [],
  },
  {
    id: "l06-p1-counta-unique",
    lessonId: "unique",
    title: "`COUNTA(UNIQUE(...))`: berapa yang berbeda",
    concept: "`COUNTA` menghitung sel yang berisi. Membungkus `UNIQUE` dengannya memberi jumlah nilai berbeda dalam satu angka.",
    example: { formula: "=COUNTA(UNIQUE(D2:D20))", note: "ada berapa pemasok berbeda di `D2:D20`." },
    steps: ["Tulis `UNIQUE` dulu dan cek hasilnya.", "Klik formula bar → bungkus dengan `COUNTA(` … `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
];

export const practice1: LevelItem<ModernScenario> = {
  id: "L06-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
