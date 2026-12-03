import type { ExamCellValue, ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { TIPS, blockKey, dataRows, drawVaried, examOf, isTable, messyCase, paddedEnds, tableCells, tipOf, usesQuerySteps, valuesCheck, withDuplicates } from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Practice 5 (`L05-P5`): Power Query, basic. Data A1:D{n+1}: u = 5–7
 * products (Kode Produk, Nama Produk, Lini, Jumlah) with 2–3 of them listed
 * again; every code and name has spaces at its ends only (what `Text.Trim`
 * removes) and a random case, so the repeats differ from their original in
 * spaces and case only. The learner loads A1:D{n+1} into Power Query, trims
 * both text columns, upper-cases Kode Produk, capitalizes Nama Produk, removes
 * duplicates and loads the result to G1 of Data (Close & Load To → Existing
 * worksheet). The result is the u products in first-seen order.
 *
 * | # | Points | Answer    | Checks                                                                 |
 * |---|--------|-----------|------------------------------------------------------------------------|
 * | 1 | 50     | G2:H{u+1} | values (code in capitals, name, case-insensitive) · the Table · M steps `Text.Trim`, `Text.Upper`, `Text.Proper` |
 * | 2 | 50     | I2:J{u+1} | values · an Excel Table over exactly G1:J{u+1} · M step `Table.Distinct` |
 *
 * Graded by the result table and the key M steps (spike 6.1, Decision 2026-12-03).
 */

export const P5_HEADERS = ["Kode Produk", "Nama Produk", "Lini", "Jumlah"] as const;
export const P5_TIPS = [TIPS.powerQueryClean, TIPS.powerQueryLoad] as const;
/** Where the query's result is loaded (its header row). */
export const P5_RESULT_COLUMN = "G";

type ProductRow = readonly [string, string, string, number];

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam {
  const u = random.int(5, 7);
  const numbers = new Set<number>();
  while (numbers.size < u) numbers.add(random.int(101, 989));
  const names = random.shuffle(scenario.products).slice(0, u);
  const unique: ProductRow[] = [...numbers].map((number, i) => [`${scenario.codePrefix}-${number}`, names[i], `Lini ${random.int(1, 4)}`, random.int(scenario.qty.min, scenario.qty.max)]);
  const listed = withDuplicates(random, unique, random.int(2, 3));
  const raw: ExamCellValue[][] = listed.map(([code, name, line, qty]) => [paddedEnds(random, messyCase(random, code)), paddedEnds(random, messyCase(random, name)), line, qty]);
  const n = raw.length;
  const end = n + 1;
  const last = u + 1;

  const data = tableCells("A", P5_HEADERS, raw);
  const steps = `Di Power Query: Trim "Kode Produk" dan "Nama Produk", UPPERCASE "Kode Produk", Capitalize Each Word "Nama Produk", lalu Remove Duplicates.`;

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Muat A1:D${end} ke Power Query (Data → From Table/Range). ${steps} Muat hasilnya dengan Close & Load To → Table → Existing worksheet di G1. ${dataRows(n)} Kolom kode dan nama hasilnya ada di G2:H${last}.`,
      points: 50,
      sheet: "Data",
      range: `G2:H${last}`,
      checks: [valuesCheck, isTable(`G1:J${last}`, P5_HEADERS), usesQuerySteps("Text.Trim", "Text.Upper", "Text.Proper")],
      key: blockKey("G", unique.map(([code, name]) => [code, name]), 2),
      hints: ["Klik kanan judul kolom di Power Query Editor → Transform: di situ ada Trim, `UPPERCASE` dan Capitalize Each Word.", "Urutannya rapikan teks dulu, baru hapus duplikat. Capitalize Each Word mengubah \"350 ml\" jadi \"350 Ml\": itu wajar dan tetap dinilai benar."],
      tip: tipOf(TIPS.powerQueryClean),
    },
    {
      number: 2,
      prompt: `Hasil query yang sama harus berupa tabel di G1:J${last} tanpa baris dobel, dengan judul kolom yang sama dengan data asli. ${dataRows(n)} Kolom "Lini" dan "Jumlah" hasilnya ada di I2:J${last}.`,
      points: 50,
      sheet: "Data",
      range: `I2:J${last}`,
      checks: [valuesCheck, isTable(`G1:J${last}`, P5_HEADERS), usesQuerySteps("Table.Distinct")],
      key: blockKey("I", unique.map(([, , line, qty]) => [line, qty]), 2),
      hints: ["Remove Duplicates di Power Query ada di Home → Remove Rows; pilih semua kolom dulu.", "Saat Close & Load To, pilih Table dan Existing worksheet, lalu klik sel `G1`."],
      tip: tipOf(TIPS.powerQueryLoad),
    },
  ];

  return examOf("Level 5 · Practice 5", scenario, `Daftar produk mentah ada di sheet "Data" (A1:D${end}).`, data, questions);
}

/** The Materi of L05-P5: the steps on another list (supplier contacts). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l05-p5-from-table",
    lessonId: "power-query-dasar",
    title: "Masuk ke Power Query",
    concept: "Power Query merapikan data lewat menu, tanpa rumus. Setiap klik dicatat sebagai langkah, jadi bisa diulang untuk data baru.",
    example: { formula: "=COUNTA(M2:M50)", note: "cek dulu berapa baris kontak pemasok di `M2:M50` sebelum dimuat ke Power Query." },
    steps: ["Klik satu sel di data → Data → From Table/Range.", "Centang My table has headers → OK: Power Query Editor terbuka."],
    shortcuts: [],
  },
  {
    id: "l05-p5-transform",
    lessonId: "power-query-dasar",
    title: "Trim, `UPPERCASE`, Capitalize Each Word",
    concept: "Di Power Query Editor, klik kanan judul kolom → Transform. Trim membuang spasi di ujung teks, `UPPERCASE` membuat huruf besar, Capitalize Each Word membuat huruf awal tiap kata besar.",
    example: { formula: "=PROPER(TRIM(N2))", note: "hasilnya sama dengan Trim lalu Capitalize Each Word di Power Query, tapi Power Query tidak butuh kolom rumus tambahan." },
    steps: ["Klik kanan judul kolom → Transform → Trim.", "Ulangi untuk `UPPERCASE` atau Capitalize Each Word.", "Cek Applied Steps di kanan: setiap langkah tercatat."],
    shortcuts: [],
  },
  {
    id: "l05-p5-load",
    lessonId: "power-query-dasar",
    title: "Remove Duplicates lalu Close & Load To",
    concept: "Hapus baris dobel di Home → Remove Rows → Remove Duplicates, lalu muat hasilnya ke sel yang kamu pilih.",
    example: { formula: "=ROWS(Table2)", note: "jumlah baris tabel hasil query setelah duplikatnya dibuang." },
    steps: [
      "Pilih semua kolom dengan [[Ctrl+A]] → Home → Remove Rows → Remove Duplicates.",
      "Home → Close & Load → Close & Load To….",
      "Pilih Table → Existing worksheet → klik sel tujuan → OK.",
      "Data berubah? Data → Refresh All dengan [[Ctrl+Alt+F5]].",
    ],
    shortcuts: ["Ctrl+A", "Ctrl+Alt+F5"],
  },
];

export const practice5: LevelItem<RapikanScenario> = {
  id: "L05-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
