import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import {
  LOG_HEADERS,
  TIPS,
  columnKey,
  drawLog,
  drawVaried,
  examOf,
  isTable,
  linkChecks,
  logCells,
  logRow,
  pivotAnswer,
  pivotKey,
  pivotSourceExternal,
  pivotSpec,
  pivotValues,
  querySourceFile,
  sourceFile,
  sourceRef,
  sourceRows,
  tableCells,
  tipOf,
  valuesCheck,
} from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Test (`L08-T`): every way of reading the source file
 * `sumber-l08-t.xlsx` in one exam. Data A1:F{n+1} is the batch log the
 * learner moves out first.
 *
 * | # | Points | Answer        | Checks                                                           |
 * |---|--------|---------------|------------------------------------------------------------------|
 * | 1 | 15     | I2:I3         | formula · `external_link` · value (Jumlah of two rows)            |
 * | 2 | 20     | I6:I{5+m}     | formula · `external_link` · `SUMIFS` · value (Jumlah per Mesin)   |
 * | 3 | 20     | I12:I14       | formula · `external_link` · `XLOOKUP` · value (Produk)            |
 * | 4 | 15     | L3            | `pivot_source_external` (Rows Shift, Sum of Cacat)                |
 * | 5 | 15     | L3            | `pivot_values`: Sum of Cacat per Shift                            |
 * | 6 | 15     | P2:U{n+1}     | values · Table over P1:U{n+1} · `query_source_file`               |
 */

export const T_FILE = sourceFile("t");
export const T_TIPS = [TIPS.linkFormula, TIPS.sumifsLink, TIPS.xlookupLink, TIPS.pivotExternal, TIPS.pivotExternalRefresh, TIPS.queryFromFile] as const;
export const T_PIVOT_ANCHOR = "L3";
export const T_PIVOT = pivotSpec({ rows: ["Shift"], values: [{ field: "Cacat", aggregation: "sum" }] });
export const T_RESULT_COLUMN = "P";

