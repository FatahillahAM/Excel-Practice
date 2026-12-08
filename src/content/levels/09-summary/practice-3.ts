import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOOKUP_FUNCTIONS, TIPS, anyOfChecks, cellChecks, columnKey, dataRows, downtimeByMachine, drawLog, drawVaried, examOf, logCells, tableCells, tipOf, topDowntime, type LogSize } from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Practice 3 (`L09-P3`): Top 5 downtime. Data A1:F{n+1} is the log
 * of 6–8 machines over 2–3 days (n = 14–18); H1:I{m+1} already holds the
 * total downtime per machine (log order, `SUMIFS` of the log; no two totals
 * tie). K2:K6 hold the ranks 1–5.
 *
 * | # | Points | Answer | Checks                                                                   |
 * |---|--------|--------|--------------------------------------------------------------------------|
 * | 1 | 50     | L2:L6  | formula · `LARGE` · value (the 5 largest totals)                          |
 * | 2 | 50     | M2:M6  | formula · `XLOOKUP`, `MATCH` or `XMATCH` · value (their machines)          |
 */

export const P3_TIPS = [TIPS.large, TIPS.topName] as const;
export const P3_SIZES: readonly LogSize[] = [
  [2, 7],
  [3, 6],
  [2, 8],
];
export const TOP = 5;

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, random.pick(P3_SIZES));
  const n = rows.length;
  const top = topDowntime(rows, TOP);
  if (top === null) return null;
  const totals = downtimeByMachine(rows);
  const last = totals.length + 1;
  const data = {
    ...logCells(rows),
    ...tableCells("H", ["Mesin", "Total Downtime (menit)"], totals.map((t) => [t.machine, t.total])),
    K1: "Peringkat",
    L1: "Downtime (menit)",
    M1: "Mesin",
    ...columnKey("K", 2, [1, 2, 3, 4, 5]),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Tabel H1:I${last} sudah berisi total downtime tiap mesin dari log. Di L2:L6, ambil 5 total downtime terbesar dari I2:I${last} dengan LARGE; peringkatnya ada di K2:K6. ${dataRows(n)}`,
      points: 50,
      sheet: DATA_SHEET,
      range: "L2:L6",
      checks: cellChecks("LARGE"),
      key: columnKey("L", 2, top.map((t) => t.total)),
      hints: [`Di \`L2\`: \`=LARGE($I$2:$I$${last},K2)\`, lalu salin sampai \`L6\`.`, "Kunci range-nya dengan `$`, tapi biarkan `K2` bergeser."],
      tip: tipOf(TIPS.large),
    },
    {
      number: 2,
      prompt: `Di M2:M6, cari nama mesin untuk tiap downtime di L2:L6 dengan INDEX dan MATCH (atau XLOOKUP) ke tabel H2:I${last}. Tidak ada total yang kembar, jadi tiap angka cocok dengan satu mesin. ${dataRows(n)}`,
      points: 50,
      sheet: DATA_SHEET,
      range: "M2:M6",
      checks: anyOfChecks(...LOOKUP_FUNCTIONS),
      key: columnKey("M", 2, top.map((t) => t.machine)),
      hints: [`\`MATCH(L2,$I$2:$I$${last},0)\` memberi posisi baris; \`INDEX($H$2:$H$${last},...)\` mengambil nama di posisi itu.`, "Jangan lupa argumen `0` di `MATCH` supaya mencari yang sama persis."],
      tip: tipOf(TIPS.topName),
    },
  ];

  return examOf("Level 9 · Practice 3", scenario, n, data, questions);
}

/** The Materi of L09-P3: the steps on another table (work processes and their time). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l09-p3-large",
    lessonId: "top-n",
    title: "`LARGE`: Top N tanpa mengurutkan data",
    concept: "`LARGE` mengambil nilai terbesar ke-1, ke-2, dan seterusnya dari satu range. Data aslinya tidak perlu diurutkan, jadi laporan tetap ikut berubah saat data berubah.",
    example: { formula: "=LARGE($C$2:$C$12,K2)", note: "nilai terbesar ke-`K2` dari kolom `C`; dengan `K2` = 1 hasilnya nilai paling besar." },
    steps: ["Tulis peringkat 1 sampai 5 di satu kolom.", "Di sebelahnya, tulis `LARGE` dengan range terkunci dan k dari sel peringkat.", "Salin ke bawah dengan [[Ctrl+D]]."],
    shortcuts: ["Ctrl+D"],
  },
  {
    id: "l09-p3-index-match",
    lessonId: "top-n",
    title: "Nama di balik nilai Top N",
    concept: "Setelah nilai terbesarnya ketemu, cari baris yang punya nilai itu dan ambil namanya. `MATCH` mencari posisinya, `INDEX` mengambil isinya.",
    example: { formula: "=INDEX($B$2:$B$12,MATCH(L2,$C$2:$C$12,0))", note: "nama proses di kolom `B` yang waktunya sama dengan `L2`." },
    steps: ["`MATCH(nilai, kolom_nilai, 0)` memberi posisi.", "`INDEX(kolom_nama, posisi)` mengambil namanya.", "Kunci kedua range dengan [[F4]] lalu salin ke bawah."],
    shortcuts: ["F4"],
  },
  {
    id: "l09-p3-xlookup",
    lessonId: "top-n",
    title: "Atau cukup `XLOOKUP`",
    concept: "`XLOOKUP` menggabungkan `INDEX` dan `MATCH` dalam satu fungsi, dan sudah ada di Excel 2021.",
    example: { formula: "=XLOOKUP(L2,$C$2:$C$12,$B$2:$B$12)", note: "cari `L2` di kolom `C`, kembalikan isi kolom `B` di baris yang sama." },
    steps: ["Argumen pertama nilai yang dicari, kedua kolom tempat mencari, ketiga kolom hasil.", "Kalau ada dua nilai kembar, keduanya memberi nama yang sama; pastikan nilainya unik."],
    shortcuts: [],
  },
];

export const practice3: LevelItem<SummaryScenario> = {
  id: "L09-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
