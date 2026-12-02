import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  ANY_LOOKUP,
  BASE_CHECKS,
  LEFT_LOOKUP,
  NAME_HEADER,
  ORDER_CODE_HEADER,
  ORDER_QTY_HEADER,
  approximateBy,
  columnIn,
  columnKey,
  dataCells,
  dataRows,
  drawCovering,
  drawMaster,
  drawNames,
  drawOrders,
  examOf,
  partByCode,
  partByName,
  tipOf,
  usesAnyOf,
  usesKey,
  type Outcomes,
} from "./parts";
import type { CariScenario } from "./scenarios";

/**
 * Level 4 · Practice 5 (`L04-P5`): any lookup, chosen per question. Data
 * A1:E{m+1} the part master; H2:H{k+1} the ordered codes with Jumlah in I;
 * N2:N{j+1} part names.
 *
 * | # | Points | Answer    | Expected formula (top cell), one of the accepted lookups            |
 * |---|--------|-----------|---------------------------------------------------------------------|
 * | 1 | 25     | J2:J{k+1} | `=XLOOKUP(H2,$A$2:$A$13,$C$2:$C$13)` (VLOOKUP, INDEX+MATCH accepted) |
 * | 2 | 25     | K2:K{k+1} | `=I2*XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13)` (VLOOKUP, INDEX+MATCH)       |
 * | 3 | 25     | O2:O{j+1} | `=XLOOKUP(N2,$B$2:$B$13,$A$2:$A$13)` (INDEX+MATCH accepted)          |
 * | 4 | 25     | P2:P{j+1} | `=XLOOKUP(N2,$B$2:$B$13,$D$2:$D$13)` (INDEX+MATCH accepted)          |
 *
 * Q3 looks left, so VLOOKUP cannot answer it; Q4 uses the same look-up by
 * name. A VLOOKUP without `FALSE` lands elsewhere in at least one answer of
 * Q1–Q2 (`approximate`).
 */

export const P5_HEADERS = { category: "Kategori", value: "Nilai Order", code: "Kode Part", stock: "Stok" } as const;

export const P5_TIPS = {
  choose: {
    id: "l04-pilih-fungsi-lookup",
    title: "`VLOOKUP`, `XLOOKUP`, atau `INDEX` dengan `MATCH`?",
    body:
      "Ketiganya bisa mencari data yang cocok persis. `XLOOKUP` paling ringkas dan aman di Excel 2021; `VLOOKUP` banyak ditemui di file lama, jangan lupa `FALSE`; `INDEX` dengan `MATCH` bekerja di semua versi Excel.",
    shortcuts: ["Shift+F3"],
  },
  check: {
    id: "l04-cek-hasil-lookup",
    title: "Cek satu baris dengan Ctrl+F",
    body:
      "Untuk memastikan hasil lookup benar, salin satu kode, tekan Ctrl+F, tempel kodenya, lalu Find Next: Excel melompat ke baris part itu di daftar. " +
      "Bandingkan isi barisnya dengan hasil rumusmu.",
    shortcuts: ["Ctrl+F"],
  },
  byName: {
    id: "l04-cari-dari-nama",
    title: "Kunci pencarian tidak harus kode",
    body:
      "Nama part juga bisa jadi nilai yang dicari, asalkan setiap nama hanya muncul sekali di daftar. Kalau ada nama kembar, lookup selalu mengambil yang pertama.",
    shortcuts: [],
  },
  trim: {
    id: "l04-spasi-tersembunyi",
    title: "`#N/A` padahal datanya ada? Cek spasi",
    body:
      "Spasi di ujung teks membuat nama atau kode tidak cocok persis, jadi lookup memberi `#N/A`. Klik selnya lalu tekan F2: kursor di akhir teks memperlihatkan spasi yang tersembunyi.",
    shortcuts: ["F2"],
  },
} as const satisfies Record<string, Tip>;

