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
  excelCompareText,
  excelUnique,
  headersAt,
  listKey,
  logRow,
  paramCells,
  spillChecks,
  spillClose,
  spillKey,
  spillRange,
  tableCells,
  tipOf,
  type LogRow,
} from "./parts";
import type { ModernScenario } from "./scenarios";

/**
 * Level 6 · Practice 3 (`L06-P3`): `SORT` and `SORTBY`, alone and around
 * `FILTER`. Data A1:F{n+1} is the batch log (distinct Jumlah: no ties); U2
 * holds a machine and U3 a shift (labels in T2:T3).
 *
 * | # | Points | Answer    | Expected formula                                       |
 * |---|--------|-----------|--------------------------------------------------------|
 * | 1 | 25     | H2:H{n+1} | `=SORTBY(A2:A{n+1},E2:E{n+1},-1)`                      |
 * | 2 | 25     | J2:J{n+1} | `=SORTBY(A2:A{n+1},B2:B{n+1},1,E2:E{n+1},-1)`          |
 * | 3 | 25     | L2:L{a+1} | `=SORT(FILTER(E2:E{n+1},B2:B{n+1}=U2),,-1)`            |
 * | 4 | 25     | N2:R{b+1} | `=SORT(FILTER(A2:E{n+1},D2:D{n+1}=U3),5,-1)`           |
 *
 * a, b ≥ 2 and below n. The orders of questions 1 and 2 differ (a machine has
 * two or more batches), so the second level of question 2 matters.
 */

export const P3_ANSWER_HEADERS = { H: "Urut Jumlah", J: "Urut Mesin", L: "Jumlah Mesin Dipilih", N: "Batch Shift Dipilih" } as const;
export const P3_LABELS = ["Mesin Dipilih", "Shift Dipilih"] as const;
export const P3_TIPS = [TIPS.sortby, TIPS.sortbyLevels, TIPS.sortFilter, TIPS.sortColumn] as const;

