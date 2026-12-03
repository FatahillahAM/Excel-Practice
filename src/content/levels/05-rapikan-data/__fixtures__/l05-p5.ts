import { P5_HEADERS, P5_TIPS, practice5 } from "../practice-5";
import { RIGHT, fixtureToken, itemFixture, wrong, type BuildExtra, type Cells, type ExpectedGrade } from "./item-fixture";
import { filesPresent, generatedCells, readExcelFile, typedKey } from "./shared";

/**
 * Test only: the golden fixtures of L05-P5 (Power Query). Seed 7,
 * `minuman-segar-abadi`: 7 raw rows in A2:D8, 5 products after cleaning. A
 * correct load leaves the 5 products as values in G2:J6 under the query's
 * headers in G1:J1, an Excel Table over G1:J6, and the query's M in the
 * DataMashup. The Excel 2021 files (level-5-fixture-panduan.md › L05-P5)
 * skip until the user commits them.
 */

export const FIXTURE = itemFixture(practice5, fixtureToken("L05-P5 golden fixture token 0001"));
export const FIXTURE_TOKEN = FIXTURE.token;
export const TIPS_IN_ORDER = [...P5_TIPS];

/** The M Excel writes for the steps the prompt asks (the spike's `Section1.m`, renamed). */
export const M_CORRECT = `section Section1;

shared Table1 = let
    Source = Excel.CurrentWorkbook(){[Name="Table1"]}[Content],
    #"Changed Type" = Table.TransformColumnTypes(Source,{{"Kode Produk", type text}, {"Nama Produk", type text}, {"Lini", type text}, {"Jumlah", Int64.Type}}),
    #"Trimmed Text" = Table.TransformColumns(#"Changed Type",{{"Kode Produk", Text.Trim, type text}, {"Nama Produk", Text.Trim, type text}}),
    #"Uppercased Text" = Table.TransformColumns(#"Trimmed Text",{{"Kode Produk", Text.Upper, type text}}),
    #"Capitalized Each Word" = Table.TransformColumns(#"Uppercased Text",{{"Nama Produk", Text.Proper, type text}}),
    #"Removed Duplicates" = Table.Distinct(#"Capitalized Each Word")
in
    #"Removed Duplicates";`;

const M_NO_UPPER = M_CORRECT.replace(/\n {4}#"Uppercased Text" = .*\n/, "\n").replace('#"Uppercased Text",{{"Nama Produk"', '#"Trimmed Text",{{"Nama Produk"');

const resultTable = { name: "Table1_2", ref: "G1:J6", columns: P5_HEADERS } as const;
const sourceTable = { name: "Table1", ref: "A1:D8", columns: P5_HEADERS } as const;

export const VARIANTS = ["blank", "correct", "values-only", "no-upper", "no-table", "table-no-query"] as const;
export type Variant = (typeof VARIANTS)[number];

/** The result's values: G1:J1 headers are written by the load too, but are not answer cells. */
export function loadedValues(): Cells {
  return { ...typedKey(FIXTURE, 1), ...typedKey(FIXTURE, 2) };
}

const LOADED: BuildExtra = { tables: [sourceTable, resultTable], m: M_CORRECT };

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(loadedValues(), LOADED);
    case "values-only":
      // The cleaned values typed by hand (or pasted): no query, no Table.
      return FIXTURE.build(loadedValues());
    case "no-upper":
      return FIXTURE.build(loadedValues(), { ...LOADED, m: M_NO_UPPER });
    case "no-table":
      // The query loaded as values only (no Table over the result).
      return FIXTURE.build(loadedValues(), { tables: [sourceTable], m: M_CORRECT });
    case "table-no-query":
      // Values typed into a Table made with Ctrl+T: no query.
      return FIXTURE.build(loadedValues(), { tables: [sourceTable, resultTable] });
  }
}

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: [wrong("Sel G2 masih kosong."), wrong("Sel I2 masih kosong.")] },
  correct: { score: 100, correctCount: 2, questions: [RIGHT, RIGHT] },
  "values-only": {
    score: 0,
    correctCount: 0,
    questions: [
      wrong("Data di G1:J6 belum dijadikan Excel Table."),
      wrong("Data di G1:J6 belum dijadikan Excel Table."),
    ],
  },
  "no-upper": { score: 50, correctCount: 1, questions: [wrong("Query Power Query untuk hasil di G2 belum punya langkah Text.Upper."), RIGHT] },
  "no-table": { score: 0, correctCount: 0, questions: [wrong("Data di G1:J6 belum dijadikan Excel Table."), wrong("Data di G1:J6 belum dijadikan Excel Table.")] },
  "table-no-query": {
    score: 0,
    correctCount: 0,
    questions: [
      wrong("Hasil di G2 belum dari Power Query: file ini belum punya query. Buat lewat Data → From Table/Range, lalu muat hasilnya dengan Close & Load To."),
      wrong("Hasil di I2 belum dari Power Query: file ini belum punya query. Buat lewat Data → From Table/Range, lalu muat hasilnya dengan Close & Load To."),
    ],
  },
};

// ---------------------------------------------------------------------------
// Excel 2021 files (level-5-fixture-panduan.md › L05-P5): made by the user in
// Excel 2021 from the blank file, committed as they are.

export const EXCEL_FIXTURES = ["l05-p5-correct", "l05-p5-tanpa-upper"] as const;
export type ExcelFixture = (typeof EXCEL_FIXTURES)[number];

export const EXPECTED_EXCEL: Readonly<Record<ExcelFixture, ExpectedGrade>> = {
  "l05-p5-correct": EXPECTED.correct,
  // Saved by Excel 2021 without UPPERCASE: Table.Distinct is case-sensitive, so
  // "p-01" and "P-01" both stay and the loaded Table is G1:J8 instead of G1:J6.
  "l05-p5-tanpa-upper": {
    score: 0,
    correctCount: 0,
    questions: [
      wrong("Range Excel Table belum sama dengan data di G1:J6: judul kolom dan semua baris data harus masuk, tanpa kolom atau baris tambahan."),
      wrong("Range Excel Table belum sama dengan data di G1:J6: judul kolom dan semua baris data harus masuk, tanpa kolom atau baris tambahan."),
    ],
  },
};

/** What the user opens in Excel 2021: the blank exam (Power Query cannot be written by code). */
export const BLANKS: Readonly<Record<string, () => Promise<Uint8Array>>> = { "l05-p5-blank": () => buildFixture("blank") };

export const excelFixturesPresent = () => filesPresent("L05-P5", EXCEL_FIXTURES);
export const readExcelFixture = (name: ExcelFixture) => readExcelFile(name);

/** The raw list A1:D8, as generated now. */
export const driftGuardCells = () => generatedCells(FIXTURE, ["A1:D8"]);

