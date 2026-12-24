import { DATA_SHEET, type ExamQuestion, type GeneratedExam } from "@/core/content/level-module";
import { FINAL_EXAM_ITEM_ID, type FinalExamItem } from "@/core/content/final-exam-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  AFTER,
  BEFORE,
  BASE_CHECKS,
  DOWNTIME_PIVOT,
  DOWNTIME_SHEET,
  LOOKUP_FUNCTIONS,
  MASTER_SHEET,
  PRODUKSI_SHEET,
  TIPS,
  anyOfChecks,
  averageOutput,
  causeTotals,
  cellChecks,
  cleanNames,
  columnChart,
  columnKey,
  conditionalFormat,
  downtimeThreshold,
  downtimeTotals,
  drawData,
  drawVaried,
  examOf,
  externalLink,
  improved,
  linesOf,
  linkChecks,
  objectAnswer,
  outputTotals,
  pivotSourceExternal,
  pivotValues,
  rowsOf,
  tableCells,
  tipOf,
  topDowntime,
  totalOutput,
  totalTarget,
  usesFunctions,
  valueCheck,
} from "./parts";
import type { FinalExamScenario } from "./scenarios";

/**
 * Ujian Akhir (`UA`, ticket 7.4): one report from three data files. The exam
 * file carries the sheets Produksi, Downtime and Master Mesin
 * (`sourceSheets`); the learner moves each to its own workbook (any name)
 * and builds the report on Data, every formula reading those files. m = 4–6
 * machines (Data A2:A{m+1}, by code); no hints (quota 0).
 *
 * | # | Points | Part (plan)          | Answer        | Checks                                                                          |
 * |---|--------|----------------------|---------------|---------------------------------------------------------------------------------|
 * | 1 | 15     | Rapikan data         | B2:B{m+1}     | formula · `external_link` · `TRIM` + `PROPER` · value (Nama Mesin, cleaned)      |
 * | 2 | 10     | Rumus lintas file    | C2:C{m+1}     | formula · `external_link` · `XLOOKUP` · value (Lini)                             |
 * | 3 | 15     | Rumus lintas file    | D2:E{m+1}     | formula · `external_link` · `SUMIFS` · value (Total Output, Total Downtime)      |
 * | 4 | 20     | Pivot dari file lain | K3 (anchor)   | `pivot_source_external` + `pivot_values` (Rows Penyebab, Sum of Durasi (menit))  |
 * | 5 | 10     | Summary · KPI        | H2:H4         | formula · value (Total Output, Total Target, % Capaian)                          |
 * | 6 | 10     | Summary · before/after | H7:H8       | formula · `AVERAGEIFS` · value (average Output, Sebelum and Sesudah)             |
 * | 7 | 10     | Summary · Top N      | H11:I13       | formula · `LARGE`/`XLOOKUP`/`MATCH`/`XMATCH` · value (Top 3 downtime, code)      |
 * | 8 | 5      | Summary · grafik     | D2 (anchor)   | `chart_present`: Column, values Data!D2:D{m+1}, labels Data!A2:A{m+1}           |
 * | 9 | 5      | Summary · CF         | E2 (anchor)   | `conditional_format`: E2:E{m+1}, cellIs greaterThan T                            |
 *
 * Rapikan 15 · Rumus lintas file 25 · Pivot 20 · Summary 40 (user, 2026-12-24).
 */

export const UA_TIPS = [TIPS.cleanLookup, TIPS.xlookupLink, TIPS.sumifsLink, TIPS.pivotExternal, TIPS.kpi, TIPS.beforeAfter, TIPS.topN, TIPS.columnChart, TIPS.cfGreaterThan] as const;
export const UA_PIVOT_ANCHOR = "K3";
export const UA_TOP = 3;