const byQtyDesc = (a: LogRow, b: LogRow) => b.qty - a.qty;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;

  const byQty = [...rows].sort(byQtyDesc).map((row) => row.code);
  const byMachine = [...rows].sort((a, b) => excelCompareText(a.machine, b.machine) || byQtyDesc(a, b)).map((row) => row.code);

  const machine = random.pick(excelUnique(rows.map((row) => row.machine)));
  const machineQty = rows.filter((row) => row.machine === machine).map((row) => row.qty).sort((a, b) => b - a);
  const shift = random.pick(SHIFTS);
  const shiftRows = rows.filter((row) => row.shift === shift).sort(byQtyDesc);
  if (machineQty.length < 2 || machineQty.length >= n || shiftRows.length < 2 || shiftRows.length >= n) return null;

  const data = {
    ...tableCells("A", LOG_HEADERS, rows.map(logRow)),
    ...headersAt(P3_ANSWER_HEADERS),
    ...paramCells("T", [
      [P3_LABELS[0], machine],
      [P3_LABELS[1], shift],
    ]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, tulis satu rumus SORTBY yang menampilkan "Kode Batch" semua batch, diurutkan dari "Jumlah" terbesar. ${dataRows(n)} ${spillClose("H2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("H", n),
      checks: spillChecks("SORTBY"),
      key: listKey("H", byQty),
      hints: ["Yang ditampilkan kolom kode, patokannya kolom jumlah yang sama panjang.", "Arah urutan dari besar ke kecil ditulis -1 setelah range patokannya."],
      tip: tipOf(TIPS.sortby),
    },
    {
      number: 2,
      prompt: `Di J2, tulis satu rumus SORTBY yang menampilkan "Kode Batch" semua batch, diurutkan menurut "Mesin" A ke Z, lalu "Jumlah" terbesar untuk mesin yang sama. ${dataRows(n)} ${spillClose("J2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("J", n),
      checks: spillChecks("SORTBY"),
      key: listKey("J", byMachine),
      hints: ["Patokan pertama kolom mesin dengan arah 1, patokan kedua kolom jumlah.", "Setiap patokan diikuti arahnya sendiri: 1 naik, -1 turun."],
      tip: tipOf(TIPS.sortbyLevels),
    },
    {
      number: 3,
      prompt: `Di L2, tampilkan "Jumlah" semua batch dari mesin di U2, dari yang terbesar. Pakai SORT dan FILTER. ${dataRows(n)} ${spillClose("L2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("L", machineQty.length),
      checks: spillChecks("SORT", "FILTER"),
      key: listKey("L", machineQty),
      hints: ["Saring dulu kolom jumlah dengan syarat mesin, baru urutkan hasilnya.", "Hasilnya satu kolom, jadi argumen kedua `SORT` boleh kosong; arah -1 di argumen ketiga."],
      tip: tipOf(TIPS.sortFilter),
    },
    {
      number: 4,
      prompt: `Di N2, tampilkan kolom "Kode Batch" sampai "Jumlah" (lima kolom) untuk batch pada shift di U3, diurutkan dari "Jumlah" terbesar. Pakai SORT dan FILTER. ${dataRows(n)} ${spillClose("N2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("N", shiftRows.length, 5),
      checks: spillChecks("SORT", "FILTER"),
      key: spillKey("N", shiftRows.map((row) => logRow(row).slice(0, 5))),
      hints: ["`FILTER` di sini menampilkan lima kolom sekaligus; syaratnya kolom shift.", "Patokan `SORT` adalah nomor kolom di dalam hasil: jumlah ada di kolom ke-5."],
      tip: tipOf(TIPS.sortColumn),
    },
  ];

  return examOf("Level 6 · Practice 3", scenario, `Log batch ada di sheet "Data" (A1:F${end}); mesin dan shift yang dipilih ada di U2 dan U3.`, data, questions);
}

/** The Materi of L06-P3: examples on other cells and other data (deliveries, a parts list). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l06-p3-sort",
    lessonId: "sort-sortby",
    title: "`SORT`: urutkan menurut nomor kolom",
    concept: "`SORT(array, sort_index, sort_order)` mengurutkan hasil tanpa mengubah data asli. `sort_index` nomor kolom di dalam `array`, `sort_order` 1 naik atau -1 turun.",
    example: { formula: "=SORT(A2:C25,3,-1)", note: "tabel pengiriman `A2:C25` diurutkan dari kolom ke-3 (berat) terbesar." },
    steps: ["Ketik `=SORT(` → blok tabelnya.", "Ketik `,3,-1)` → [[Enter]]: hasilnya tumpah tiga kolom."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p3-sortby",
    lessonId: "sort-sortby",
    title: "`SORTBY` dan urutan bertingkat",
    concept: "`SORTBY` mengurutkan menurut range lain, jadi kolom patokan tidak harus ikut tampil. Tambah pasangan patokan dan arah untuk urutan bertingkat.",
    example: { formula: "=SORTBY(A2:A25,D2:D25,1,C2:C25,-1)", note: "nomor surat jalan per tujuan A ke Z, lalu berat terbesar di tujuan yang sama." },
    steps: ["Ketik `=SORTBY(` → blok kolom yang ditampilkan.", "Tambah `,` patokan pertama `,1`, lalu `,` patokan kedua `,-1` → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p3-sort-filter",
    lessonId: "sort-sortby",
    title: "`SORT` membungkus `FILTER`",
    concept: "Hasil `FILTER` bisa langsung diurutkan: tulis `FILTER` di dalam `SORT`. Untuk satu kolom, `sort_index` dikosongkan tapi komanya tetap ada.",
    example: { formula: "=SORT(FILTER(C2:C25,D2:D25=H1),,-1)", note: "berat kiriman ke tujuan di `H1`, dari yang terberat." },
    steps: ["Tulis `FILTER`-nya dulu dan cek hasilnya.", "Bungkus dengan `SORT(` … `,,-1)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
];

export const practice3: LevelItem<ModernScenario> = {
  id: "L06-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
