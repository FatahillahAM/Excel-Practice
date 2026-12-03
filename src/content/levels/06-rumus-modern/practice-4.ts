import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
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
 * Level 6 · Practice 4 (`L06-P4`): `LET`. Data A1:F{n+1} is the batch log; N2
 * holds a machine, N3 a shift and N4 a reject-rate limit (labels in M2:M4).
 *
 * | # | Points | Answer    | Expected formula (one possible form)                                                  |
 * |---|--------|-----------|---------------------------------------------------------------------------------------|
 * | 1 | 35     | H2        | `=LET(cacat,SUMIFS(F2:F{n+1},B2:B{n+1},N2),jumlah,SUMIFS(E2:E{n+1},B2:B{n+1},N2),cacat/jumlah)` |
 * | 2 | 35     | I2        | `=LET(d,FILTER(E2:E{n+1},D2:D{n+1}=N3),MAX(d)-MIN(d))`                               |
 * | 3 | 30     | K2:K{a+1} | `=LET(persen,F2:F{n+1}/E2:E{n+1},FILTER(A2:A{n+1},persen>N4))`                        |
 *
 * The limit N4 has four decimals and lies strictly between two batches' rates
 * (at least 0.0002 apart), so floating point never decides a row; a ≥ 2 and
 * at most n - 2.
 */

export const P4_ANSWER_HEADERS = { H: "Persen Cacat Mesin", I: "Selisih Jumlah Shift", K: "Batch Persen Cacat Tinggi" } as const;
export const P4_LABELS = ["Mesin Dipilih", "Shift Dipilih", "Batas Persen Cacat"] as const;
export const P4_TIPS = [TIPS.let, TIPS.letFilter, TIPS.letArray] as const;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

