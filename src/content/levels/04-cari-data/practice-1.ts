import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  ORDER_CODE_HEADER,
  approximateBy,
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
 * Level 4 · Practice 1 (`L04-P1`): VLOOKUP, exact match. Data A1:E{m+1} is the
 * part master (m = 8–12, codes unsorted); H2:H{k+1} the requested codes
 * (k = 5–7). Each answer is filled down the request table:
 *
 * | # | Points | Answer    | Expected formula (top cell)                  |
 * |---|--------|-----------|----------------------------------------------|
 * | 1 | 35     | I2:I{k+1} | `=VLOOKUP(H2,$A$2:$E$13,2,FALSE)`            |
 * | 2 | 30     | J2:J{k+1} | `=VLOOKUP(H2,$A$2:$E$13,3,FALSE)`            |
 * | 3 | 35     | K2:K{k+1} | `=VLOOKUP(H2,$A$2:$E$13,5,FALSE)`            |
 *
 * (`13` is the last master row.) `0` for `FALSE` is the same. Without the
 * exact match, VLOOKUP searches the unsorted codes as if sorted and lands on
 * another row in at least one answer (`approximate`).
 */

export const P1_HEADERS = { name: "Nama Part", category: "Kategori", price: "Harga Satuan" } as const;

export const P1_TIPS = {
  vlookup: {
    id: "l04-vlookup-empat-argumen",
    title: "`VLOOKUP`: apa yang dicari, di tabel mana, kolom ke berapa",
    body:
      "`VLOOKUP` mencari nilai di kolom paling kiri tabel, lalu mengambil isi kolom lain di baris yang sama. Nomor kolom dihitung dari kolom paling kiri tabel itu, mulai dari 1. " +
      "Lupa urutan argumennya? Ketik `=VLOOKUP(` lalu tekan Ctrl+A untuk membuka Function Arguments.",
    shortcuts: ["Ctrl+A"],
  },
  exact: {
    id: "l04-vlookup-false-cocok-persis",
    title: "Selalu tutup `VLOOKUP` dengan `FALSE`",
    body:
      "Tanpa argumen keempat, `VLOOKUP` mengira kolom kodenya sudah urut dan mencari yang paling dekat. Di daftar yang tidak urut, hasilnya bisa baris lain tanpa tanda error. " +
      "`FALSE` (atau `0`) memaksa cocok persis; kode yang tidak ada akan memberi `#N/A`.",
    shortcuts: ["F2"],
  },
  lockTable: {
    id: "l04-kunci-tabel-lookup",
    title: "Kunci tabel master, biarkan kodenya ikut turun",
    body:
      "Saat rumus disalin ke bawah, tabel master harus tetap sama: klik rentangnya di formula bar lalu tekan F4. " +
      "Sel kode di tabel permintaan dibiarkan tanpa tanda dolar supaya baris berikutnya mencari kodenya sendiri.",
    shortcuts: ["F4"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P1_OUTCOMES: Outcomes = [
  ["varied", approximateBy("H", "I", (part) => part.name)],
  ["varied", approximateBy("H", "J", (part) => part.category)],
  ["varied", approximateBy("H", "K", (part) => part.price)],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P1_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const orders = drawOrders(random, master);
  const end = orders.length + 1;
  const part = (code: string) => partByCode(master, code)!;
  const copied = (column: string) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(master, [{ column: "H", header: ORDER_CODE_HEADER, values: orders.map((o) => o.code), answerHeaders: Object.values(P1_HEADERS) }]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I${end}, isi ${P1_HEADERS.name}: cari "Kode Part" di kolom H pada daftar part, lalu ambil "Nama Part"-nya. Pakai VLOOKUP yang cocok persis. ${copied("I")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `I2:I${end}`,
      checks: [...BASE_CHECKS, usesFunctions("VLOOKUP"), usesKey("H2")],
      key: columnKey("I", orders, (o) => part(o.code).name),
      hints: ["Nama Part ada di kolom kedua daftar part; argumen terakhir `VLOOKUP` memaksa cocok persis."],
      tip: tipOf(P1_TIPS.vlookup),
    },
    {
      number: 2,
      prompt: `Di J2:J${end}, isi ${P1_HEADERS.category}: ambil "Kategori" part itu dari daftar part. Pakai VLOOKUP yang cocok persis. ${copied("J")}`,
      points: 30,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("VLOOKUP"), usesKey("H2")],
      key: columnKey("J", orders, (o) => part(o.code).category),
      hints: ["Sama dengan soal 1, hanya nomor kolomnya yang berubah: hitung dari kolom Kode Part."],
      tip: tipOf(P1_TIPS.exact),
    },
    {
      number: 3,
      prompt: `Di K2:K${end}, isi ${P1_HEADERS.price}: ambil "Harga Satuan" part itu dari daftar part. Pakai VLOOKUP yang cocok persis. ${copied("K")}`,
      points: 35,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("VLOOKUP"), usesKey("H2")],
      key: columnKey("K", orders, (o) => part(o.code).price),
      hints: ["Harga Satuan ada di kolom paling kanan daftar part; tabelnya dikunci supaya tidak bergeser saat disalin."],
      tip: tipOf(P1_TIPS.lockTable),
    },
  ];

  return examOf("Level 4 · Practice 1", scenario, master, `kode part yang diminta ada di H2:H${end}.`, "", data, questions);
}

/** The Materi of L04-P1: examples on other sheets and situations (suppliers, machines). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l04-p1-vlookup",
    lessonId: "vlookup",
    title: "`VLOOKUP`: cari kode, ambil data di sebelahnya",
    concept: "`VLOOKUP` mencari satu nilai di kolom paling kiri sebuah tabel, lalu mengambil isi kolom lain di baris yang sama.",
    example: { formula: "=VLOOKUP(M4,Pemasok!A2:D40,4,FALSE)", note: "kota pemasok untuk kode pemasok di `M4`." },
    steps: ["Ketik `=VLOOKUP(` → klik sel kode → `,`.", "Blok tabelnya → `,` → nomor kolom → `,FALSE)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l04-p1-nomor-kolom",
    lessonId: "vlookup",
    title: "Nomor kolom dihitung dari kiri tabel",
    concept: "Kolom pertama tabel yang diblok adalah 1, kolom di sebelah kanannya 2, dan seterusnya. Yang dihitung kolom di dalam tabel, bukan huruf kolom sheet.",
    example: { formula: "=VLOOKUP(B7,Mesin!C3:G30,4,FALSE)", note: "tabel mulai di kolom `C`, jadi kolom ke-4 adalah kolom `F`." },
    steps: ["Hitung kolom dari kiri tabel yang diblok.", "Cek hasilnya di satu baris dengan membaca tabelnya langsung."],
    shortcuts: [],
  },
  {
    id: "l04-p1-false",
    lessonId: "vlookup",
    title: "`FALSE` di akhir: cocok persis",
    concept: "Tanpa argumen keempat, `VLOOKUP` mengira kolom kiri sudah urut dan mencari yang paling dekat. Di daftar yang tidak urut, hasilnya bisa salah tanpa error.",
    example: { formula: "=VLOOKUP(D5,Mesin!$B$4:$D$30,3,0)", note: "`0` sama dengan `FALSE`; tabelnya dikunci supaya bisa disalin." },
    steps: ["Tutup rumus dengan `,FALSE)` atau `,0)`.", "Kunci tabelnya dengan [[F4]] → salin ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["F4", "Ctrl+D"],
  },
];

export const practice1: LevelItem<CariScenario> = {
  id: "L04-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
