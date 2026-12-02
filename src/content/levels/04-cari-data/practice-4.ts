import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  NAME_HEADER,
  ORDER_CODE_HEADER,
  approximateBy,
  approximatePosition,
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
  usesFunctions,
  usesKey,
  type Outcomes,
} from "./parts";
import type { CariScenario } from "./scenarios";

/**
 * Level 4 · Practice 4 (`L04-P4`): INDEX and MATCH. Data A1:E{m+1} the part
 * master; H2:H{k+1} the requested codes; N2:N{j+1} part names (j = 4–5).
 *
 * | # | Points | Answer    | Expected formula (top cell)                              |
 * |---|--------|-----------|----------------------------------------------------------|
 * | 1 | 25     | I2:I{k+1} | `=MATCH(H2,$A$2:$A$13,0)`                                |
 * | 2 | 25     | J2:J{k+1} | `=INDEX($B$2:$B$13,MATCH(H2,$A$2:$A$13,0))`              |
 * | 3 | 25     | K2:K{k+1} | `=INDEX($E$2:$E$13,MATCH(H2,$A$2:$A$13,0))`              |
 * | 4 | 25     | O2:O{j+1} | `=INDEX($A$2:$A$13,MATCH(N2,$B$2:$B$13,0))`              |
 *
 * Q4 looks left (the code is left of the name), which VLOOKUP cannot. MATCH
 * without `0` searches the unsorted codes as if sorted and lands elsewhere in
 * at least one answer of Q1–Q3 (`approximate`).
 */

export const P4_HEADERS = { position: "Posisi", name: "Nama Part", price: "Harga Satuan", code: "Kode Part" } as const;

