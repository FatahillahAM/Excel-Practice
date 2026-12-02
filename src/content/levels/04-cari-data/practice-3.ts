import { expandRange } from "@/core/content/a1";
import { DATA_SHEET, type ExamCellValue, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard, type Tip } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  CHECK_HEADER,
  NOT_FOUND_TEXT,
  columnKey,
  dataCells,
  dataRows,
  drawCheckCodes,
  drawCovering,
  drawMaster,
  examOf,
  partByCode,
  tipOf,
  usesFunctions,
  usesKey,
  usesReference,
  type Outcomes,
  type Part,
} from "./parts";
import type { CariScenario } from "./scenarios";

/**
 * Level 4 · Practice 3 (`L04-P3`): XLOOKUP with `if_not_found`, and one
 * formula copied right over two result columns. Data A1:E{m+1} the part
 * master; H2:H{c+1} the codes to check (c = 5–6), 1–2 of them missing from
 * the master.
 *
 * | # | Points | Answer    | Expected formula (top-left cell)                          |
 * |---|--------|-----------|-----------------------------------------------------------|
 * | 1 | 30     | I2:I{c+1} | `=XLOOKUP(H2,$A$2:$A$13,$B$2:$B$13,"Tidak ada")`          |
 * | 2 | 30     | J2:J{c+1} | `=XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13,0)`                    |
 * | 3 | 40     | K2:L{c+1} | `=XLOOKUP($H2,$A$2:$A$13,C$2:C$13,"Tidak ada")`           |
 *
 * Q3 is filled right then down: the code column stays (`$H2`), the result
 * column moves from Kategori (C) to Stok (D). A missing code with no
 * `if_not_found` gives `#N/A`, never the key (`notFound`).
 */

export const P3_HEADERS = { name: "Nama Part", price: "Harga Satuan", category: "Kategori", stock: "Stok" } as const;

export const P3_TIPS = {
  notFound: {
    id: "l04-xlookup-if-not-found",
    title: "Argumen keempat `XLOOKUP`: kalau kodenya tidak ada",
    body:
      "Kode yang tidak ada di daftar membuat `XLOOKUP` menghasilkan `#N/A`. Argumen keempat (if_not_found) menggantinya dengan teks atau angka pilihanmu, misalnya \"Tidak ada\". " +
      "Teks ditulis di antara tanda kutip ganda, angka tidak.",
    shortcuts: ["F2"],
  },
  zero: {
    id: "l04-not-found-angka-nol",
    title: "Pengganti angka untuk kolom angka",
    body:
      "Di kolom harga, pengganti berupa angka `0` membuat kolomnya tetap berisi angka, jadi bisa dijumlah tanpa error. " +
      "Teks seperti \"Tidak ada\" di kolom angka membuat `SUM` melewatinya diam-diam.",
    shortcuts: ["Alt+="],
  },
  mixedRef: {
    id: "l04-xlookup-salin-ke-kanan",
    title: "Satu rumus untuk dua kolom: kunci kolom kodenya saja",
    body:
      "Saat rumus disalin ke kanan, kolom hasil ikut bergeser ke kolom berikutnya di daftar part, sedangkan sel kode harus tetap di kolom H. " +
      "Tekan F4 berulang pada sel kode sampai hanya hurufnya yang dikunci, dan kunci barisnya saja pada kolom hasil.",
    shortcuts: ["F4", "Ctrl+R", "Ctrl+D"],
  },
} as const satisfies Record<string, Tip>;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const P3_OUTCOMES: Outcomes = [
  ["varied", { kind: "notFound", value: NOT_FOUND_TEXT }],
  ["varied", { kind: "notFound", value: 0 }],
  ["varied", { kind: "notFound", value: NOT_FOUND_TEXT }],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(P3_OUTCOMES, () => build(random, scenario));
}

