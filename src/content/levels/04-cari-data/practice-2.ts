import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  ORDER_CODE_HEADER,
  ORDER_QTY_HEADER,
  approximateBy,
  columnIn,
  columnKey,
  dataCells,
  dataRows,
  drawCovering,
  drawMaster,
  drawOrders,
  examOf,
  partByCode,
  tipOf,
  usesFunctions,
  usesKey,
  type Outcomes,
} from "./parts";
import type { CariScenario } from "./scenarios";

/**
 * Level 4 · Practice 2 (`L04-P2`): XLOOKUP. Data A1:E{m+1} the part master;
 * H2:H{k+1} the ordered codes, I2:I{k+1} their Jumlah.
 *
 * | # | Points | Answer    | Expected formula (top cell)                          |
 * |---|--------|-----------|------------------------------------------------------|
 * | 1 | 25     | J2:J{k+1} | `=XLOOKUP(H2,$A$2:$A$13,$B$2:$B$13)`                 |
 * | 2 | 25     | K2:K{k+1} | `=XLOOKUP(H2,$A$2:$A$13,$D$2:$D$13)`                 |
 * | 3 | 25     | L2:L{k+1} | `=XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13)`                 |
 * | 4 | 25     | M2:M{k+1} | `=I2*XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13)`              |
 *
 * XLOOKUP is the function this practice teaches: VLOOKUP is not accepted
 * here (plan › Open Questions 3). The Excel fixture item of Level 4
 * (README.md › L04-P2).
 */

export const P2_HEADERS = { name: "Nama Part", stock: "Stok", price: "Harga Satuan", value: "Nilai Order" } as const;

export const P2_TIPS = {
  xlookup: {
    id: "l04-xlookup-tiga-argumen",
    title: "`XLOOKUP`: cari di satu kolom, ambil dari kolom lain",
    body:
      "`XLOOKUP` cukup tiga argumen: nilai yang dicari, kolom tempat mencarinya, dan kolom hasilnya. Tidak perlu menghitung nomor kolom, dan bawaannya sudah cocok persis. " +
      "`XLOOKUP` ada di Excel 2021; di versi lama rumusnya tampil `#NAME?`.",
    shortcuts: ["Ctrl+A"],
  },
  sameHeight: {
    id: "l04-xlookup-rentang-sama-tinggi",
    title: "Kolom cari dan kolom hasil harus sama tinggi",
    body:
      "Kolom tempat mencari dan kolom hasil `XLOOKUP` harus mulai dan berakhir di baris yang sama. Kalau tidak, hasilnya `#VALUE!`. " +
      "Blok keduanya dari baris pertama data sampai baris terakhir, lalu kunci dengan F4.",
    shortcuts: ["F4"],
  },
  anyColumn: {
    id: "l04-xlookup-kolom-mana-saja",
    title: "Ganti kolom hasil, rumusnya tetap",
    body:
      "Untuk mengambil data lain dari part yang sama, cukup ganti kolom hasilnya. Kolom cari tetap kolom kode. " +
      "Salin rumus yang sudah benar dengan Ctrl+C, tempel di kolom berikutnya, lalu ganti rentang hasilnya di formula bar.",
    shortcuts: ["Ctrl+C", "Ctrl+V"],
  },
  inFormula: {
    id: "l04-lookup-di-dalam-rumus",
    title: "Hasil lookup bisa langsung dihitung",
    body:
      "`XLOOKUP` menghasilkan angka biasa, jadi bisa dikali, dijumlah, atau dibandingkan di rumus yang sama. " +
      "Tidak perlu kolom bantu untuk harga: kalikan Jumlah dengan `XLOOKUP` harganya.",
    shortcuts: ["F2"],
  },
} as const satisfies Record<string, Tip>;

