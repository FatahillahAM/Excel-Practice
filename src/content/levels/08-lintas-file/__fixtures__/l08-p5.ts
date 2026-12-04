import { LOG_HEADERS } from "../parts";
import { P5_FILE, P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, fromTableM, fromWorkbookM, itemFixture, wrong, type ExpectedGrade } from "./item-fixture";
import { excelFiles, valuesFor } from "./shared";

/**
 * Test only: the golden fixtures of L08-P5 (a Power Query reading
 * `sumber-l08-p5.xlsx`, loaded as a Table at H1:M{n+1}). Seed 7,
 * `minuman-segar-abadi`.
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L08-P5 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P5_TIPS];

export const VARIANTS = ["blank", "correct", "dipindah", "from-table", "bukan-tabel"] as const;
export type Variant = (typeof VARIANTS)[number];

const last = () => FIXTURE.records().length + 1;
/** The loaded Table's cells: the headers in H1:M1 and the key values below them. */
const loaded = () => {
  const [q1, q2] = FIXTURE.snapshot().questions;
  const headers = Object.fromEntries(LOG_HEADERS.map((header, i) => [`${"HIJKLM"[i]}1`, header]));
  return valuesFor({ ...headers, ...q1.key, ...q2.key });
};
const table = () => ({ name: "Sumber", ref: `H1:M${last()}`, columns: [...LOG_HEADERS] });

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build();
    case "correct":
      return FIXTURE.build({ cells: loaded(), query: { m: fromWorkbookM(`C:\\Users\\peserta\\Documents\\Latihan\\${P5_FILE}`), table: table() } });
    case "dipindah":
      return FIXTURE.build({ cells: loaded(), query: { m: fromWorkbookM(`\\\\server\\bersama\\${P5_FILE}`), table: table() } });
    case "from-table": {
      // Copy instead of Cut, then From Table/Range on the log left on Data: the query reads this workbook.
      return FIXTURE.build({ cut: false, cells: loaded(), query: { m: fromTableM, table: table() } });
    }
    case "bukan-tabel":
      // Loaded, then converted to a range (Table Design → Convert to Range): the values stay, the Table is gone.
      return FIXTURE.build({ cells: loaded(), query: { m: fromWorkbookM(P5_FILE) } });
  }
}

const WRONG_SOURCE = (ref: string) => `Query Power Query untuk hasil di ${ref} belum membaca file ${P5_FILE}. Buat lewat Data → Get Data → From File → From Workbook.`;

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel H2 masih kosong."), wrong("Sel J2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  dipindah: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "from-table": { score: 0, correctCount: 0, questions: [wrong(WRONG_SOURCE("H2")), wrong(WRONG_SOURCE("J2"))] },
  "bukan-tabel": { score: 40, correctCount: 1, questions: [RIGHT, wrong(`Data di H1:M${last()} belum dijadikan Excel Table.`)] },
};

// Excel 2021 files (level-8-fixture-panduan.md › L08-P5).
const files = excelFiles("L08-P5", FIXTURE, ["l08-p5-correct"] as const, []);
export const { EXCEL_FIXTURES, excelFixturesPresent, readExcelFixture, driftGuardCells, PREFILLED } = files;
export const EXPECTED_EXCEL: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p5-correct": EXPECTED.correct };
export const EXPECTED_PREFILLED: Readonly<Record<(typeof EXCEL_FIXTURES)[number], ExpectedGrade>> = { "l08-p5-correct": EXPECTED.blank };
