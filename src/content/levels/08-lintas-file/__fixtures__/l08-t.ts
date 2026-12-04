import { DATA_SHEET } from "@/core/content/level-module";
import { LOG_HEADERS, SOURCE_SHEET } from "../parts";
import { T_FILE, T_PIVOT, T_PIVOT_ANCHOR, T_TIPS, levelTest } from "../test";
import { RIGHT, fixtureToken, fromWorkbookM, itemFixture, sourceLink, wrong, type ExpectedGrade, type Work } from "./item-fixture";
import { excelFiles, formulasFor, rowOf, valuesFor } from "./shared";

/**
 * Test only: the golden fixtures of L08-T (direct links, SUMIFS, XLOOKUP,
 * a PivotTable over a connection at L3, a Power Query Table at P1, all
 * reading `sumber-l08-t.xlsx`). Seed 7, `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(levelTest, fixtureToken("L08-T golden fixture token 00001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...T_TIPS];

export const VARIANTS = ["blank", "correct", "dipindah", "tanpa-pivot-query"] as const;
export type Variant = (typeof VARIANTS)[number];

const S = "[1]Sumber!";
const last = () => FIXTURE.records().length + 1;
const sourceRow = (ref: string) => FIXTURE.records().findIndex((record) => record[0] === FIXTURE.cells()[DATA_SHEET][ref.replace(/^I/, "H")]) + 2;

/** The formulas of questions 1–3. */
const formulas = () => {
  const [q1, q2, q3] = FIXTURE.snapshot().questions;
  return {
    ...formulasFor(q1.key, (ref) => `${S}E${sourceRow(ref)}`),
    ...formulasFor(q2.key, (ref) => `SUMIFS(${S}$E:$E,${S}$B:$B,H${rowOf(ref)})`),
    ...formulasFor(q3.key, (ref) => `_xlfn.XLOOKUP(H${rowOf(ref)},${S}$A$2:$A$${last()},${S}$C$2:$C$${last()})`),
  };
};
/** The Power Query Table at P1: headers and the key values below them. */
const loaded = () => {
  const q6 = FIXTURE.snapshot().questions[5];
  return valuesFor({ ...Object.fromEntries(LOG_HEADERS.map((header, i) => [`${"PQRSTU"[i]}1`, header])), ...q6.key });
};

function work(folder: string, linkTarget: string): Work {
  return {
    links: [sourceLink(T_FILE, { target: linkTarget, absolute: `${folder}\\${T_FILE}` })],
    cells: { ...formulas(), ...loaded() },
    pivot: FIXTURE.pivotOf(T_PIVOT, T_PIVOT_ANCHOR, { connection: { path: `${folder}\\${T_FILE}`, sheet: SOURCE_SHEET } }),
    query: { m: fromWorkbookM(`${folder}\\${T_FILE}`), table: { name: "Sumber", ref: `P1:U${last()}`, columns: [...LOG_HEADERS] } },
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build(work("C:\\Users\\peserta\\Documents\\Latihan", T_FILE));
    case "dipindah":
      return FIXTURE.build(work("D:\\Arsip", `../Arsip/${T_FILE}`));
    case "tanpa-pivot-query":
      return FIXTURE.build({ links: [sourceLink(T_FILE)], cells: formulas() });
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel L3.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: {
    score: 0,
    correctCount: 0,
    questions: [wrong("Sel I2 masih kosong."), wrong("Sel I6 masih kosong."), wrong("Sel I12 masih kosong."), wrong(NO_PIVOT), wrong(NO_PIVOT), wrong("Sel P2 masih kosong.")],
  },
  correct: { score: 100, correctCount: 6, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  dipindah: { score: 100, correctCount: 6, questions: [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, RIGHT] },
  "tanpa-pivot-query": { score: 55, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT, wrong(NO_PIVOT), wrong(NO_PIVOT), wrong("Sel P2 masih kosong.")] },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-T).
const files = excelFiles("L08-T", FIXTURE, ["l08-t-correct"] as const, ["H1:I1", "H2:H3", "H5:I5", "H11:I11", "H12:H14"]);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-t-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-t-correct": EXPECTED.blank };
