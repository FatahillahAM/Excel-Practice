import type { ExamQuestion, GeneratedExam, LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { sortedUniqueThatMatters } from "./practice-5";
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
  sortText,
  spillChecks,
  spillClose,
  spillRange,
  tableCells,
  tipOf,
} from "./parts";
import type { ModernScenario } from "./scenarios";

/**
 * Level 6 · Test (`L06-T`): P1–P5 mixed. Data A1:F{n+1} is the batch log
 * (n = 11–14, distinct Cacat); V2 holds a machine and V3 a shift (labels in
 * U2:U3).
 *
 * | # | Points | Answer    | Expected formula (one possible form)                                                 |
 * |---|--------|-----------|--------------------------------------------------------------------------------------|
 * | 1 | 15     | H2:H{m+1} | `=SORT(UNIQUE(B2:B{n+1}))`                                                           |
 * | 2 | 15     | J2        | `=COUNTA(UNIQUE(C2:C{n+1}))`                                                         |
 * | 3 | 20     | L2:L{a+1} | `=FILTER(A2:A{n+1},(B2:B{n+1}=V2)*(D2:D{n+1}=V3))`                                   |
 * | 4 | 20     | N2:N{n+1} | `=SORTBY(A2:A{n+1},F2:F{n+1},-1)`                                                    |
 * | 5 | 15     | P2        | `=LET(jumlah,SUMIFS(E2:E{n+1},B2:B{n+1},V2),cacat,SUMIFS(F2:F{n+1},B2:B{n+1},V2),jumlah-cacat)` |
 * | 6 | 15     | R2:R{b+1} | `=SORT(UNIQUE(FILTER(C2:C{n+1},B2:B{n+1}=V2)))`                                      |
 *
 * The machines in data order are not A to Z (so `SORT` matters in question
 * 1); a ≥ 2 and below the machine's batches (the shift matters); the products
 * of the machine hold a repeat and are not already A to Z.
 */

export const TEST_ANSWER_HEADERS = { H: "Daftar Mesin", J: "Jumlah Produk Unik", L: "Batch Mesin dan Shift", N: "Urut Cacat", P: "Unit Baik Mesin", R: "Produk Mesin Dipilih" } as const;
export const TEST_LABELS = ["Mesin Dipilih", "Shift Dipilih"] as const;
export const TEST_TIPS = [TIPS.unique, TIPS.countaUnique, TIPS.filterAnd, TIPS.sortby, TIPS.let, TIPS.sortUniqueFilter] as const;

