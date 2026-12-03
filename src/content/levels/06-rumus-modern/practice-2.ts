import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  IF_EMPTY_TEXT,
  LOG_HEADERS,
  SHIFTS,
  TIPS,
  cellChecks,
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
  spillChecks,
  spillClose,
  spillRange,
  tableCells,
  tipOf,
} from "./parts";
import type { ModernScenario } from "./scenarios";

/**
 * Level 6 · Practice 2 (`L06-P2`): `FILTER` with one and two criteria and its
 * if_empty argument. Data A1:F{n+1} is the batch log; the criteria are in
 * Q2:Q6 (labels in P2:P6): a machine, a shift, two products and a reject limit
 * above every batch of that machine (so question 4 finds nothing).
 *
 * | # | Points | Answer    | Expected formula                                                   |
 * |---|--------|-----------|--------------------------------------------------------------------|
 * | 1 | 25     | H2:H{a+1} | `=FILTER(A2:A{n+1},B2:B{n+1}=Q2)`                                  |
 * | 2 | 25     | J2:J{b+1} | `=FILTER(A2:A{n+1},(B2:B{n+1}=Q2)*(D2:D{n+1}=Q3))`                 |
 * | 3 | 25     | L2:L{c+1} | `=FILTER(A2:A{n+1},(C2:C{n+1}=Q4)+(C2:C{n+1}=Q5))`                 |
 * | 4 | 25     | N2        | `=FILTER(A2:A{n+1},(B2:B{n+1}=Q2)*(F2:F{n+1}>Q6),"Tidak ada")`     |
 *
 * a, b, c ≥ 2 and below n (the filter really drops rows; b < a, so the second
 * criterion matters). Question 4's key is the if_empty text: without it
 * `FILTER` shows `#CALC!`. Question 4 is an if_empty-only question: the
 * draw never has a match, so the value check is what proves the third
 * argument is there (no checker reads a function's arguments, so the 3rd
 * argument itself is not required by a separate check).
 */