const qtyOf = (exam: GeneratedExam, row: number) => columnIn(exam, "I")[row] as number;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P5_OUTCOMES: Outcomes = [
  ["varied", approximateBy("H", "J", (part) => part.category)],
  ["varied", approximateBy("H", "K", (part, row, exam) => qtyOf(exam, row) * part.price)],
  ["varied"],
  ["varied"],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P5_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const orders = drawOrders(random, master);
  const names = drawNames(random, master);
  const end = orders.length + 1;
  const nameEnd = names.length + 1;
  const part = (code: string) => partByCode(master, code)!;
  const named = (name: string) => partByName(master, name)!;
  const copied = (column: string, last: number) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${last}.`;

  const data = dataCells(master, [
    {
      column: "H",
      header: ORDER_CODE_HEADER,
      values: orders.map((o) => o.code),
      given: [{ header: ORDER_QTY_HEADER, values: orders.map((o) => o.qty) }],
      answerHeaders: [P5_HEADERS.category, P5_HEADERS.value],
    },
    { column: "N", header: NAME_HEADER, values: names, answerHeaders: [P5_HEADERS.code, P5_HEADERS.stock] },
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P5_HEADERS.category}: ambil "Kategori" untuk "Kode Part" di kolom H dari daftar part. Boleh XLOOKUP, VLOOKUP, atau INDEX dan MATCH, asal cocok persis. ${copied("J", end)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesAnyOf(...ANY_LOOKUP), usesKey("H2")],
      key: columnKey("J", orders, (o) => part(o.code).category),
      hints: ["Pilih satu fungsi lookup; kalau `VLOOKUP`, tutup dengan `FALSE`."],
      tip: tipOf(P5_TIPS.choose),
    },
    {
      number: 2,
      prompt: `Di K2:K${end}, isi ${P5_HEADERS.value}: "Jumlah" di kolom I dikali "Harga Satuan" part itu dari daftar part, dalam satu rumus. ${copied("K", end)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesAnyOf(...ANY_LOOKUP), usesKey("H2"), usesKey("I2")],
      key: columnKey("K", orders, (o) => o.qty * part(o.code).price),
      hints: ["Jumlah di baris yang sama dikali hasil lookup harga part itu."],
      tip: tipOf(P5_TIPS.check),
    },
    {
      number: 3,
      prompt: `Di O2:O${nameEnd}, isi ${P5_HEADERS.code}: cari "Nama Part" di kolom N pada daftar part, lalu ambil "Kode Part"-nya. Pakai XLOOKUP, atau INDEX dan MATCH. ${copied("O", nameEnd)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `O2:O${nameEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf(...LEFT_LOOKUP), usesKey("N2")],
      key: columnKey("O", names, (name) => named(name).code),
      hints: ["Kode Part ada di kiri Nama Part, jadi `VLOOKUP` tidak bisa; kolom cari Nama Part, kolom hasil Kode Part."],
      tip: tipOf(P5_TIPS.byName),
    },
    {
      number: 4,
      prompt: `Di P2:P${nameEnd}, isi ${P5_HEADERS.stock}: ambil "Stok" part dengan nama di kolom N dari daftar part. Pakai XLOOKUP, atau INDEX dan MATCH. ${copied("P", nameEnd)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `P2:P${nameEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf(...LEFT_LOOKUP), usesKey("N2")],
      key: columnKey("P", names, (name) => named(name).stock),
      hints: ["Sama dengan soal 3, dengan kolom hasil Stok."],
      tip: tipOf(P5_TIPS.trim),
    },
  ];

  return examOf(
    "Level 4 · Practice 5",
    scenario,
    master,
    `kode part yang dipesan ada di H2:H${end} dengan jumlahnya di I2:I${end}, nama part yang dicari ada di N2:N${nameEnd}.`,
    "",
    data,
    questions,
  );
}

/** The Materi of L04-P5: choosing a lookup, on other sheets and situations. */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l04-p5-pilih",
    lessonId: "xlookup",
    title: "Tiga cara mencari data",
    concept: "`XLOOKUP` paling ringkas. `VLOOKUP` butuh nomor kolom dan `FALSE`. `INDEX` dengan `MATCH` bebas arah. Ketiganya ada di Excel 2021.",
    example: { formula: "=VLOOKUP(E8,Gudang!$B$4:$F$90,3,FALSE)", note: "lokasi rak untuk kode bahan di `E8`; kolom ke-3 dari `B` adalah `D`." },
    steps: ["Kolom hasil di kanan kolom cari: ketiganya bisa.", "Kolom hasil di kiri: `XLOOKUP` atau `INDEX` dengan `MATCH`."],
    shortcuts: [],
  },
  {
    id: "l04-p5-cek",
    lessonId: "vlookup",
    title: "Cek hasil lookup dengan Find",
    concept: "Ambil satu hasil, lalu cari kodenya di daftar dengan Find. Isi baris yang ditemukan harus sama dengan hasil rumus.",
    example: { formula: "=XLOOKUP(E8,Gudang!$B$4:$B$90,Gudang!$D$4:$D$90)", note: "hasilnya dibandingkan dengan baris kode itu di sheet `Gudang`." },
    steps: ["Salin kodenya → [[Ctrl+F]] → tempel dengan [[Ctrl+V]].", "Klik Find Next → bandingkan barisnya."],
    shortcuts: ["Ctrl+F", "Ctrl+V"],
  },
];

export const practice5: LevelItem<CariScenario> = {
  id: "L04-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