const byName = (a: string, b: string) => (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0);

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const end = n + 1;
  const order = random.shuffle(rows.map((_, i) => i));
  const direct = order.slice(0, 2);
  const lookups = order.slice(2, 5).map((i) => rows[i]);
  const machines = [...new Set(rows.map((row) => row.machine))].sort(byName);
  const lastMachine = 5 + machines.length;
  const result = tableCells(T_RESULT_COLUMN, LOG_HEADERS, rows.map(logRow));
  const resultKey = Object.fromEntries(Object.entries(result).filter(([ref]) => Number(ref.replace(/^[A-Z]+/, "")) >= 2));

  const data = {
    ...logCells(rows),
    H1: "Kode Batch",
    I1: "Jumlah",
    ...Object.fromEntries(direct.map((i, k) => [`H${k + 2}`, rows[i].code])),
    H5: "Mesin",
    I5: "Total Jumlah",
    ...Object.fromEntries(machines.map((machine, i) => [`H${i + 6}`, machine])),
    H11: "Kode Batch",
    I11: "Produk",
    ...Object.fromEntries(lookups.map((row, i) => [`H${i + 12}`, row.code])),
  };
  const answer = pivotAnswer(T_PIVOT_ANCHOR);

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I3, ambil "Jumlah" (kolom E) batch di H2:H3 dengan rumus yang merujuk langsung sel di file sumber, misalnya =${sourceRef(T_FILE)}E4. Di file sumber, batch H2 ada di baris ${direct[0] + 2} dan H3 di baris ${direct[1] + 2}. ${sourceRows(T_FILE, n)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: "I2:I3",
      checks: linkChecks(T_FILE),
      key: columnKey("I", 2, direct.map((i) => rows[i].qty)),
      hints: ["Ketik =, pindah ke file sumber dengan Ctrl+Tab, klik selnya, lalu Enter."],
      tip: tipOf(TIPS.linkFormula),
    },
    {
      number: 2,
      prompt: `Di I6:I${lastMachine}, hitung total "Jumlah" tiap mesin di H6:H${lastMachine} dengan SUMIFS yang range-nya ada di file ${T_FILE} (Jumlah di kolom E, Mesin di kolom B). ${sourceRows(T_FILE, n)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: `I6:I${lastMachine}`,
      checks: linkChecks(T_FILE, "SUMIFS"),
      key: columnKey("I", 6, machines.map((machine) => rows.filter((row) => row.machine === machine).reduce((sum, row) => sum + row.qty, 0))),
      hints: ["Range dari file sumber dikunci dengan `$`; kriterianya `H6` di file ini.", "Hasilnya `#VALUE!`? Buka file sumbernya lalu tekan Ctrl+Alt+F9."],
      tip: tipOf(TIPS.sumifsLink),
    },
    {
      number: 3,
      prompt: `Di I12:I14, cari "Produk" tiap kode batch di H12:H14 dengan XLOOKUP ke file ${T_FILE} (Kode Batch di kolom A, Produk di kolom C). ${sourceRows(T_FILE, n)}`,
      points: 20,
      sheet: DATA_SHEET,
      range: "I12:I14",
      checks: linkChecks(T_FILE, "XLOOKUP"),
      key: columnKey("I", 12, lookups.map((row) => row.product)),
      hints: ["`lookup_array` dan `return_array` diambil dari file sumber; `lookup_value` dari `H12`."],
      tip: tipOf(TIPS.xlookupLink),
    },
    {
      number: 4,
      prompt: `Buat PivotTable dari file ${T_FILE} lewat Insert → PivotTable → From External Data Source (tabel Sumber$), di Existing Worksheet sel ${T_PIVOT_ANCHOR} sheet Data. Masukkan "Shift" ke Rows dan "Cacat" ke Values (Sum). ${sourceRows(T_FILE, n)}`,
      points: 15,
      ...answer,
      checks: [pivotSourceExternal(T_PIVOT, T_FILE)],
      hints: ["Sumbernya harus koneksi ke file sumber: Choose Connection → Browse for More."],
      tip: tipOf(TIPS.pivotExternal),
    },
    {
      number: 5,
      prompt: `Angka di PivotTable itu harus total "Cacat" tiap "Shift" dari seluruh data file sumber. ${sourceRows(T_FILE, n)} Kalau file sumber diubah, Refresh PivotTable-nya.`,
      points: 15,
      ...answer,
      checks: [pivotValues(T_PIVOT, pivotKey(rows, T_PIVOT))],
      hints: ["Cek Rows berisi Shift saja dan Values berisi Sum of Cacat, lalu Refresh."],
      tip: tipOf(TIPS.pivotExternalRefresh),
    },
    {
      number: 6,
      prompt: `Muat sheet Sumber file ${T_FILE} dengan Power Query (Data → Get Data → From File → From Workbook) sebagai tabel di sel ${T_RESULT_COLUMN}1 sheet Data (Load To → Table → Existing worksheet). Hasilnya tabel P1:U${end} dengan judul kolom yang sama dengan file sumber. ${sourceRows(T_FILE, n)}`,
      points: 15,
      sheet: DATA_SHEET,
      range: `P2:U${end}`,
      checks: [valuesCheck, isTable(`P1:U${end}`, LOG_HEADERS), querySourceFile(T_FILE)],
      key: resultKey,
      hints: ["Pakai From Workbook, bukan From Table/Range: query harus membaca file sumber.", "Di jendela Import Data pilih Table dan Existing worksheet, lalu klik `P1`."],
      tip: tipOf(TIPS.queryFromFile),
    },
  ];

  return examOf("Level 8 · Test", scenario, T_FILE, n, data, questions);
}

export const levelTest: LevelItem<LinkScenario> = {
  id: "L08-T",
  kind: "test",
  number: 6,
  generate,
};
