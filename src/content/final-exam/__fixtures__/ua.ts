import { formulaCell, type FixtureCell } from "@/adapters/workbook/__fixtures__/formula-cells";
import type { FixtureExternalLink } from "@/adapters/workbook/__fixtures__/external-link-part";
import { DATA_SHEET } from "@/core/content/level-module";
import { DOWNTIME_HEADERS, DOWNTIME_PIVOT, DOWNTIME_SHEET, EXAMPLE_FILES, MASTER_SHEET, PRODUKSI_SHEET } from "../parts";
import { UA_PIVOT_ANCHOR, UA_TIPS } from "../ujian-akhir";
import { RIGHT, filesPresent, fixtureToken, itemFixture, readExcelFile, wrong, type ExpectedGrade, type Work } from "./item-fixture";

/**
 * Test only: the golden fixtures of the Ujian Akhir. Seed 7,
 * `minuman-segar-abadi`. `correct` moves the three data sheets to
 * produksi.xlsx, downtime.xlsx and master-mesin.xlsx and builds the report on
 * Data from them; `salinan` keeps the sheets in the exam file and reads them
 * there (the move step skipped); `nama-belum-rapi` looks the names up without
 * TRIM and PROPER; `tanpa-pivot-grafik-cf` has the formulas only; `blank` is
 * the exam as downloaded.
 */

export const FIXTURE = itemFixture(fixtureToken("UA golden fixture token 00000001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...UA_TIPS];

export const VARIANTS = ["blank", "correct", "salinan", "nama-belum-rapi", "tanpa-pivot-grafik-cf"] as const;
export type Variant = (typeof VARIANTS)[number];

const FOLDER = "C:\\Users\\peserta\\Documents\\Ujian Akhir";
/** The three files in `[n]` order (Excel numbers the links in the order the formulas first use them). */
export const LINKS: readonly FixtureExternalLink[] = [
  { target: EXAMPLE_FILES[MASTER_SHEET], absolute: `${FOLDER}\\${EXAMPLE_FILES[MASTER_SHEET]}`, sheets: [MASTER_SHEET] },
  { target: EXAMPLE_FILES[PRODUKSI_SHEET], absolute: `${FOLDER}\\${EXAMPLE_FILES[PRODUKSI_SHEET]}`, sheets: [PRODUKSI_SHEET] },
  { target: EXAMPLE_FILES[DOWNTIME_SHEET], absolute: `${FOLDER}\\${EXAMPLE_FILES[DOWNTIME_SHEET]}`, sheets: [DOWNTIME_SHEET] },
];

const snapshot = () => FIXTURE.snapshot();
const keys = () => snapshot().questions.map((q) => q.key as Record<string, number | string>);
const machines = () => Object.keys(keys()[0]).length;
const lastData = () => machines() + 1;
const lastOf = (sheet: string, width: number) => FIXTURE.rows(sheet, width).length + 1;
const row = (ref: string) => /\d+$/.exec(ref)![0];
const threshold = () => {
  const check = snapshot().questions[8].checks[0];
  if (check.name !== "conditional_format" || check.rule.type !== "cellIs") throw new Error("UA Q9 is a Greater Than rule");
  return check.rule.value;
};

/** Where the data is read: the moved files (`[1]`…`[3]`) or the sheets kept in this file. */
interface Sources {
  master: string;
  produksi: string;
  downtime: string;
}
const MOVED: Sources = { master: "'[1]Master Mesin'!", produksi: "[2]Produksi!", downtime: "[3]Downtime!" };
const KEPT: Sources = { master: "'Master Mesin'!", produksi: "Produksi!", downtime: "Downtime!" };

const fill = (key: Record<string, number | string>, formulaOf: (ref: string) => string): Record<string, FixtureCell> =>
  Object.fromEntries(Object.entries(key).map(([ref, value]) => [ref, formulaCell(formulaOf(ref), value)]));

function cells(s: Sources, cleanNames = true): Record<string, FixtureCell> {
  const [q1, q2, q3, , q5, q6, q7] = keys();
  const k = lastOf(MASTER_SHEET, 3);
  const n = lastOf(PRODUKSI_SHEET, 6);
  const d = lastOf(DOWNTIME_SHEET, 4);
  const m = lastData();
  const lookup = (column: string, ref: string) => `_xlfn.XLOOKUP(A${row(ref)},${s.master}$A$2:$A$${k},${s.master}$${column}$2:$${column}$${k})`;
  return {
    ...fill(q1, (ref) => (cleanNames ? `PROPER(TRIM(${lookup("B", ref)}))` : lookup("B", ref))),
    ...fill(q2, (ref) => lookup("C", ref)),
    ...fill(q3, (ref) =>
      ref.startsWith("D") ? `SUMIFS(${s.produksi}$D$2:$D$${n},${s.produksi}$B$2:$B$${n},A${row(ref)})` : `SUMIFS(${s.downtime}$D$2:$D$${d},${s.downtime}$B$2:$B$${d},A${row(ref)})`,
    ),
    H2: formulaCell(`SUM(${s.produksi}$D$2:$D$${n})`, q5.H2),
    H3: formulaCell(`SUM(${s.produksi}$E$2:$E$${n})`, q5.H3),
    H4: formulaCell("H2/H3", q5.H4),
    ...fill(q6, (ref) => `AVERAGEIFS(${s.produksi}$D$2:$D$${n},${s.produksi}$F$2:$F$${n},G${row(ref)})`),
    ...fill(q7, (ref) => (ref.startsWith("H") ? `LARGE($E$2:$E$${m},G${row(ref)})` : `INDEX($A$2:$A$${m},MATCH(H${row(ref)},$E$2:$E$${m},0))`)),
  };
}

const pivot = (connection: boolean): NonNullable<Work["pivot"]> => {
  const records = FIXTURE.rows(DOWNTIME_SHEET, 4);
  return {
    ...FIXTURE.pivotOf(DOWNTIME_PIVOT, UA_PIVOT_ANCHOR, connection ? { connection: { path: `${FOLDER}\\${EXAMPLE_FILES[DOWNTIME_SHEET]}`, sheet: DOWNTIME_SHEET } } : {}),
    source: { sheet: DOWNTIME_SHEET, ref: `A1:D${records.length + 1}` },
    headers: DOWNTIME_HEADERS,
    records,
  };
};
const chart = () => ({ type: "column" as const, name: "Data!$D$1", values: `Data!$D$2:$D$${lastData()}`, categories: `Data!$A$2:$A$${lastData()}` });
const formats = () => [{ sqref: `E2:E${lastData()}`, rules: [{ type: "cellIs" as const, operator: "greaterThan", formula: String(threshold()) }] }];

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({ move: false });
    case "correct":
      return FIXTURE.build({ links: LINKS, cells: cells(MOVED), pivot: pivot(true), chart: chart(), formats: formats() });
    case "salinan":
      return FIXTURE.build({ move: false, cells: cells(KEPT), pivot: pivot(false), chart: chart(), formats: formats() });
    case "nama-belum-rapi":
      return FIXTURE.build({ links: LINKS, cells: cells(MOVED, false), pivot: pivot(true), chart: chart(), formats: formats() });
    case "tanpa-pivot-grafik-cf":
      return FIXTURE.build({ links: LINKS, cells: cells(MOVED) });
  }
}

