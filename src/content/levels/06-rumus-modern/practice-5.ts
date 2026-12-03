import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  LOG_HEADERS,
  SHIFTS,
  TIPS,
  dataRows,
  drawLog,
  drawVaried,
  examOf,
  excelUnique,
  filtered,
  headersAt,
  listKey,
  logRow,
  paramCells,
  sortText,
  spillChecks,
  spillClose,
  spillRange,
  tableCells,
  tipOf,
} from "./parts";
import type { ModernScenario } from "./scenarios";

/**
 * Level 6 · Practice 5 (`L06-P5`): dynamic array functions combined, and a
 * simple `SEQUENCE`. Data A1:F{n+1} is the batch log; O2 holds a shift and O3
 * a reject limit (labels in N2:N3).
 *
 * | # | Points | Answer    | Expected formula                                       |
 * |---|--------|-----------|--------------------------------------------------------|
 * | 1 | 35     | H2:H{a+1} | `=SORT(UNIQUE(FILTER(C2:C{n+1},D2:D{n+1}=O2)))`        |
 * | 2 | 30     | J2:J{n+1} | `=SEQUENCE(COUNTA(A2:A{n+1}))`                         |
 * | 3 | 35     | L2:L{b+1} | `=SORT(UNIQUE(FILTER(B2:B{n+1},F2:F{n+1}>O3)))`        |
 *
 * For questions 1 and 3 the filtered list holds a repeat (so `UNIQUE`
 * matters), its unique list is not already A to Z (so `SORT` matters), and
 * a, b ≥ 2.
 */

export const P5_ANSWER_HEADERS = { H: "Produk Shift Dipilih", J: "No Urut", L: "Mesin Cacat Tinggi" } as const;
export const P5_LABELS = ["Shift Dipilih", "Batas Cacat"] as const;
export const P5_TIPS = [TIPS.sortUniqueFilter, TIPS.sequence, TIPS.stepByStep] as const;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

/** `SORT(UNIQUE(list))` when `list` has a repeat and its unique values are not already sorted, else `null`. */
export function sortedUniqueThatMatters(list: readonly string[]): string[] | null {
  const unique = excelUnique(list);
  const sorted = sortText(unique);
  if (unique.length === list.length || unique.length < 2 || sorted.every((value, i) => value === unique[i])) return null;
  return sorted;
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, { minRows: 11, maxRows: 14 });
  const n = rows.length;
  const end = n + 1;

  const shift = random.pick(SHIFTS);
  const products = sortedUniqueThatMatters(filtered(rows, (row) => row.shift === shift, (row) => row.product));
  const rejects = rows.map((row) => row.rejects);
  const limit = random.int(Math.min(...rejects), Math.max(...rejects) - 1);
  const machines = sortedUniqueThatMatters(filtered(rows, (row) => row.rejects > limit, (row) => row.machine));
  if (products === null || machines === null) return null;

  const data = {
    ...tableCells("A", LOG_HEADERS, rows.map(logRow)),
    ...headersAt(P5_ANSWER_HEADERS),
    ...paramCells("N", [
      [P5_LABELS[0], shift],
      [P5_LABELS[1], limit],
    ]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, tampilkan daftar "Produk" yang dibuat pada shift di O2, tanpa dobel dan urut A ke Z. Pakai SORT, UNIQUE, dan FILTER dalam satu rumus. ${dataRows(n)} ${spillClose("H2")}`,
      points: 35,
      sheet: "Data",
      range: spillRange("H", products.length),
      checks: spillChecks("SORT", "UNIQUE", "FILTER"),
      key: listKey("H", products),
      hints: ["Paling dalam `FILTER` kolom produk dengan syarat shift.", "Bungkus hasilnya dengan `UNIQUE`, lalu bungkus lagi dengan `SORT`."],
      tip: tipOf(TIPS.sortUniqueFilter),
    },
    {
      number: 2,
      prompt: `Di J2, buat nomor urut 1, 2, 3, dan seterusnya sebanyak baris data, dengan SEQUENCE dan COUNTA supaya ikut bertambah kalau data bertambah. ${dataRows(n)} ${spillClose("J2")}`,
      points: 30,
      sheet: "Data",
      range: spillRange("J", n),
      checks: spillChecks("SEQUENCE", "COUNTA"),
      key: listKey("J", Array.from({ length: n }, (_, i) => i + 1)),
      hints: ["Argumen pertama `SEQUENCE` adalah jumlah baris yang dibuat.", "Jangan ketik angkanya: hitung isi kolom kode batch dengan `COUNTA`."],
      tip: tipOf(TIPS.sequence),
    },
    {
      number: 3,
      prompt: `Di L2, tampilkan daftar "Mesin" yang punya batch dengan "Cacat" lebih dari O3, tanpa dobel dan urut A ke Z. Pakai SORT, UNIQUE, dan FILTER dalam satu rumus. ${dataRows(n)} ${spillClose("L2")}`,
      points: 35,
      sheet: "Data",
      range: spillRange("L", machines.length),
      checks: spillChecks("SORT", "UNIQUE", "FILTER"),
      key: listKey("L", machines),
      hints: ["Bentuknya sama dengan soal 1; yang disaring kolom mesin, syaratnya kolom cacat.", "Syarat lebih dari memakai tanda `>` dan sel batasnya."],
      tip: tipOf(TIPS.stepByStep),
    },
  ];

  return examOf("Level 6 · Practice 5", scenario, `Log batch ada di sheet "Data" (A1:F${end}); shift dan batas cacat ada di O2 dan O3.`, data, questions);
}

/** The Materi of L06-P5: examples on other cells and other data (deliveries, attendance). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l06-p5-gabung",
    lessonId: "gabung-array-dinamis",
    title: "`SORT(UNIQUE(FILTER(...)))`",
    concept: "Fungsi array dinamis bisa saling membungkus. Baca dari dalam: `FILTER` menyaring, `UNIQUE` membuang dobel, `SORT` mengurutkan.",
    example: { formula: "=SORT(UNIQUE(FILTER(D2:D60,B2:B60=K2)))", note: "nama kurir yang mengirim ke kota di `K2`, sekali saja, urut A ke Z." },
    steps: ["Tulis `FILTER`-nya dulu di sel kosong dan cek.", "Klik formula bar → bungkus dengan `UNIQUE(` … `)`.", "Bungkus lagi dengan `SORT(` … `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p5-sequence",
    lessonId: "gabung-array-dinamis",
    title: "`SEQUENCE`: deret nomor otomatis",
    concept: "`SEQUENCE(rows)` membuat angka 1 sampai `rows` ke bawah. Isi `rows` dengan `COUNTA` supaya panjangnya mengikuti data.",
    example: { formula: "=SEQUENCE(COUNTA(B2:B40))", note: "nomor urut 1, 2, 3, … sebanyak nama karyawan yang terisi di `B2:B40`." },
    steps: ["Klik sel paling atas kolom nomor.", "Ketik `=SEQUENCE(COUNTA(` → blok kolom data → `))` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
];

export const practice5: LevelItem<ModernScenario> = {
  id: "L06-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