export const P4_TIPS = {
  match: {
    id: "l04-match-posisi-baris",
    title: "`MATCH` memberi nomor baris di dalam rentang",
    body:
      "`MATCH` tidak mengambil isi sel, tapi posisinya: 1 untuk sel pertama rentang, 2 untuk yang kedua, dan seterusnya. " +
      "Argumen ketiga `0` berarti cocok persis; tanpa itu, `MATCH` mengira datanya urut dan bisa memberi posisi yang salah.",
    shortcuts: ["F2"],
  },
  indexMatch: {
    id: "l04-index-match-pasangan",
    title: "`INDEX` mengambil isi di posisi dari `MATCH`",
    body:
      "`INDEX` butuh rentang hasil dan nomor barisnya; `MATCH` mencari nomor baris itu dari kode. Kedua rentang harus mulai di baris yang sama supaya posisinya cocok. " +
      "Tulis `MATCH` dulu di dalam `INDEX`, lalu cek dengan F9 pada bagian `MATCH` di formula bar; tekan Esc sesudahnya.",
    shortcuts: ["F9", "Esc"],
  },
  swap: {
    id: "l04-index-ganti-kolom-hasil",
    title: "Kolom lain, cukup ganti rentang `INDEX`",
    body:
      "Untuk data lain dari part yang sama, bagian `MATCH` tetap sama; yang diganti hanya rentang di argumen pertama `INDEX`. " +
      "Ctrl+[ memilih sel yang dirujuk rumus aktif, untuk mengecek rentang mana yang dipakai.",
    shortcuts: ["Ctrl+["],
  },
  left: {
    id: "l04-lookup-ke-kiri",
    title: "Mencari ke kiri: `INDEX` dan `MATCH` atau `XLOOKUP`",
    body:
      "`VLOOKUP` hanya bisa mengambil kolom di kanan kolom cari. `INDEX` dengan `MATCH` (atau `XLOOKUP`) bebas: kolom cari dan kolom hasil boleh di mana saja, termasuk di kirinya.",
    shortcuts: [],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P4_OUTCOMES: Outcomes = [
  ["varied", approximatePosition("H", "I")],
  ["varied", approximateBy("H", "J", (part) => part.name)],
  ["varied", approximateBy("H", "K", (part) => part.price)],
  ["varied"],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P4_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const orders = drawOrders(random, master);
  const names = drawNames(random, master);
  const end = orders.length + 1;
  const nameEnd = names.length + 1;
  const part = (code: string) => partByCode(master, code)!;
  const copied = (column: string, last: number) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${last}.`;

  const data = dataCells(master, [
    { column: "H", header: ORDER_CODE_HEADER, values: orders.map((o) => o.code), answerHeaders: [P4_HEADERS.position, P4_HEADERS.name, P4_HEADERS.price] },
    { column: "N", header: NAME_HEADER, values: names, answerHeaders: [P4_HEADERS.code] },
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I${end}, isi ${P4_HEADERS.position}: urutan ke berapa "Kode Part" di kolom H berada di kolom Kode Part daftar part (baris 2 = 1). Pakai MATCH yang cocok persis. ${copied("I", end)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `I2:I${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MATCH"), usesKey("H2")],
      key: columnKey("I", orders, (o) => master.findIndex((p) => p.code === o.code) + 1),
      hints: ["`MATCH` butuh nilai yang dicari, kolom tempat mencari, dan `0` untuk cocok persis."],
      tip: tipOf(P4_TIPS.match),
    },
    {
      number: 2,
      prompt: `Di J2:J${end}, isi ${P4_HEADERS.name}: ambil "Nama Part" untuk kode di kolom H. Pakai INDEX dan MATCH, langsung dari kode di kolom H. ${copied("J", end)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("INDEX", "MATCH"), usesKey("H2")],
      key: columnKey("J", orders, (o) => part(o.code).name),
      hints: ["Rentang `INDEX` kolom Nama Part; nomor barisnya dari `MATCH` kode di kolom Kode Part."],
      tip: tipOf(P4_TIPS.indexMatch),
    },
    {
      number: 3,
      prompt: `Di K2:K${end}, isi ${P4_HEADERS.price}: ambil "Harga Satuan" untuk kode di kolom H. Pakai INDEX dan MATCH, langsung dari kode di kolom H. ${copied("K", end)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("INDEX", "MATCH"), usesKey("H2")],
      key: columnKey("K", orders, (o) => part(o.code).price),
      hints: ["Bagian `MATCH` sama dengan soal 2; ganti rentang `INDEX` ke kolom Harga Satuan."],
      tip: tipOf(P4_TIPS.swap),
    },
    {
      number: 4,
      prompt: `Di O2:O${nameEnd}, isi ${P4_HEADERS.code}: cari "Nama Part" di kolom N pada kolom Nama Part daftar part, lalu ambil "Kode Part"-nya. Pakai INDEX dan MATCH. ${copied("O", nameEnd)}`,
      points: 25,
      sheet: DATA_SHEET,
      range: `O2:O${nameEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("INDEX", "MATCH"), usesKey("N2")],
      key: columnKey("O", names, (name) => partByName(master, name)!.code),
      hints: ["Kali ini yang dicari nama: `MATCH` di kolom Nama Part, `INDEX` di kolom Kode Part."],
      tip: tipOf(P4_TIPS.left),
    },
  ];

  return examOf(
    "Level 4 · Practice 4",
    scenario,
    master,
    `kode part yang diminta ada di H2:H${end}, nama part yang dicari kodenya ada di N2:N${nameEnd}.`,
    "",
    data,
    questions,
  );
}

/** The Materi of L04-P4: examples on other sheets and situations (operators, machines). */
export const P4_MATERI: readonly MateriCard[] = [
  {
    id: "l04-p4-match",
    lessonId: "match-dan-index",
    title: "`MATCH`: di baris ke berapa?",
    concept: "`MATCH` mencari satu nilai dan memberi posisinya di dalam rentang: 1 untuk sel pertama, 2 untuk yang kedua. Argumen ketiga `0` berarti cocok persis.",
    example: { formula: "=MATCH(G4,Operator!B3:B60,0)", note: "posisi NIK operator di `G4` dalam daftar operator." },
    steps: ["Ketik `=MATCH(` → klik sel yang dicari → `,`.", "Blok kolom tempat mencari → `,0)` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l04-p4-index",
    lessonId: "match-dan-index",
    title: "`INDEX`: ambil isi di posisi tertentu",
    concept: "`INDEX` mengambil isi sel ke-n dari sebuah rentang. Digabung dengan `MATCH`, nomor itu dicari sendiri dari kodenya.",
    example: { formula: "=INDEX(Operator!$D$3:$D$60,MATCH(G4,Operator!$B$3:$B$60,0))", note: "shift operator untuk NIK di `G4`." },
    steps: ["Ketik `=INDEX(` → blok kolom hasil → `,`.", "Tulis `MATCH(` seperti kartu sebelumnya → `))` → [[Enter]]."],
    shortcuts: ["Enter"],
  },
  {
    id: "l04-p4-ke-kiri",
    lessonId: "match-dan-index",
    title: "Mencari ke kiri",
    concept: "`VLOOKUP` hanya mengambil kolom di kanan kolom cari. `INDEX` dengan `MATCH` boleh mengambil kolom di kirinya.",
    example: { formula: "=INDEX(Mesin!$A$3:$A$40,MATCH(K2,Mesin!$C$3:$C$40,0))", note: "nomor mesin (kolom `A`) dicari dari nama mesin (kolom `C`)." },
    steps: ["Rentang `INDEX` dan rentang `MATCH` harus mulai di baris yang sama.", "Kunci keduanya dengan [[F4]] sebelum menyalin."],
    shortcuts: ["F4"],
  },
];

export const practice4: LevelItem<CariScenario> = {
  id: "L04-P4",
  kind: "practice",
  number: 4,
  materi: P4_MATERI,
  generate,
};