function generate(seed: number, scenario: FinalExamScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: FinalExamScenario): GeneratedExam | null {
  const draw = drawData(random, scenario);
  const m = draw.codes.length;
  const last = m + 1;
  const top = topDowntime(draw, UA_TOP);
  const dtTotals = downtimeTotals(draw);
  const threshold = downtimeThreshold(random, dtTotals);
  // Refused: a tie in the Top N, no round threshold, or Sesudah not better than Sebelum (the scenario says the fix worked).
  if (top === null || threshold === null || !improved(draw)) return null;
  const [n, d, k] = [draw.produksi.length, draw.downtime.length, draw.master.length];
  const produksi = rowsOf(PRODUKSI_SHEET, n);
  const downtime = rowsOf(DOWNTIME_SHEET, d);
  const master = rowsOf(MASTER_SHEET, k);

  const data = {
    ...tableCells("A", ["Kode Mesin", "Nama Mesin", "Lini", "Total Output", "Total Downtime (menit)"], draw.codes.map((code) => [code])),
    G1: "KPI",
    H1: "Nilai",
    G2: "Total Output",
    G3: "Total Target",
    G4: "% Capaian",
    G6: "Periode",
    H6: "Rata-rata Output",
    G7: BEFORE,
    G8: AFTER,
    G10: "Peringkat",
    H10: "Total Downtime (menit)",
    I10: "Kode Mesin",
    ...columnKey("G", 11, [1, 2, 3]),
    K1: "Downtime per Penyebab",
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Rapikan data. Di B2:B${last}, tulis "Nama Mesin" tiap kode di A2:A${last} dari file Master Mesin (Kode Mesin di kolom A, Nama Mesin di kolom B). Nama di file itu berantakan: buang spasi berlebih dengan TRIM dan rapikan huruf besar-kecilnya dengan PROPER. Satu rumus boleh menggabungkan XLOOKUP, TRIM dan PROPER. ${master}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `B2:B${last}`,
      checks: [...BASE_CHECKS, externalLink, usesFunctions("TRIM", "PROPER"), valueCheck],
      key: columnKey("B", 2, cleanNames(draw)),
      hints: [],
      tip: tipOf(TIPS.cleanLookup),
    },
    {
      number: 2,
      prompt: `Di C2:C${last}, cari "Lini" tiap kode di A2:A${last} dengan XLOOKUP ke file Master Mesin (Kode Mesin di kolom A, Lini di kolom C). ${master}`,
      points: 10,
      sheet: DATA_SHEET,
      range: `C2:C${last}`,
      checks: linkChecks("XLOOKUP"),
      key: columnKey("C", 2, linesOf(draw)),
      hints: [],
      tip: tipOf(TIPS.xlookupLink),
    },
    {
      number: 3,
      prompt: `Di D2:D${last}, hitung total "Output" tiap kode mesin dengan SUMIFS ke file Produksi (Kode Mesin di kolom B, Output di kolom D). Di E2:E${last}, hitung total "Durasi (menit)" tiap kode mesin dengan SUMIFS ke file Downtime (Kode Mesin di kolom B, Durasi di kolom D). ${produksi} ${downtime}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `D2:E${last}`,
      checks: linkChecks("SUMIFS"),
      key: { ...columnKey("D", 2, outputTotals(draw)), ...columnKey("E", 2, dtTotals) },
      hints: [],
      tip: tipOf(TIPS.sumifsLink),
    },
    {
      number: 4,
      prompt: `Buat PivotTable dari file Downtime lewat Insert → PivotTable → From External Data Source (tabel Downtime$), di Existing Worksheet sel ${UA_PIVOT_ANCHOR} sheet Data. Masukkan "Penyebab" ke Rows dan "Durasi (menit)" ke Values (Sum). Angkanya harus total durasi tiap penyebab dari seluruh data. ${downtime}`,
      points: 20,
      ...objectAnswer(UA_PIVOT_ANCHOR),
      checks: [pivotSourceExternal(DOWNTIME_PIVOT), pivotValues(DOWNTIME_PIVOT, causeTotals(draw))],
      hints: [],
      tip: tipOf(TIPS.pivotExternal),
    },
    {
      number: 5,
      prompt: `KPI di H2:H4 dengan rumus: H2 total "Output" seluruh data Produksi, H3 total "Target" (kolom E), dan H4 % capaian, yaitu H2 dibagi H3. Jangan dikali 100; tampilkan H4 sebagai persen. ${produksi}`,
      points: 10,
      sheet: DATA_SHEET,
      range: "H2:H4",
      checks: [...BASE_CHECKS, valueCheck],
      key: { H2: totalOutput(draw), H3: totalTarget(draw), H4: totalOutput(draw) / totalTarget(draw) },
      hints: [],
      tip: tipOf(TIPS.kpi),
    },
    {
      number: 6,
      prompt: `Di H7:H8, hitung rata-rata "Output" untuk periode di G7 dan G8 dengan AVERAGEIFS ke file Produksi (Periode di kolom F). ${produksi}`,
      points: 10,
      sheet: DATA_SHEET,
      range: "H7:H8",
      checks: cellChecks("AVERAGEIFS"),
      key: { H7: averageOutput(draw, BEFORE), H8: averageOutput(draw, AFTER) },
      hints: [],
      tip: tipOf(TIPS.beforeAfter),
    },
    {
      number: 7,
      prompt: `Di H11:H13, ambil 3 total downtime terbesar dari E2:E${last} dengan LARGE (peringkat di G11:G13), dan di I11:I13 kode mesinnya dengan INDEX dan MATCH atau XLOOKUP. Tidak ada total yang kembar.`,
      points: 10,
      sheet: DATA_SHEET,
      range: "H11:I13",
      checks: anyOfChecks("LARGE", ...LOOKUP_FUNCTIONS),
      key: { ...columnKey("H", 11, top.map((t) => t.total)), ...columnKey("I", 11, top.map((t) => t.code)) },
      hints: [],
      tip: tipOf(TIPS.topN),
    },
    {
      number: 8,
      prompt: `Buat Clustered Column chart total Output tiap mesin: batangnya dari D2:D${last} dengan label sumbu kode mesin di A2:A${last}. Posisi dan judul grafik bebas.`,
      points: 5,
      ...objectAnswer("D2"),
      checks: [columnChart(`D2:D${last}`, `A2:A${last}`)],
      hints: [],
      tip: tipOf(TIPS.columnChart),
    },
    {
      number: 9,
      prompt: `Tandai Total Downtime (E2:E${last}) yang lebih dari ${threshold} menit dengan Conditional Formatting → Highlight Cells Rules → Greater Than. Warnanya bebas.`,
      points: 5,
      ...objectAnswer("E2"),
      checks: [conditionalFormat(`E2:E${last}`, { type: "cellIs", operator: "greaterThan", value: threshold })],
      hints: [],
      tip: tipOf(TIPS.cfGreaterThan),
    },
  ];

  return examOf(scenario, draw, data, questions);
}

export const ujianAkhir: FinalExamItem<FinalExamScenario> = {
  id: FINAL_EXAM_ITEM_ID,
  generate,
};
