import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  BASE_CHECKS,
  BEFORE,
  AFTER,
  LOOKUP_FUNCTIONS,
  TIPS,
  anyOfChecks,
  average,
  cellChecks,
  columnKey,
  conditionalFormat,
  dataRows,
  datesOf,
  downtimeByMachine,
  drawLog,
  drawVaried,
  examOf,
  inPeriod,
  lineChart,
  logCells,
  objectAnswer,
  outputByDate,
  outputThreshold,
  tableCells,
  tipOf,
  topDowntime,
  totalOutput,
  totalTarget,
  valueCheck,
  type LogSize,
} from "./parts";
import type { SummaryScenario } from "./scenarios";

/**
 * Level 9 · Test (`L09-T`): one Summary. Data A1:F{n+1} is the log of 4–6
 * machines over 3–5 days (n = 18–20). Given: the total downtime per machine
 * at M1:N{m+1} (no ties) and the total output per date at P1:Q{k+1}.
 *
 * | # | Points | Answer        | Checks                                                              |
 * |---|--------|---------------|---------------------------------------------------------------------|
 * | 1 | 15     | I2            | formula · `SUM` · value (total Output)                               |
 * | 2 | 15     | I3            | formula · value (% capaian = Output / Target)                        |
 * | 3 | 20     | I6:I7         | formula · `AVERAGEIFS` · value (average Output, Sebelum and Sesudah) |
 * | 4 | 20     | I10:J12       | formula · `LARGE`/`XLOOKUP`/`MATCH`/`XMATCH` · value (Top 3 downtime) |
 * | 5 | 15     | Q2 (anchor)   | `chart_present`: Line, values Data!Q2:Q{k+1}, labels Data!P2:P{k+1}   |
 * | 6 | 15     | C2 (anchor)   | `conditional_format`: C2:C{n+1}, cellIs lessThan T                   |
 */

export const T_TIPS = [TIPS.sumTotal, TIPS.percent, TIPS.averageifs, TIPS.topName, TIPS.lineChart, TIPS.cfLessThan] as const;
export const T_SIZES: readonly LogSize[] = [
  [4, 5],
  [5, 4],
  [3, 6],
];
export const T_TOP = 3;

function generate(seed: number, scenario: SummaryScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: SummaryScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario, random.pick(T_SIZES));
  const n = rows.length;
  const end = n + 1;
  const top = topDowntime(rows, T_TOP);
  const threshold = outputThreshold(random, rows);
  if (top === null || threshold === null) return null;
  const totals = downtimeByMachine(rows);
  const dates = datesOf(rows);
  const lastMachine = totals.length + 1;
  const lastDate = dates.length + 1;
  const [before, after] = [BEFORE, AFTER].map((period) => inPeriod(rows, period));

  const data = {
    ...logCells(rows),
    H1: "KPI",
    I1: "Nilai",
    H2: "Total Output",
    H3: "% Capaian",
    H5: "Periode",
    I5: "Rata-rata Output",
    H6: BEFORE,
    H7: AFTER,
    H9: "Peringkat",
    I9: "Downtime (menit)",
    J9: "Mesin",
    ...columnKey("H", 10, [1, 2, 3]),
    ...tableCells("M", ["Mesin", "Total Downtime (menit)"], totals.map((t) => [t.machine, t.total])),
    ...tableCells("P", ["Tanggal", "Total Output"], dates.map((date, i) => [date, outputByDate(rows)[i]])),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2, hitung total "Output" (kolom C) seluruh data dengan SUM. ${dataRows(n)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: "I2",
      checks: cellChecks("SUM"),
      key: { I2: totalOutput(rows) },
      hints: [`Range-nya \`C2:C${end}\`.`],
      tip: tipOf(TIPS.sumTotal),
    },
    {
      number: 2,
      prompt: `Di I3, hitung % capaian: total Output dibagi total "Target" (kolom D). Jangan dikali 100; tampilkan sebagai persen. ${dataRows(n)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: "I3",
      checks: [...BASE_CHECKS, valueCheck],
      key: { I3: totalOutput(rows) / totalTarget(rows) },
      hints: [`Contohnya \`=I2/SUM(D2:D${end})\`.`],
      tip: tipOf(TIPS.percent),
    },
    {
      number: 3,
      prompt: `Di I6:I7, hitung rata-rata "Output" untuk periode di H6 dan H7 dengan AVERAGEIFS (kolom "Periode" di kolom F). ${dataRows(n)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: "I6:I7",
      checks: cellChecks("AVERAGEIFS"),
      key: { I6: average(before.map((row) => row.output)), I7: average(after.map((row) => row.output)) },
      hints: ["Kriterianya sel `H6`; kunci kedua range dengan `$` lalu salin ke `I7`."],
      tip: tipOf(TIPS.averageifs),
    },
    {
      number: 4,
      prompt: `Tabel M1:N${lastMachine} berisi total downtime tiap mesin. Di I10:I12, ambil 3 downtime terbesar dengan LARGE (peringkat di H10:H12), dan di J10:J12 nama mesinnya dengan INDEX dan MATCH atau XLOOKUP. Tidak ada total yang kembar. ${dataRows(n)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: "I10:J12",
      checks: anyOfChecks("LARGE", ...LOOKUP_FUNCTIONS),
      key: { ...columnKey("I", 10, top.map((t) => t.total)), ...columnKey("J", 10, top.map((t) => t.machine)) },
      hints: [`\`=LARGE($N$2:$N$${lastMachine},H10)\` untuk angkanya, lalu cari namanya di \`M2:M${lastMachine}\`.`],
      tip: tipOf(TIPS.topName),
    },
    {
      number: 5,
      prompt: `Tabel P1:Q${lastDate} berisi total Output tiap tanggal. Buat Line Chart dari tabel itu: garisnya dari Q2:Q${lastDate} dengan label sumbu tanggal di P2:P${lastDate}. Posisi dan judul grafik bebas. ${dataRows(n)}`,
      points: 15,
      ...objectAnswer("Q2"),
      checks: [lineChart(`Q2:Q${lastDate}`, `P2:P${lastDate}`)],
      hints: [`Blok \`P1:Q${lastDate}\` termasuk judulnya, lalu Insert → Line.`],
      tip: tipOf(TIPS.lineChart),
    },
    {
      number: 6,
      prompt: `Tandai Output (C2:C${end}) yang kurang dari ${threshold} dengan Conditional Formatting → Highlight Cells Rules → Less Than. Warnanya bebas. ${dataRows(n)}`,
      points: 15,
      ...objectAnswer("C2"),
      checks: [conditionalFormat(`C2:C${end}`, { type: "cellIs", operator: "lessThan", value: threshold })],
      hints: [`Isi angka ${threshold} langsung di kotak Less Than.`],
      tip: tipOf(TIPS.cfLessThan),
    },
  ];

  return examOf("Level 9 · Test", scenario, n, data, questions);
}

export const levelTest: LevelItem<SummaryScenario> = {
  id: "L09-T",
  kind: "test",
  number: 6,
  generate,
};