const qtyOf = (exam: GeneratedExam, row: number) => columnIn(exam, "I")[row] as number;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P2_OUTCOMES: Outcomes = [
  ["varied", approximateBy("H", "J", (part) => part.name)],
  ["varied", approximateBy("H", "K", (part) => part.stock)],
  ["varied", approximateBy("H", "L", (part) => part.price)],
  ["varied", approximateBy("H", "M", (part, row, exam) => qtyOf(exam, row) * part.price)],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P2_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const orders = drawOrders(random, master);
  const end = orders.length + 1;
  const part = (code: string) => partByCode(master, code)!;
  const copied = (column: string) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(master, [
    {
      column: "H",
      header: ORDER_CODE_HEADER,
      values: orders.map((o) => o.code),
      given: [{ header: ORDER_QTY_HEADER, values: orders.map((o) => o.qty) }],
      answerHeaders: Object.values(P2_HEADERS),
    },
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${P2_HEADERS.name}: cari "Kode Part" di kolom H pada daftar part, lalu ambil "Nama Part"-nya. Pakai XLOOKUP. ${copied("J")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("J", orders, (o) => part(o.code).name),
      hints: ["Nilai yang dicari kode di kolom H; kolom cari Kode Part di daftar part; kolom hasil Nama Part."],
      tip: tipOf(P2_TIPS.xlookup),
    },
    {
      number: 2,
      prompt: `Di K2:K${end}, isi ${P2_HEADERS.stock}: ambil "Stok" part itu dari daftar part. Pakai XLOOKUP. ${copied("K")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("K", orders, (o) => part(o.code).stock),
      hints: ["Kolom cari tetap Kode Part; kolom hasilnya Stok, sama tinggi dengan kolom cari."],
      tip: tipOf(P2_TIPS.sameHeight),
    },
    {
      number: 3,
      prompt: `Di L2:L${end}, isi ${P2_HEADERS.price}: ambil "Harga Satuan" part itu dari daftar part. Pakai XLOOKUP. ${copied("L")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("L", orders, (o) => part(o.code).price),
      hints: ["Rumusnya sama dengan soal 2; hanya kolom hasilnya yang diganti ke Harga Satuan."],
      tip: tipOf(P2_TIPS.anyColumn),
    },
    {
      number: 4,
      prompt: `Di M2:M${end}, isi ${P2_HEADERS.value}: "Jumlah" di kolom I dikali "Harga Satuan" part itu dari daftar part, dalam satu rumus dengan XLOOKUP. ${copied("M")}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `M2:M${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2"), usesKey("I2")],
      key: columnKey("M", orders, (o) => o.qty * part(o.code).price),
      hints: ["Jumlah di baris yang sama dikali hasil `XLOOKUP` harga part itu."],
      tip: tipOf(P2_TIPS.inFormula),
    },
  ];

  return examOf("Level 4 · Practice 2", scenario, master, `kode part yang dipesan ada di H2:H${end} dan jumlahnya di I2:I${end}.`, "", data, questions);
}

/** The Materi of L04-P2: examples on other sheets and situations (machines, suppliers). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l04-p2-xlookup",
    lessonId: "xlookup",
    title: "`XLOOKUP`: tiga argumen, cocok persis",
    concept: "`XLOOKUP` mencari satu nilai di satu kolom dan mengambil isi kolom lain di baris yang sama. Bawaannya cocok persis, tanpa nomor kolom.",
    example: { formula: "=XLOOKUP(F3,Mesin!A2:A50,Mesin!C2:C50)", note: "lokasi mesin untuk nomor mesin di `F3`." },
    steps: ["Ketik `=XLOOKUP(` → klik sel yang dicari → `,`.", "Blok kolom cari → `,` → blok kolom hasil → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l04-p2-kunci",
    lessonId: "xlookup",
    title: "Kunci kolom cari dan kolom hasil",
    concept: "Supaya rumus bisa disalin ke bawah, kolom cari dan kolom hasil dikunci dengan `$`. Sel yang dicari dibiarkan bebas supaya ikut turun.",
    example: { formula: "=XLOOKUP(B5,$K$3:$K$40,$M$3:$M$40)", note: "`B5` menjadi `B6`, `B7` saat disalin; kedua kolom tetap." },
    steps: ["Klik tiap rentang di formula bar → [[F4]].", "Blok sampai baris terakhir → [[Ctrl+D]]."],
    shortcuts: ["F4", "Ctrl+D"],
  },
  {
    id: "l04-p2-hitung",
    lessonId: "xlookup",
    title: "Hasil `XLOOKUP` bisa langsung dihitung",
    concept: "Hasil `XLOOKUP` berupa angka biasa, jadi bisa dikali atau dijumlah di rumus yang sama tanpa kolom bantu.",
    example: { formula: "=D4*XLOOKUP(C4,Tarif!$A$4:$A$30,Tarif!$B$4:$B$30)", note: "jam kerja di `D4` dikali tarif per jam untuk bagian di `C4`." },
    steps: ["Ketik bagian hitungnya dulu, misalnya `=D4*`.", "Lanjutkan dengan `XLOOKUP(` seperti biasa → `)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
];

export const practice2: LevelItem<CariScenario> = {
  id: "L04-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
