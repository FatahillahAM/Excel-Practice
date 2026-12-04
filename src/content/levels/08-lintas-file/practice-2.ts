import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { SHIFTS } from "../07-pivot/parts";
import { TIPS, columnKey, drawLog, drawVaried, examOf, linkChecks, logCells, sourceFile, sourceRows, tipOf } from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Practice 2 (`L08-P2`): SUMIFS and COUNTIFS over the source file.
 * Data A1:F{n+1} is the batch log the learner moves to `sumber-l08-p2.xlsx`;
 * H2:H{m+1} lists the machines (A to Z), M2 holds a shift.
 *
 * | # | Points | Answer      | Checks                                                       |
 * |---|--------|-------------|--------------------------------------------------------------|
 * | 1 | 40     | I2:I{m+1}   | formula · `external_link` · `SUMIFS` · value (Jumlah/mesin)   |
 * | 2 | 60     | J2:J{m+1}   | formula · `external_link` · `COUNTIFS` · value (batch/mesin in the M2 shift) |
 */

export const P2_FILE = sourceFile("p2");
export const P2_TIPS = [TIPS.sumifsLink, TIPS.countifsLink] as const;
export const P2_PARAM_CELL = "M2";

const byName = (a: string, b: string) => (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0);

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const shift = random.pick(SHIFTS);
  const machines = [...new Set(rows.map((row) => row.machine))].sort(byName);
  const m = machines.length;
  const last = m + 1;
  const data = {
    ...logCells(rows),
    H1: "Mesin",
    I1: "Total Jumlah",
    J1: "Batch shift",
    ...Object.fromEntries(machines.map((machine, i) => [`H${i + 2}`, machine])),
    L2: "Shift",
    [P2_PARAM_CELL]: shift,
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I${last}, hitung total "Jumlah" tiap mesin di H2:H${last} dengan SUMIFS yang range-nya ada di file ${P2_FILE} (Jumlah di kolom E, Mesin di kolom B). ${sourceRows(P2_FILE, n)}`,
      points: 40,
      sheet: DATA_SHEET,
      range: `I2:I${last}`,
      checks: linkChecks(P2_FILE, "SUMIFS"),
      key: columnKey("I", 2, machines.map((machine) => rows.filter((row) => row.machine === machine).reduce((sum, row) => sum + row.qty, 0))),
      hints: [
        "Bentuknya `=SUMIFS(` range Jumlah file sumber, range Mesin file sumber, `H2` `)`. Range dari file lain dipilih dengan klik setelah pindah ke file sumber.",
        "Kunci range file sumber dengan F4 supaya tidak bergeser saat rumus disalin ke bawah; `H2` dibiarkan tanpa `$`.",
      ],
      tip: tipOf(TIPS.sumifsLink),
    },
    {
      number: 2,
      prompt: `Di J2:J${last}, hitung banyak batch tiap mesin di H2:H${last} pada shift di ${P2_PARAM_CELL}, dengan COUNTIFS yang range-nya ada di file ${P2_FILE} (Mesin di kolom B, Shift di kolom D). ${sourceRows(P2_FILE, n)}`,
      points: 60,
      sheet: DATA_SHEET,
      range: `J2:J${last}`,
      checks: linkChecks(P2_FILE, "COUNTIFS"),
      key: columnKey("J", 2, machines.map((machine) => rows.filter((row) => row.machine === machine && row.shift === shift).length)),
      hints: ["`COUNTIFS` memakai dua pasang: range Mesin dengan `H2`, lalu range Shift dengan `$M$2`.", "Mesin yang tidak punya batch di shift itu hasilnya `0`, bukan kosong."],
      tip: tipOf(TIPS.countifsLink),
    },
  ];

  return examOf("Level 8 · Practice 2", scenario, P2_FILE, n, data, questions);
}

/** The Materi of L08-P2: the steps on another pair of files (a sales log). */
export const P2_MATERI: readonly MateriCard[] = [
  {
    id: "l08-p2-sumifs",
    lessonId: "rumus-lintas-file",
    title: "`SUMIFS` dengan range di file lain",
    concept: "`sum_range` dan `criteria_range` boleh dari file sumber, sementara kriterianya sel di file laporan. Semua range harus sama panjang.",
    example: { formula: "=SUMIFS([jual.xlsx]Log!$D$2:$D$50,[jual.xlsx]Log!$B$2:$B$50,A2)", note: "total penjualan toko di `A2` dari file `jual.xlsx`." },
    steps: ["Ketik `=SUMIFS(` di file laporan.", "Pindah ke file sumber dengan [[Ctrl+Tab]], blok range angkanya, ketik koma.", "Blok range kriteria di file sumber, koma, lalu kembali dan klik sel kriteria di file laporan."],
    shortcuts: ["Ctrl+Tab"],
  },
  {
    id: "l08-p2-countifs",
    lessonId: "rumus-lintas-file",
    title: "`COUNTIFS` dengan dua kriteria",
    concept: "Setiap pasangan range dan kriteria ditulis berurutan. Sel kriteria yang sama untuk semua baris dikunci dengan `$`.",
    example: { formula: "=COUNTIFS([jual.xlsx]Log!$B$2:$B$50,A2,[jual.xlsx]Log!$C$2:$C$50,$F$1)", note: "banyak transaksi toko `A2` untuk kategori di `F1`." },
    steps: ["Tulis pasangan pertama: range Toko file sumber, `A2`.", "Tulis pasangan kedua: range Kategori file sumber, `$F$1`.", "Salin rumusnya ke bawah."],
    shortcuts: ["F4"],
  },
  {
    id: "l08-p2-terbuka",
    lessonId: "rumus-lintas-file",
    title: "File sumber harus terbuka",
    concept: "`SUMIFS` dan `COUNTIFS` ke file lain menghasilkan `#VALUE!` kalau dihitung ulang saat file sumbernya tertutup. Nilai yang sudah tersimpan tetap ada sampai dihitung ulang.",
    example: { formula: "=SUM([jual.xlsx]Log!$D$2:$D$50)", note: "`SUM` biasa tetap bisa dihitung walau `jual.xlsx` tertutup." },
    steps: ["Buka file sumbernya dulu.", "Tekan [[Ctrl+Alt+F9]] di file laporan untuk menghitung ulang semua rumus."],
    shortcuts: ["Ctrl+Alt+F9"],
  },
];

export const practice2: LevelItem<LinkScenario> = {
  id: "L08-P2",
  kind: "practice",
  number: 2,
  materi: P2_MATERI,
  generate,
};