const ALL_RIGHT = Array.from({ length: 9 }, () => RIGHT);
const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel K3.";
const NO_CHART = "Belum ada grafik di file ini untuk data mulai D2. Blok datanya, lalu Insert → Charts.";
const NO_CF = "Belum ada Conditional Formatting di range yang diminta soal (mulai E2). Blok range-nya, lalu Home → Conditional Formatting.";
const notLinked = (ref: string) => wrong(`Rumus di ${ref} belum merujuk file lain. Data sumbernya harus diambil dari file sumber, bukan dari sheet di file ini.`);

// The first failing check of each question gives its reason.
export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: {
    score: 0,
    correctCount: 0,
    questions: [
      wrong("Sel B2 masih kosong."),
      wrong("Sel C2 masih kosong."),
      wrong("Sel D2 masih kosong."),
      wrong(NO_PIVOT),
      wrong("Sel H2 masih kosong."),
      wrong("Sel H7 masih kosong."),
      wrong("Sel H11 masih kosong."),
      wrong(NO_CHART),
      wrong(NO_CF),
    ],
  },
  correct: { score: 100, correctCount: 9, questions: ALL_RIGHT },
  // The move step skipped: Rapikan and Rumus lintas file (Q1–Q3) and the PivotTable (Q4) need the other files; the Summary does not.
  salinan: {
    score: 40,
    correctCount: 5,
    questions: [
      notLinked("B2"),
      notLinked("C2"),
      notLinked("D2"),
      wrong("PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file sumber."),
      RIGHT,
      RIGHT,
      RIGHT,
      RIGHT,
      RIGHT,
    ],
  },
  "nama-belum-rapi": { score: 85, correctCount: 8, questions: [wrong("Rumus di B2 tidak memakai fungsi TRIM."), ...ALL_RIGHT.slice(1)] },
  "tanpa-pivot-grafik-cf": { score: 70, correctCount: 6, questions: [RIGHT, RIGHT, RIGHT, wrong(NO_PIVOT), RIGHT, RIGHT, RIGHT, wrong(NO_CHART), wrong(NO_CF)] },
};

// Excel 2021 file (ujian-akhir-fixture-panduan.md): the exam done in Excel 2021, the three data files beside it.
export const EXCEL_FIXTURES = ["ua-correct"] as const;
export const excelFixturesPresent = () => filesPresent(EXCEL_FIXTURES);
export const readExcelFixture = (name: (typeof EXCEL_FIXTURES)[number]) => readExcelFile(name);
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "ua-correct": EXPECTED.correct };

/** The generated Data cells the drift guard compares (headers, codes, labels). */
export function driftGuardCells(): Record<string, number | string> {
  const data = FIXTURE.exam().cells[DATA_SHEET];
  const refs = ["A1", "B1", "C1", "D1", "E1", "G1", "H1", "G7", "G8", "G11", "G12", "G13", ...Array.from({ length: machines() }, (_, i) => `A${i + 2}`)];
  return Object.fromEntries(refs.map((ref) => [ref, data[ref]]));
}

/** The workbook the user opens for each file: the generated exam with its data sheets, nothing done yet. */
export const PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], () => Promise<Uint8Array>>> = { "ua-correct": () => FIXTURE.build({ move: false }) };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "ua-correct": EXPECTED.blank };
