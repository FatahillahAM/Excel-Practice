import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  ANY_LOOKUP,
  BASE_CHECKS,
  CHECK_HEADER,
  LEFT_LOOKUP,
  NAME_HEADER,
  NOT_FOUND_TEXT,
  ORDER_CODE_HEADER,
  ORDER_QTY_HEADER,
  approximateBy,
  approximatePosition,
  columnIn,
  columnKey,
  dataCells,
  dataRows,
  drawCheckCodes,
  drawCovering,
  drawMaster,
  drawNames,
  drawOrders,
  examOf,
  partByCode,
  partByName,
  tipOf,
  usesAnyOf,
  usesFunctions,
  usesKey,
  type Outcomes,
} from "./parts";
import { P1_TIPS } from "./practice-1";
import { P2_TIPS } from "./practice-2";
import { P3_TIPS } from "./practice-3";
import { P4_TIPS } from "./practice-4";
import type { CariScenario } from "./scenarios";

/**
 * Level 4 · Test (`L04-T`): six questions (the instruction-line cap) over the
 * whole level, no time limit, passed at 80. Data A1:E{m+1} the part master;
 * H2:H{k+1} ordered codes with Jumlah in I (answers J…M); N2:N{j+1} part
 * names (answer O); Q2:Q{c+1} codes to check, 1–2 missing (answer R).
 *
 * | # | Points | Answer    | Expected formula (top cell)                                    |
 * |---|--------|-----------|----------------------------------------------------------------|
 * | 1 | 15     | J2:J{k+1} | `=VLOOKUP(H2,$A$2:$E$13,2,FALSE)`                              |
 * | 2 | 20     | K2:K{k+1} | `=XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13)`                           |
 * | 3 | 15     | L2:L{k+1} | `=I2*XLOOKUP(H2,$A$2:$A$13,$E$2:$E$13)` (any lookup)           |
 * | 4 | 15     | M2:M{k+1} | `=MATCH(H2,$A$2:$A$13,0)`                                      |
 * | 5 | 20     | O2:O{j+1} | `=INDEX($A$2:$A$13,MATCH(N2,$B$2:$B$13,0))` (XLOOKUP accepted) |
 * | 6 | 15     | R2:R{c+1} | `=XLOOKUP(Q2,$A$2:$A$13,$B$2:$B$13,"Tidak ada")`               |
 *
 * Tips are the practices' own cards (one id, one card).
 */

export const TEST_HEADERS = { name: "Nama Part", price: "Harga Satuan", value: "Nilai Order", position: "Posisi", code: "Kode Part", checked: "Nama Part Dicek" } as const;

export const TEST_TIPS = {
  exact: P1_TIPS.exact,
  xlookup: P2_TIPS.xlookup,
  inFormula: P2_TIPS.inFormula,
  match: P4_TIPS.match,
  left: P4_TIPS.left,
  notFound: P3_TIPS.notFound,
} as const;

const qtyOf = (exam: GeneratedExam, row: number) => columnIn(exam, "I")[row] as number;

/** Every outcome each question's keys must show in every exam (`showsOutcome`). */
export const TEST_OUTCOMES: Outcomes = [
  ["varied", approximateBy("H", "J", (part) => part.name)],
  ["varied", approximateBy("H", "K", (part) => part.price)],
  ["varied", approximateBy("H", "L", (part, row, exam) => qtyOf(exam, row) * part.price)],
  ["varied", approximatePosition("H", "M")],
  ["varied"],
  ["varied", { kind: "notFound", value: NOT_FOUND_TEXT }],
];

function generate(seed: number, scenario: CariScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawCovering(TEST_OUTCOMES, () => build(random, scenario));
}