function generate(seed: number, scenario: ModernScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: ModernScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, { minRows: 11, maxRows: 14 });
  const n = rows.length;
  const end = n + 1;

  const uniqueMachines = excelUnique(rows.map((row) => row.machine));
  const machines = sortText(uniqueMachines);
  if (machines.every((machine, i) => machine === uniqueMachines[i])) return null;
  const productCount = excelUnique(rows.map((row) => row.product)).length;

  const machine = random.pick(uniqueMachines);
  const ofMachine = rows.filter((row) => row.machine === machine);
  const shift = random.pick(SHIFTS);
  const matched = filtered(ofMachine, (row) => row.shift === shift, (row) => row.code);
  if (matched.length < 2 || matched.length >= ofMachine.length) return null;

  const byRejects = [...rows].sort((a, b) => b.rejects - a.rejects).map((row) => row.code);
  const good = ofMachine.reduce((sum, row) => sum + row.qty - row.rejects, 0);
  const products = sortedUniqueThatMatters(ofMachine.map((row) => row.product));
  if (products === null) return null;

  const data = {
    ...tableCells("A", LOG_HEADERS, rows.map(logRow)),
    ...headersAt(TEST_ANSWER_HEADERS),
    ...paramCells("U", [
      [TEST_LABELS[0], machine],
      [TEST_LABELS[1], shift],
    ]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di H2, tampilkan daftar "Mesin" tanpa dobel, urut A ke Z, dalam satu rumus. Pakai SORT dan UNIQUE. ${dataRows(n)} ${spillClose("H2")}`,
      points: 15,
      sheet: "Data",
      range: spillRange("H", machines.length),
      checks: spillChecks("SORT", "UNIQUE"),
      key: listKey("H", machines),
      hints: ["Dua fungsi: satu membuang dobel, satu mengurutkan.", "`UNIQUE` di dalam, `SORT` di luar."],
      tip: tipOf(TIPS.unique),
    },
    {
      number: 2,
      prompt: `Di J2, hitung ada berapa "Produk" yang berbeda. Pakai COUNTA dan UNIQUE. ${dataRows(n)} Hasilnya satu angka.`,
      points: 15,
      sheet: "Data",
      range: "J2",
      checks: cellChecks("COUNTA", "UNIQUE"),
      key: { J2: productCount },
      hints: ["Buat daftar produk tanpa dobel, lalu hitung isinya.", "`COUNTA` membungkus `UNIQUE`."],
      tip: tipOf(TIPS.countaUnique),
    },
    {
      number: 3,
      prompt: `Di L2, tampilkan "Kode Batch" batch dari mesin di V2 pada shift di V3. Pakai FILTER. ${dataRows(n)} ${spillClose("L2")}`,
      points: 20,
      sheet: "Data",
      range: spillRange("L", matched.length),
      checks: spillChecks("FILTER"),
      key: listKey("L", matched),
      hints: ["Dua syarat yang harus benar dua-duanya: kalikan keduanya dengan `*`, masing-masing dalam kurung.", "Syarat pertama membandingkan kolom mesin dengan `V2`, syarat kedua kolom shift dengan `V3`."],
      tip: tipOf(TIPS.filterAnd),
    },
    {
      number: 4,
      prompt: `Di N2, tampilkan "Kode Batch" semua batch, diurutkan dari "Cacat" terbesar. Pakai SORTBY. ${dataRows(n)} ${spillClose("N2")}`,
      points: 20,
      sheet: "Data",
      range: spillRange("N", n),
      checks: spillChecks("SORTBY"),
      key: listKey("N", byRejects),
      hints: ["Yang ditampilkan kolom kode, patokannya kolom cacat.", "Dari besar ke kecil berarti arah -1."],
      tip: tipOf(TIPS.sortby),
    },
    {
      number: 5,
      prompt: `Di P2, hitung unit baik mesin di V2: total "Jumlah" dikurangi total "Cacat" mesin itu. Pakai LET untuk memberi nama kedua total, dan SUMIFS. ${dataRows(n)} Hasilnya satu angka.`,
      points: 15,
      sheet: "Data",
      range: "P2",
      checks: cellChecks("LET", "SUMIFS"),
      key: { P2: good },
      hints: ["Dua pasangan nama dan nilai, masing-masing berisi satu `SUMIFS` dengan syarat mesin.", "Hitungan terakhir `LET`: nama total jumlah dikurangi nama total cacat."],
      tip: tipOf(TIPS.let),
    },
    {
      number: 6,
      prompt: `Di R2, tampilkan daftar "Produk" yang pernah dibuat mesin di V2, tanpa dobel dan urut A ke Z, dalam satu rumus. Pakai SORT, UNIQUE, dan FILTER. ${dataRows(n)} ${spillClose("R2")}`,
      points: 15,
      sheet: "Data",
      range: spillRange("R", products.length),
      checks: spillChecks("SORT", "UNIQUE", "FILTER"),
      key: listKey("R", products),
      hints: ["Saring produk dengan syarat mesin, buang yang dobel, lalu urutkan.", "Urutan bungkusnya dari dalam: `FILTER`, `UNIQUE`, `SORT`."],
      tip: tipOf(TIPS.sortUniqueFilter),
    },
  ];

  return examOf("Level 6 · Test", scenario, `Log batch ada di sheet "Data" (A1:F${end}); mesin dan shift yang dipilih ada di V2 dan V3.`, data, questions);
}

export const levelTest: LevelItem<ModernScenario> = {
  id: "L06-T",
  kind: "test",
  number: 6,
  generate,
};
