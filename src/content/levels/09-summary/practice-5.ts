import type { ExamQuestion, GeneratedExam, LevelItem, MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { LOG_SIZES, TIPS, conditionalFormat, dataRows, drawLog, drawVaried, examOf, logCells, objectAnswer, outputThreshold, tipOf } from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Practice 5 (`L09-P5`): conditional formatting. Data A1:F{n+1}
 * (n = 15–20). The prompt states the threshold T: a multiple of 10 that no
 * output equals, with a quarter to three quarters of the outputs below it.
 *
 * | # | Points | Answer | Checks                                                            |
 * |---|--------|--------|-------------------------------------------------------------------|
 * | 1 | 50     | C2 (anchor) | `conditional_format`: C2:C{n+1}, cellIs lessThan T          |
 * | 2 | 50     | E2 (anchor) | `conditional_format`: E2:E{n+1}, dataBar                    |
 */

export const P5_TIPS = [TIPS.cfLessThan, TIPS.dataBars] as const;

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, random.pick(LOG_SIZES));
  const n = rows.length;
  const end = n + 1;
  const threshold = outputThreshold(random, rows);
  if (threshold === null) return null;

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Tandai Output yang kurang dari ${threshold}: blok C2:C${end}, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than, isi ${threshold}. Warnanya bebas. ${dataRows(n)}`,
      points: 50,
      ...objectAnswer("C2"),
      checks: [conditionalFormat(`C2:C${end}`, { type: "cellIs", operator: "lessThan", value: threshold })],
      hints: [`Range-nya dari \`C2\` sampai \`C${end}\`, tanpa judul kolom.`, "Ketik angkanya langsung di kotak Less Than, bukan alamat sel."],
      tip: tipOf(TIPS.cfLessThan),
    },
    {
      number: 2,
      prompt: `Beri Data Bars pada kolom Downtime: blok E2:E${end}, lalu Home → Conditional Formatting → Data Bars, pilih salah satu warna. ${dataRows(n)}`,
      points: 50,
      ...objectAnswer("E2"),
      checks: [conditionalFormat(`E2:E${end}`, { type: "dataBar" })],
      hints: ["Gradient Fill atau Solid Fill sama-sama Data Bars.", "Kalau range-nya keliru, perbaiki lewat Conditional Formatting → Manage Rules → Applies to."],
      tip: tipOf(TIPS.dataBars),
    },
  ];

  return examOf("Level 9 · Practice 5", scenario, n, logCells(rows), questions, "Pasang Conditional Formatting langsung di kolom data yang disebut tiap soal, lalu klik Finish.");
}

/** The Materi of L09-P5: the steps on another table (daily scrap of a line). */
export const P5_MATERI: readonly MateriCard[] = [
  {
    id: "l09-p5-less-than",
    lessonId: "conditional-formatting",
    title: "Highlight Cells Rules → Less Than",
    concept: "Conditional Formatting mewarnai sel otomatis sesuai aturan. Less Than menandai sel yang nilainya di bawah batas, misalnya output yang belum capai standar.",
    example: { formula: "=C2<500", note: "aturan Less Than 500 sama artinya dengan rumus ini: sel berwarna kalau hasilnya `TRUE`." },
    steps: ["Blok range angkanya, tanpa judul kolom.", "Home → Conditional Formatting → Highlight Cells Rules → Less Than.", "Isi angka batasnya, pilih warna, OK."],
    shortcuts: [],
  },
  {
    id: "l09-p5-data-bars",
    lessonId: "conditional-formatting",
    title: "Data Bars",
    concept: "Data Bars menggambar batang di dalam sel. Makin besar nilainya, makin panjang batangnya, jadi yang paling besar langsung kelihatan tanpa mengurutkan data.",
    example: { formula: "=MAX(E2:E20)", note: "sel dengan nilai sebesar hasil ini mendapat batang paling panjang." },
    steps: ["Blok range angkanya.", "Home → Conditional Formatting → Data Bars.", "Pilih Gradient Fill atau Solid Fill."],
    shortcuts: [],
  },
  {
    id: "l09-p5-manage",
    lessonId: "conditional-formatting",
    title: "Manage Rules: ubah atau hapus aturan",
    concept: "Semua aturan Conditional Formatting di sheet bisa dilihat dan diubah di satu tempat, termasuk range Applies to dan angka batasnya.",
    example: { formula: "=$C$2:$C$20", note: "bentuk range di kolom Applies to pada jendela Manage Rules." },
    steps: ["Home → Conditional Formatting → Manage Rules.", "Pilih This Worksheet di Show formatting rules for.", "Klik aturannya → Edit Rule, atau ubah Applies to lalu OK."],
    shortcuts: [],
  },
];

export const practice5: LevelItem<SummaryScenario> = {
  id: "L09-P5",
  kind: "practice",
  number: 5,
  materi: P5_MATERI,
  generate,
};
