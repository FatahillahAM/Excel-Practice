import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { BASE_CHECKS, LOG_SIZES, TIPS, cellChecks, dataRows, drawLog, drawVaried, examOf, logCells, tipOf, totalOutput, totalTarget, valueCheck } from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Practice 1 (`L09-P1`): KPI. Data A1:F{n+1} (n = 15–20) is the
 * daily production log; H2:H4 label the KPI.
 *
 * | # | Points | Answer | Checks                                         |
 * |---|--------|--------|------------------------------------------------|
 * | 1 | 30     | I2     | formula · `SUM` · value (total Output)          |
 * | 2 | 30     | I3     | formula · `SUM` · value (total Target)          |
 * | 3 | 40     | I4     | formula · value (% capaian = Output / Target)   |
 */

export const P1_TIPS = [TIPS.sumTotal, TIPS.sumTarget, TIPS.percent] as const;

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam {
  const rows = drawLog(random, scenario, random.pick(LOG_SIZES));
  const n = rows.length;
  const end = n + 1;
  const output = totalOutput(rows);
  const target = totalTarget(rows);
  const data = { ...logCells(rows), H1: "KPI", I1: "Nilai", H2: "Total Output", H3: "Total Target", H4: "% Capaian" };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2, hitung total "Output" (kolom C) seluruh data dengan SUM. ${dataRows(n)}`,
      points: 30,
      sheet: DATA_SHEET,
      range: "I2",
      checks: cellChecks("SUM"),
      key: { I2: output },
      hints: [`Range-nya \`C2:C${end}\`: dari baris 2 sampai baris data terakhir, tanpa judul kolom.`, "Klik `I2`, ketik `=SUM(`, blok kolom Output, tutup kurung, Enter."],
      tip: tipOf(TIPS.sumTotal),
    },
    {
      number: 2,
      prompt: `Di I3, hitung total "Target" (kolom D) seluruh data dengan SUM. ${dataRows(n)}`,
      points: 30,
      sheet: DATA_SHEET,
      range: "I3",
      checks: cellChecks("SUM"),
      key: { I3: target },
      hints: ["Sama seperti `I2`, tapi range-nya kolom D.", "Target dijumlah, bukan dirata-rata."],
      tip: tipOf(TIPS.sumTarget),
    },
    {
      number: 3,
      prompt: `Di I4, hitung % capaian: total Output dibagi total Target (boleh merujuk I2 dan I3). Jangan dikali 100; tampilkan sebagai persen dengan Ctrl+Shift+%. ${dataRows(n)}`,
      points: 40,
      sheet: DATA_SHEET,
      range: "I4",
      checks: [...BASE_CHECKS, valueCheck],
      key: { I4: output / target },
      hints: ["Rumusnya cukup `=I2/I3`.", "Kalau hasilnya 97 atau 9700%, berarti masih dikali 100; hapus `*100`-nya."],
      tip: tipOf(TIPS.percent),
    },
  ];

  return examOf("Level 9 · Practice 1", scenario, n, data, questions);
}

/** The Materi of L09-P1: the steps on another table (a warehouse's daily picking). */
export const P1_MATERI: readonly MateriCard[] = [
  {
    id: "l09-p1-total",
    lessonId: "kpi-persen-capaian",
    title: "KPI pertama: total dengan `SUM`",
    concept: "KPI (Key Performance Indicator) adalah angka ringkas yang dilihat atasan lebih dulu. Yang paling dasar: total hasil dan total target dalam satu periode.",
    example: { formula: "=SUM(C2:C31)", note: "total kolom `C` (misalnya jumlah order yang dikirim gudang) dari baris 2 sampai 31." },
    steps: ["Klik sel tujuan, ketik `=SUM(`.", "Blok kolom angkanya dari baris 2 sampai baris terakhir.", "Tutup kurung, Enter. Atau pakai AutoSum dengan [[Alt+=]] lalu cek range-nya."],
    shortcuts: ["Alt+="],
  },
  {
    id: "l09-p1-persen",
    lessonId: "kpi-persen-capaian",
    title: "% capaian: hasil dibagi target",
    concept: "% capaian menunjukkan seberapa dekat hasil dengan target. 100% berarti tepat target, di bawah 100% berarti kurang, di atasnya berarti lebih.",
    example: { formula: "=I2/I3", note: "total hasil di `I2` dibagi total target di `I3`; 2.850 / 3.000 = 0,95, tampil 95% setelah diformat persen." },
    steps: ["Ketik `=I2/I3` di sel % capaian.", "Tekan [[Ctrl+Shift+%]] untuk format persen.", "Jangan dikali 100: format persen sudah mengalikannya untuk tampilan."],
    shortcuts: ["Ctrl+Shift+%"],
  },
];

export const practice1: LevelItem<SummaryScenario> = {
  id: "L09-P1",
  kind: "practice",
  number: 1,
  materi: P1_MATERI,
  generate,
};