/** The key of a grid answer: per row, `value(part)` per column, or `missing` for a code not in the master. */
function gridKey(range: string, codes: readonly string[], master: readonly Part[], values: readonly ((part: Part) => ExamCellValue)[], missing: ExamCellValue) {
  const cells = expandRange(range)!;
  const columns = [...new Set(cells.map((ref) => ref.replace(/\d+$/, "")))];
  return Object.fromEntries(
    cells.map((ref) => {
      const row = Number(ref.replace(/^[A-Z]+/, "")) - 2;
      const part = partByCode(master, codes[row]);
      return [ref, part ? values[columns.indexOf(ref.replace(/\d+$/, ""))](part) : missing];
    }),
  );
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const codes = drawCheckCodes(random, master, scenario);
  const end = codes.length + 1;
  const copied = (column: string) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${end}.`;

  const data = dataCells(master, [{ column: "H", header: CHECK_HEADER, values: codes, answerHeaders: Object.values(P3_HEADERS) }]);
  const found = (code: string) => partByCode(master, code);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt:
        `Di I2:I${end}, isi ${P3_HEADERS.name}: cari "Kode Dicek" di kolom H pada daftar part dan ambil "Nama Part"-nya; bila kodenya tidak ada di daftar, hasilnya teks ${NOT_FOUND_TEXT}. ` +
        `Pakai XLOOKUP. ${copied("I")}`,
      points: 30,
      sheet: DATA_SHEET,
      range: `I2:I${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("I", codes, (code) => found(code)?.name ?? NOT_FOUND_TEXT),
      hints: ["Argumen keempat `XLOOKUP` dipakai bila kodenya tidak ketemu; teks ditulis dalam tanda kutip."],
      tip: tipOf(P3_TIPS.notFound),
    },
    {
      number: 2,
      prompt: `Di J2:J${end}, isi ${P3_HEADERS.price}: ambil "Harga Satuan" part itu; bila kodenya tidak ada di daftar, hasilnya angka 0. Pakai XLOOKUP. ${copied("J")}`,
      points: 30,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("J", codes, (code) => found(code)?.price ?? 0),
      hints: ["Sama dengan soal 1, dengan kolom hasil Harga Satuan dan angka nol sebagai pengganti."],
      tip: tipOf(P3_TIPS.zero),
    },
    {
      number: 3,
      prompt:
        `Di K2:L${end}, isi ${P3_HEADERS.category} (kolom K) dan ${P3_HEADERS.stock} (kolom L) part itu dari daftar part; bila kodenya tidak ada, keduanya teks ${NOT_FOUND_TEXT}. ${dataRows(master)} ` +
        `Tulis satu rumus XLOOKUP di K2, salin ke kanan ke L2, lalu salin K2:L2 ke bawah sampai baris ${end}.`,
      points: 40,
      sheet: DATA_SHEET,
      range: `K2:L${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesReference("$H2")],
      key: gridKey(`K2:L${end}`, codes, master, [(p) => p.category, (p) => p.stock], NOT_FOUND_TEXT),
      hints: ["Kolom kode dikunci hurufnya saja; kolom hasil dikunci barisnya saja supaya bergeser dari Kategori ke Stok saat disalin ke kanan."],
      tip: tipOf(P3_TIPS.mixedRef),
    },
  ];

  return examOf("Level 4 · Practice 3", scenario, master, `kode yang dicek ada di H2:H${end}; sebagian mungkin tidak ada di daftar part.`, "", data, questions);
}

/** The Materi of L04-P3: examples on other sheets and situations (suppliers, molds). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l04-p3-if-not-found",
    lessonId: "xlookup",
    title: "Kalau tidak ketemu: argumen keempat",
    concept: "Kode yang tidak ada membuat `XLOOKUP` menghasilkan `#N/A`. Argumen keempat mengganti error itu dengan teks atau angka pilihanmu.",
    example: { formula: '=XLOOKUP(C6,Pemasok!$A$3:$A$30,Pemasok!$B$3:$B$30,"Belum terdaftar")', note: "nama pemasok, atau `Belum terdaftar` bila kodenya belum ada." },
    steps: ["Tulis tiga argumen seperti biasa.", 'Tambahkan `,"teks pengganti"` sebelum `)` → [[Enter]].'],
    shortcuts: ["Enter"],
  },
  {
    id: "l04-p3-pengganti-angka",
    lessonId: "xlookup",
    title: "Pengganti angka untuk kolom angka",
    concept: "Di kolom yang akan dijumlah, pakai angka `0` sebagai pengganti supaya kolomnya tetap angka semua.",
    example: { formula: "=XLOOKUP(C6,Pemasok!$A$3:$A$30,Pemasok!$D$3:$D$30,0)", note: "ongkos kirim pemasok, `0` bila kodenya belum ada." },
    steps: ["Angka pengganti ditulis tanpa tanda kutip.", "Cek total kolomnya dengan [[Alt+=]]."],
    shortcuts: ["Alt+="],
  },
  {
    id: "l04-p3-salin-kanan",
    lessonId: "xlookup",
    title: "Satu rumus, salin ke kanan dan ke bawah",
    concept: "Kunci huruf kolom sel yang dicari (`$C6`) supaya tetap di kolomnya, dan kunci baris kolom hasil (`D$3:D$30`) supaya hanya bergeser ke kanan.",
    example: { formula: "=XLOOKUP($C6,Mold!$A$3:$A$30,Mold!D$3:D$30)", note: "disalin ke kanan menjadi `E$3:E$30`, ke bawah menjadi `$C7`." },
    steps: ["Tekan [[F4]] berulang sampai bentuk kuncinya pas.", "Salin ke kanan dengan [[Ctrl+R]], lalu ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["F4", "Ctrl+R", "Ctrl+D"],
  },
];

export const practice3: LevelItem<CariScenario> = {
  id: "L04-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