/** A limit with four decimals strictly between the j-th and (j+1)-th largest rate, or `null` when they are too close. */
function limitBetween(rates: readonly number[], j: number): number | null {
  const descending = [...rates].sort((a, b) => b - a);
  const [high, low] = [descending[j - 1], descending[j]];
  if (high - low < 0.0002) return null;
  const limit = Math.round(((high + low) / 2) * 10_000) / 10_000;
  return limit > low && limit < high ? limit : null;
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;

  const machine = random.pick(excelUnique(rows.map((row) => row.machine)));
  const ofMachine = rows.filter((row) => row.machine === machine);
  const rate = ofMachine.reduce((sum, row) => sum + row.rejects, 0) / ofMachine.reduce((sum, row) => sum + row.qty, 0);

  const shift = random.pick(SHIFTS);
  const shiftQty = filtered(rows, (row) => row.shift === shift, (row) => row.qty);
  if (shiftQty.length < 2) return null;
  const spread = Math.max(...shiftQty) - Math.min(...shiftQty);

  const rates = rows.map((row) => row.rejects / row.qty);
  const limit = limitBetween(rates, random.int(2, n - 2));
  if (limit === null) return null;
  const high = filtered(rows, (row) => row.rejects / row.qty > limit, (row) => row.code);

  const data = {
    ...tableCells("A", LOG_HEADERS, rows.map(logRow)),
    ...headersAt(P4_ANSWER_HEADERS),
    ...paramCells("M", [
      [P4_LABELS[0], machine],
      [P4_LABELS[1], shift],
      [P4_LABELS[2], limit],
    ]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, hitung persen cacat mesin di N2: total "Cacat" mesin itu dibagi total "Jumlah"-nya. Pakai LET untuk memberi nama kedua total, lalu SUMIFS untuk menghitungnya. ${dataRows(n)} Hasilnya satu angka desimal; format persen boleh, tidak wajib.`,
      points: 35,
      sheet: "Data",
      range: "H2",
      checks: cellChecks("LET", "SUMIFS"),
      key: { H2: rate },
      hints: ["Pasangan pertama di `LET`: nama untuk total cacat dan rumus `SUMIFS`-nya. Pasangan kedua untuk total jumlah.", "Argumen terakhir `LET` adalah hitungan yang memakai kedua nama itu: nama pertama dibagi nama kedua."],
      tip: tipOf(TIPS.let),
    },
    {
      number: 2,
      prompt: `Di I2, hitung selisih "Jumlah" terbesar dan terkecil untuk batch pada shift di N3. Simpan hasil FILTER-nya di satu nama dengan LET, lalu pakai MAX dan MIN. ${dataRows(n)} Hasilnya satu angka.`,
      points: 35,
      sheet: "Data",
      range: "I2",
      checks: cellChecks("LET", "FILTER", "MAX", "MIN"),
      key: { I2: spread },
      hints: ["Nama di `LET` berisi daftar jumlah batch shift itu, hasil dari `FILTER`.", "Hitungan terakhirnya `MAX` nama itu dikurangi `MIN` nama itu."],
      tip: tipOf(TIPS.letFilter),
    },
    {
      number: 3,
      prompt: `Di K2, tampilkan "Kode Batch" yang persen cacatnya ("Cacat" dibagi "Jumlah" per baris) lebih dari N4. Pakai LET untuk memberi nama hitungan persen per baris, lalu FILTER. ${dataRows(n)} ${spillClose("K2")}`,
      points: 30,
      sheet: "Data",
      range: spillRange("K", high.length),
      checks: spillChecks("LET", "FILTER"),
      key: listKey("K", high),
      hints: ["Nilai untuk nama itu adalah kolom cacat dibagi kolom jumlah, ditulis sebagai dua range sekaligus.", "Hitungan terakhir `LET` adalah `FILTER` kode batch dengan syarat nama itu lebih dari sel batasnya."],
      tip: tipOf(TIPS.letArray),
    },
  ];

  return examOf("Level 6 · Practice 4", scenario, `Log batch ada di sheet "Data" (A1:F${end}); mesin, shift, dan batas persen cacat ada di N2:N4.`, data, questions);
}

/** The Materi of L06-P4: examples on other cells and other data (overtime, purchasing). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l06-p4-let",
    lessonId: "let",
    title: "`LET`: nama, nilai, lalu hitungan",
    concept: "`LET(nama1, nilai1, [nama2, nilai2, …], hitungan)`. Nama dipakai di pasangan berikutnya dan di hitungan terakhir. Nama tidak boleh mirip alamat sel.",
    example: { formula: "=LET(jam,C5,tarif,D5,jam*tarif*1.5)", note: "upah lembur di baris 5: jam dikali tarif dikali 1,5." },
    steps: ["Ketik `=LET(` → nama → `,` → nilainya.", "Ulangi pasangan nama dan nilai bila perlu.", "Tutup dengan hitungan yang memakai nama-nama itu → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l06-p4-panjang-vs-let",
    lessonId: "let",
    title: "Rumus panjang dibanding versi `LET`",
    concept: "Bagian yang ditulis dua kali cukup diberi nama sekali. Hasilnya sama, rumusnya lebih pendek dan mudah dicek.",
    example: { formula: "=LET(t,SUMIFS(G2:G50,B2:B50,K1),IF(t>5000000,t*0.98,t))", note: "total pembelian pemasok `K1` dihitung sekali, lalu diberi diskon 2% kalau lebih dari 5 juta." },
    steps: ["Cari bagian rumus yang muncul lebih dari sekali.", "Pindahkan bagian itu jadi nilai sebuah nama di `LET`, lalu ganti semua kemunculannya dengan nama itu."],
    shortcuts: [],
  },
  {
    id: "l06-p4-let-array",
    lessonId: "let",
    title: "Nama yang berisi satu kolom hitungan",
    concept: "Nilai sebuah nama boleh berupa hitungan per baris, misalnya dua range dibagi. Nama itu lalu bisa dipakai sebagai syarat `FILTER`.",
    example: { formula: "=LET(sisa,E2:E30-F2:F30,FILTER(A2:A30,sisa<0))", note: "kode PO yang barang datangnya (`E`) kurang dari pesanan (`F`)." },
    steps: ["Tulis hitungan per barisnya sebagai range dikurangi atau dibagi range.", "Pakai nama itu di syarat `FILTER` → [[Enter]]: hasilnya tumpah."],
    shortcuts: ["Enter"],
  },
];

export const practice4: LevelItem<ModernScenario> = {
  id: "L06-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
