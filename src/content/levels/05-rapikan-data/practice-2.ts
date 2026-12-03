import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { BASE_CHECKS, TIPS, columnKey, dataRows, drawBatchCodes, drawVaried, examOf, headerCells, tableCells, tipOf, usesCell, usesFunctions } from "./parts";
import type { RapikanScenario } from "./scenarios";

/**
 * Level 5 · Practice 2 (`L05-P2`): cutting text. Data A1:A{n+1} (n = 6–9) holds
 * batch codes `{prefix}{line}-{number}-{shift}` (`SA7-0315-A`, `SA11-20417-C`):
 * the line part has one or two digits and the number 3–5 digits, so only
 * `FIND` gives every row's cut.
 *
 * | # | Points | Answer    | Expected formula (top cell)                          |
 * |---|--------|-----------|------------------------------------------------------|
 * | 1 | 25     | B2:B{n+1} | `=LEFT(A2,FIND("-",A2)-1)`                           |
 * | 2 | 20     | C2:C{n+1} | `=RIGHT(A2,1)`                                       |
 * | 3 | 20     | D2:D{n+1} | `=LEN(A2)`                                           |
 * | 4 | 35     | E2:E{n+1} | `=MID(A2,FIND("-",A2)+1,LEN(A2)-FIND("-",A2)-2)`     |
 *
 * Nomor Urut is text (MID's result), leading zeros kept.
 */

export const P2_HEADERS = ["Kode Batch"] as const;
export const P2_ANSWER_HEADERS = ["Kode Lini", "Shift", "Panjang Kode", "Nomor Urut"] as const;
export const P2_TIPS = [TIPS.leftFind, TIPS.right, TIPS.len, TIPS.midFind] as const;

function generate(seed: number, scenario: RapikanScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: RapikanScenario): GeneratedExam {
  const codes = drawBatchCodes(random, scenario, random.int(6, 9));
  const n = codes.length;
  const end = n + 1;
  const copied = (column: string) => `${dataRows(n)} Isi ${column}2 lalu salin rumusnya ke bawah sampai ${column}${end}.`;

  const data = { ...tableCells("A", P2_HEADERS, codes.map((c) => [c.code])), ...headerCells("B", P2_ANSWER_HEADERS) };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di B2:B${end}, ambil kode lini dari "Kode Batch": semua karakter sebelum tanda - pertama. Panjangnya beda-beda, jadi pakai LEFT dan FIND. ${copied("B")}`,
      points: 25,
      sheet: "Data",
      range: `B2:B${end}`,
      checks: [...BASE_CHECKS, usesFunctions("LEFT", "FIND"), usesCell("A2")],
      key: columnKey("B", codes, (c) => c.line),
      hints: ["`FIND` memberi posisi tanda `-`; karakter sebelum tanda itu jumlahnya satu lebih sedikit.", "Pakai hasil `FIND` dikurangi 1 sebagai jumlah karakter di `LEFT`."],
      tip: tipOf(TIPS.leftFind),
    },
    {
      number: 2,
      prompt: `Di C2:C${end}, ambil huruf shift: karakter paling belakang dari "Kode Batch". Pakai RIGHT. ${copied("C")}`,
      points: 20,
      sheet: "Data",
      range: `C2:C${end}`,
      checks: [...BASE_CHECKS, usesFunctions("RIGHT"), usesCell("A2")],
      key: columnKey("C", codes, (c) => c.shift),
      hints: ["Huruf shift selalu satu karakter di ujung kanan.", "`RIGHT` butuh teksnya dan berapa karakter yang diambil dari kanan."],
      tip: tipOf(TIPS.right),
    },
    {
      number: 3,
      prompt: `Di D2:D${end}, hitung jumlah karakter tiap "Kode Batch". Pakai LEN. ${copied("D")}`,
      points: 20,
      sheet: "Data",
      range: `D2:D${end}`,
      checks: [...BASE_CHECKS, usesFunctions("LEN"), usesCell("A2")],
      key: columnKey("D", codes, (c) => c.code.length),
      hints: ["Tanda `-` juga dihitung sebagai karakter.", "`LEN` cukup diberi satu argumen: sel kodenya."],
      tip: tipOf(TIPS.len),
    },
    {
      number: 4,
      prompt: `Di E2:E${end}, ambil nomor urut: angka di antara dua tanda - pada "Kode Batch", nol di depan tetap ada. Pakai MID dan FIND (boleh dibantu LEN). ${copied("E")}`,
      points: 35,
      sheet: "Data",
      range: `E2:E${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MID", "FIND"), usesCell("A2")],
      key: columnKey("E", codes, (c) => c.number),
      hints: [
        "Nomor urut mulai satu karakter setelah tanda `-` pertama, dan berhenti sebelum dua karakter terakhir (tanda `-` dan huruf shift).",
        "Jumlah karakternya = `LEN` dikurangi posisi tanda `-` pertama dikurangi 2.",
      ],
      tip: tipOf(TIPS.midFind),
    },
  ];

  return examOf("Level 5 · Practice 2", scenario, `Kode batch ada di sheet "Data" (A1:A${end}).`, data, questions);
}

/** The Materi of L05-P2: examples on other codes (invoice numbers, part numbers). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l05-p2-left-right",
    lessonId: "potong-teks",
    title: "`LEFT` dan `RIGHT`: ambil dari kiri atau kanan",
    concept: "`LEFT` mengambil sejumlah karakter dari awal teks, `RIGHT` dari akhir teks. Argumen kedua adalah jumlah karakternya.",
    example: { formula: "=RIGHT(K3,4)", note: "nomor faktur `INV-2025-0087` di `K3` memberi `\"0087\"`." },
    steps: ["Ketik `=LEFT(` atau `=RIGHT(` → klik sel teks → `,` → jumlah karakter → `)`.", "Tekan [[Enter]], lalu salin ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["Enter", "Ctrl+D"],
  },
  {
    id: "l05-p2-find-len",
    lessonId: "potong-teks",
    title: "`FIND` dan `LEN`: posisi dan panjang",
    concept: "`FIND` memberi posisi sebuah karakter di dalam teks (dihitung dari 1). `LEN` memberi jumlah semua karakter. Keduanya dipakai supaya potongan teks tetap benar walau panjangnya beda-beda.",
    example: { formula: "=LEFT(M6,FIND(\"/\",M6)-1)", note: "`GDG/RAK-04` di `M6` memberi `\"GDG\"`: semua karakter sebelum tanda `/`." },
    steps: ["Cari dulu posisi pemisahnya dengan `FIND`.", "Pakai posisi itu (ditambah atau dikurangi) di `LEFT`, `MID`, atau `RIGHT`."],
    shortcuts: [],
  },
  {
    id: "l05-p2-mid",
    lessonId: "potong-teks",
    title: "`MID`: ambil bagian tengah",
    concept: "`MID` butuh teks, posisi mulai, dan jumlah karakter. Hasilnya selalu teks, jadi angka nol di depan tidak hilang.",
    example: { formula: "=MID(P4,5,3)", note: "kode part `BRG-017-X` di `P4` memberi `\"017\"`: mulai karakter ke-5, ambil 3 karakter." },
    steps: ["Hitung posisi mulai: biasanya posisi pemisah + 1.", "Hitung jumlah karakter dari panjang teks dikurangi bagian depan dan belakang."],
    shortcuts: [],
  },
];

export const practice2: LevelItem<RapikanScenario> = {
  id: "L05-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