function build(random: Random, scenario: CariScenario): GeneratedExam {
  const master = drawMaster(random, scenario);
  const orders = drawOrders(random, master);
  const names = drawNames(random, master);
  const checks = drawCheckCodes(random, master, scenario);
  const end = orders.length + 1;
  const nameEnd = names.length + 1;
  const checkEnd = checks.length + 1;
  const part = (code: string) => partByCode(master, code)!;
  const copied = (column: string, last: number) => `${dataRows(master)} Rumus di ${column}2 harus tetap benar saat disalin ke bawah sampai ${column}${last}.`;

  const data = dataCells(master, [
    {
      column: "H",
      header: ORDER_CODE_HEADER,
      values: orders.map((o) => o.code),
      given: [{ header: ORDER_QTY_HEADER, values: orders.map((o) => o.qty) }],
      answerHeaders: [TEST_HEADERS.name, TEST_HEADERS.price, TEST_HEADERS.value, TEST_HEADERS.position],
    },
    { column: "N", header: NAME_HEADER, values: names, answerHeaders: [TEST_HEADERS.code] },
    { column: "Q", header: CHECK_HEADER, values: checks, answerHeaders: [TEST_HEADERS.checked] },
  ]);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di J2:J${end}, isi ${TEST_HEADERS.name}: cari "Kode Part" di kolom H pada daftar part, lalu ambil "Nama Part"-nya. Pakai VLOOKUP yang cocok persis. ${copied("J", end)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `J2:J${end}`,
      checks: [...BASE_CHECKS, usesFunctions("VLOOKUP"), usesKey("H2")],
      key: columnKey("J", orders, (o) => part(o.code).name),
      hints: ["Nama Part kolom kedua daftar part; tutup `VLOOKUP` dengan `FALSE`."],
      tip: tipOf(TEST_TIPS.exact),
    },
    {
      number: 2,
      prompt: `Di K2:K${end}, isi ${TEST_HEADERS.price}: ambil "Harga Satuan" part itu dari daftar part. Pakai XLOOKUP. ${copied("K", end)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: `K2:K${end}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("H2")],
      key: columnKey("K", orders, (o) => part(o.code).price),
      hints: ["Kolom cari Kode Part, kolom hasil Harga Satuan."],
      tip: tipOf(TEST_TIPS.xlookup),
    },
    {
      number: 3,
      prompt: `Di L2:L${end}, isi ${TEST_HEADERS.value}: "Jumlah" di kolom I dikali "Harga Satuan" part itu dari daftar part, dalam satu rumus. ${copied("L", end)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `L2:L${end}`,
      checks: [...BASE_CHECKS, usesAnyOf(...ANY_LOOKUP), usesKey("H2"), usesKey("I2")],
      key: columnKey("L", orders, (o) => o.qty * part(o.code).price),
      hints: ["Jumlah di baris yang sama dikali hasil lookup harga."],
      tip: tipOf(TEST_TIPS.inFormula),
    },
    {
      number: 4,
      prompt: `Di M2:M${end}, isi ${TEST_HEADERS.position}: urutan ke berapa "Kode Part" di kolom H berada di kolom Kode Part daftar part (baris 2 = 1). Pakai MATCH yang cocok persis. ${copied("M", end)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `M2:M${end}`,
      checks: [...BASE_CHECKS, usesFunctions("MATCH"), usesKey("H2")],
      key: columnKey("M", orders, (o) => master.findIndex((p) => p.code === o.code) + 1),
      hints: ["Argumen ketiga `MATCH` untuk cocok persis."],
      tip: tipOf(TEST_TIPS.match),
    },
    {
      number: 5,
      prompt: `Di O2:O${nameEnd}, isi ${TEST_HEADERS.code}: cari "Nama Part" di kolom N pada daftar part, lalu ambil "Kode Part"-nya. Pakai INDEX dan MATCH, atau XLOOKUP. ${copied("O", nameEnd)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: `O2:O${nameEnd}`,
      checks: [...BASE_CHECKS, usesAnyOf(...LEFT_LOOKUP), usesKey("N2")],
      key: columnKey("O", names, (name) => partByName(master, name)!.code),
      hints: ["Kolom hasil di kiri kolom cari, jadi bukan `VLOOKUP`."],
      tip: tipOf(TEST_TIPS.left),
    },
    {
      number: 6,
      prompt:
        `Di R2:R${checkEnd}, isi ${TEST_HEADERS.checked}: cari "Kode Dicek" di kolom Q pada daftar part dan ambil "Nama Part"-nya; bila kodenya tidak ada di daftar, hasilnya teks ${NOT_FOUND_TEXT}. ` +
        `Pakai XLOOKUP. ${copied("R", checkEnd)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `R2:R${checkEnd}`,
      checks: [...BASE_CHECKS, usesFunctions("XLOOKUP"), usesKey("Q2")],
      key: columnKey("R", checks, (code) => partByCode(master, code)?.name ?? NOT_FOUND_TEXT),
      hints: ["Argumen keempat `XLOOKUP` untuk kode yang tidak ada."],
      tip: tipOf(TEST_TIPS.notFound),
    },
  ];

  return examOf(
    "Level 4 · Test",
    scenario,
    master,
    `kode part yang dipesan ada di H2:H${end} dengan jumlahnya di I2:I${end}, nama part di N2:N${nameEnd}, kode yang dicek di Q2:Q${checkEnd}.`,
    "Test ini tanpa batas waktu; lulus dengan skor 80. ",
    data,
    questions,
  );
}

export const levelTest: LevelItem<CariScenario> = {
  id: "L04-T",
  kind: "test",
  number: 6,
  generate,
};
