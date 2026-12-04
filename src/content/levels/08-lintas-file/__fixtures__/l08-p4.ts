import { PIVOT_ANCHOR, SOURCE_SHEET } from "../parts";
import { P4_FILE, P4_PIVOT, P4_TIPS, practice4 } from "../practice-4";
import { RIGHT, fixtureToken, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles } from "./shared";

/**
 * Test only: the golden fixtures of L08-P4 (a PivotTable at H3 over a
 * connection to `sumber-l08-p4.xlsx`: Rows Mesin, Sum of Jumlah). Seed 7,
 * `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(practice4, fixtureToken("L08-P4 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P4_TIPS];

export const VARIANTS = ["blank", "correct", "range-internal", "file-lain", "dipindah", "count-bukan-sum"] as const;
export type Variant = (typeof VARIANTS)[number];

const connection = (path: string) => ({ path, sheet: SOURCE_SHEET });

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ pivot: FIXTURE.pivotOf(P4_PIVOT, PIVOT_ANCHOR, { connection: connection(`C:\\Users\\peserta\\Documents\\Latihan\\${P4_FILE}`) }) });
    case "range-internal":
      // Copy instead of Cut: the PivotTable is made from the log left on Data.
      return FIXTURE.build({ cut: false, pivot: FIXTURE.pivotOf(P4_PIVOT, PIVOT_ANCHOR) });
    case "file-lain":
      return FIXTURE.build({ pivot: FIXTURE.pivotOf(P4_PIVOT, PIVOT_ANCHOR, { connection: connection("C:\\Users\\peserta\\Documents\\sumber.xlsx") }) });
    case "dipindah":
      // Another PC, another folder: only the file name counts.
      return FIXTURE.build({ pivot: FIXTURE.pivotOf(P4_PIVOT, PIVOT_ANCHOR, { connection: connection(`E:\\Kantor\\Laporan\\${P4_FILE}`) }) });
    case "count-bukan-sum":
      return FIXTURE.build({ pivot: FIXTURE.pivotOf(P4_PIVOT, PIVOT_ANCHOR, { connection: connection(P4_FILE), values: [{ field: "Jumlah", aggregation: "count" }] }) });
  }
}

const NO_PIVOT = "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.";
const LAYOUT = "Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.";

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong(NO_PIVOT), wrong(NO_PIVOT), wrong(NO_PIVOT)] },
  correct: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "range-internal": {
    score: 60,
    correctCount: 2,
    questions: [wrong(`PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file ${P4_FILE}.`), RIGHT, RIGHT],
  },
  "file-lain": { score: 60, correctCount: 2, questions: [wrong(`PivotTable sudah bersumber dari file lain, tapi file-nya bukan ${P4_FILE}.`), RIGHT, RIGHT] },
  dipindah: { score: 100, correctCount: 3, questions: [RIGHT, RIGHT, RIGHT] },
  "count-bukan-sum": {
    score: 40,
    correctCount: 1,
    questions: [RIGHT, wrong("Jumlah di Values masih dihitung dengan Count, seharusnya Sum. Ubah lewat Value Field Settings."), wrong(LAYOUT)],
  },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-P4). The drift guard has no generated cell outside the log: the token and template are checked.
const files = excelFiles("L08-P4", FIXTURE, ["l08-p4-correct", "l08-p4-range-internal"] as const, []);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = {
  "l08-p4-correct": EXPECTED.correct,
  "l08-p4-range-internal": EXPECTED["range-internal"],
};
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p4-correct": EXPECTED.blank, "l08-p4-range-internal": EXPECTED.blank };