export const P2_ANSWER_HEADERS = { H: "Batch Mesin", J: "Batch Mesin dan Shift", L: "Batch Dua Produk", N: "Batch Cacat Tinggi" } as const;
export const P2_LABELS = ["Mesin Dipilih", "Shift Dipilih", "Produk 1", "Produk 2", "Batas Cacat"] as const;
export const P2_TIPS = [TIPS.filter, TIPS.filterAnd, TIPS.filterOr, TIPS.ifEmpty] as const;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;
  const code = (row: { code: string }) => row.code;

  const machine = random.pick(excelUnique(rows.map((row) => row.machine)));
  const ofMachine = filtered(rows, (row) => row.machine === machine, code);
  const shifts = SHIFTS.filter((shift) => {
    const count = rows.filter((row) => row.machine === machine && row.shift === shift).length;
    return count >= 2 && count < ofMachine.length;
  });
  if (ofMachine.length < 3 || ofMachine.length >= n || shifts.length === 0) return null;
  const shift = random.pick(shifts);
  const ofShift = filtered(rows, (row) => row.machine === machine && row.shift === shift, code);

  const [productA, productB] = random.shuffle(excelUnique(rows.map((row) => row.product)));
  const ofProducts = filtered(rows, (row) => row.product === productA || row.product === productB, code);
  if (ofProducts.length < 2 || ofProducts.length >= n) return null;

  const machineMax = Math.max(...rows.filter((row) => row.machine === machine).map((row) => row.rejects));
  const overallMax = Math.max(...rows.map((row) => row.rejects));
  if (machineMax >= overallMax) return null;
  const limit = random.int(machineMax, overallMax - 1);

  const data = {
    ...tableCells("A", LOG_HEADERS, rows.map(logRow)),
    ...headersAt(P2_ANSWER_HEADERS),
    ...paramCells("P", [
      [P2_LABELS[0], machine],
      [P2_LABELS[1], shift],
      [P2_LABELS[2], productA],
      [P2_LABELS[3], productB],
      [P2_LABELS[4], limit],
    ]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, tulis satu rumus FILTER yang menampilkan "Kode Batch" semua batch dari mesin di sel Q2. ${dataRows(n)} ${spillClose("H2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("H", ofMachine.length),
      checks: spillChecks("FILTER"),
      key: listKey("H", ofMachine),
      hints: ["Argumen pertama range yang ditampilkan, argumen kedua syarat berupa perbandingan kolom mesin dengan satu sel.", "Rujuk sel `Q2` di syaratnya, jangan ketik nama mesinnya."],
      tip: tipOf(TIPS.filter),
    },
    {
      number: 2,
      prompt: `Di J2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch dari mesin di Q2 yang juga dikerjakan pada shift di Q3. ${dataRows(n)} ${spillClose("J2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("J", ofShift.length),
      checks: spillChecks("FILTER"),
      key: listKey("J", ofShift),
      hints: ["Dua syarat yang harus benar dua-duanya: syarat mesin dan syarat shift.", "Tulis tiap syarat dalam kurung, lalu kalikan keduanya dengan `*`."],
      tip: tipOf(TIPS.filterAnd),
    },
    {
      number: 3,
      prompt: `Di L2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch yang "Produk"-nya sama dengan Q4 atau Q5. ${dataRows(n)} ${spillClose("L2")}`,
      points: 25,
      sheet: "Data",
      range: spillRange("L", ofProducts.length),
      checks: spillChecks("FILTER"),
      key: listKey("L", ofProducts),
      hints: ["Cukup salah satu syarat yang benar: produk sama dengan sel pertama, atau sama dengan sel kedua.", "Kedua syarat dalam kurung masing-masing, lalu dijumlah dengan `+`."],
      tip: tipOf(TIPS.filterOr),
    },
    {
      number: 4,
      prompt: `Di N2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch dari mesin di Q2 dengan "Cacat" lebih dari Q6; kalau tidak ada, tampilkan teks Tidak ada. ${dataRows(n)} Kalau tidak ada yang cocok, hasilnya cukup satu sel.`,
      points: 25,
      sheet: "Data",
      range: "N2",
      checks: cellChecks("FILTER"),
      key: { N2: IF_EMPTY_TEXT },
      hints: ["Syaratnya dua dan harus benar dua-duanya, seperti soal 2, tapi kolom kedua dibandingkan dengan lebih besar.", "Isi argumen ketiga `FILTER` dengan teks pesannya dalam tanda kutip."],
      tip: tipOf(TIPS.ifEmpty),
    },
  ];

  return examOf("Level 6 · Practice 2", scenario, `Log batch ada di sheet "Data" (A1:F${end}); syarat penyaringan ada di Q2:Q6.`, data, questions);
}

/** The Materi of L06-P2: examples on other cells and other data (a parts warehouse). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l06-p2-filter-satu",
    lessonId: "filter",
    title: "`FILTER` dengan satu syarat dari sel",
    concept: "`FILTER(array, include)` menampilkan baris yang syaratnya benar. Syarat yang merujuk sel membuat hasilnya ikut berubah saat isi sel itu diganti.",
    example: { formula: "=FILTER(A2:A40,E2:E40=K1)", note: "kode part di kolom A yang gudangnya sama dengan isi `K1`." },
    steps: ["Ketik `=FILTER(` → blok kolom yang ditampilkan → `,`.", "Blok kolom syarat → ketik `=` → klik sel syarat → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p2-filter-dua",
    lessonId: "filter",
    title: "Dua syarat: `*` untuk dan, `+` untuk atau",
    concept: "Kurung tiap syarat. Dikalikan `*`: baris lolos kalau kedua syarat benar. Dijumlah `+`: baris lolos kalau salah satu benar.",
    example: { formula: "=FILTER(A2:A40,(E2:E40=K1)*(G2:G40>K2))", note: "part di gudang `K1` yang stoknya lebih dari `K2`." },
    steps: ["Tulis syarat pertama dalam kurung.", "Ketik `*` atau `+`, lalu syarat kedua dalam kurung.", "Pastikan semua range sama panjang."],
    shortcuts: [],
  },
  {
    id: "l06-p2-if-empty",
    lessonId: "filter",
    title: "Argumen if_empty: pesan kalau kosong",
    concept: "Kalau tidak ada baris yang cocok, `FILTER` menampilkan `#CALC!`. Argumen ketiga mengganti error itu dengan teks yang kamu tentukan.",
    example: { formula: "=FILTER(A2:A40,G2:G40<K3,\"Stok aman\")", note: "part dengan stok di bawah `K3`; kalau tidak ada, tampil `Stok aman`." },
    steps: ["Setelah syarat, ketik `,` lalu teks pesannya dalam tanda kutip.", "Uji dengan mengganti isi sel syarat sampai tidak ada yang cocok."],
    shortcuts: [],
  },
];

export const practice2: LevelItem<ModernScenario> = {
  id: "L06-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
