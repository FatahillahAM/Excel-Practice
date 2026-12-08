import { z } from "zod";

/**
 * Checks a question declares (AD-3): a checker name from this list plus its
 * parameters. Level modules only declare them; the checker implementations and
 * `grade()` are epic 3's (`src/core/grading`), and read this same list.
 */

/** `$A$1`, `A$1`, `$A1`, `A1`, or a range of two of them (`$E$2:$E$13`). */
const REF_PART = String.raw`\$?[A-Z]{1,3}\$?[1-9]\d{0,6}`;
export const REFERENCE_RE = new RegExp(`^${REF_PART}(:${REF_PART})?$`);

/** A range of cells without `$` (`A1:G13`): where a Table must lie. */
export const PLAIN_RANGE_RE = /^[A-Z]{1,3}[1-9]\d{0,6}:[A-Z]{1,3}[1-9]\d{0,6}$/;

/** An Excel function name as Excel writes it (`SUM`, `COUNTIFS`, `T.TEST`). */
export const FUNCTION_NAME_RE = /^[A-Z][A-Z0-9]*(\.[A-Z0-9]+)*$/;

/** A Power Query (M) library function as the query editor writes it (`Text.Trim`, `Table.Distinct`). */
export const QUERY_STEP_RE = /^[A-Z][A-Za-z]*(\.[A-Z][A-Za-z]*)+$/;

/** A sheet-qualified range as a chart series refers to it (`Data!$I$2:$I$7`, `'Ringkasan 1'!I2:I7`); `$` optional. */
export const SHEET_RANGE_RE = new RegExp(`^(?:'(?:[^']|'')+'|[^'!:\\[\\]*?/\\\\]+)!${REF_PART}(:${REF_PART})?$`);

/** A source workbook's file name as a prompt names it (`sumber-l08-p1.xlsx`): no folder. */
export const SOURCE_FILE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.xlsx$/;

/**
 * The checkers and their parameters:
 * - `formula_present`: every answer cell holds a formula.
 * - `not_hard_coded`: the formula refers to cells, it is not a typed number (`=1250`).
 * - `value_equals_key`: each cell's value equals the key, within
 *   `tolerance × max(1, |key|)` for numbers (relative), exactly for text.
 * - `uses_functions`: the formula of every answer cell calls each of `functions`.
 * - `uses_any_function`: the formula of every answer cell calls at least one
 *   of `functions` (`["IF", "IFS"]`: either is accepted).
 * - `uses_reference`: the formula refers to `ref` as it must appear in the
 *   range's top-left cell; for the other cells the checker shifts it as Excel's
 *   fill does (`$` parts stay fixed). `ref` itself has no sheet; in the
 *   student's formula the reference may carry the question's own sheet prefix
 *   (`Data!$L$2`, `'Data'!$L$2`), never another sheet's. With `anyDollar`,
 *   `$` is ignored on both sides (`I2`, `$I2`, `I$2`, `$I$2` all match the
 *   shifted `I3` as `I3`): the reference itself is required, its locking is not.
 * - `is_table`: the question's sheet has an Excel Table over exactly `ref`
 *   (header row included) with its header row on and `headers` as its column
 *   names, in order. Only the structure: not its name, style, AutoFilter or
 *   sort state. It reads the sheet's Tables, not the answer cells.
 * - `spills`: the answer range is the result of one formula in its top-left
 *   cell, spilled (a dynamic array: SORT, SORTBY, FILTER) over exactly the
 *   range. With it declared, the formula checks (`formula_present`,
 *   `not_hard_coded`, `uses_functions`) look at that top-left cell only and
 *   `value_equals_key` takes the other cells' spilled values; do not combine
 *   it with `uses_reference`.
 * - `values_equal_key`: each answer cell holds the key's value, typed or as a
 *   formula's result (the result of Remove Duplicates or a Power Query load:
 *   values, not formulas), within the same tolerance as `value_equals_key`; a
 *   key of `""` means the cell must be empty (rows Remove Duplicates removed).
 * - `uses_query_steps`: the workbook holds a Power Query whose M formulas call
 *   each of `steps` (`Text.Trim`, `Table.Distinct`). It reads the queries of
 *   the workbook (`DataMashup`), not the answer cells: any query in the
 *   workbook counts, not only the one loaded into the answer range.
 *
 * - `external_link` (Level 8): the formula of every answer cell refers to a
 *   cell or range of another workbook whose file name is `file` (compared
 *   without case; only the file name, never its folder, which is the
 *   learner's PC's). Saved formulas write the workbook as `[1]` and the file
 *   name lives in the workbook's external links. Its value is checked by
 *   `value_equals_key`, from the formula's cached result (the source file
 *   need not be there when grading).
 * - `query_source_file` (Level 8): the workbook has a Power Query that reads
 *   the file `file` (`File.Contents("…\sumber-l08-p5.xlsx")`, compared by
 *   file name without case). It reads the queries, not the answer cells.
 *
 * The PivotTable checks (Level 7, `pivot-grading.md`) read the workbook's
 * PivotTables, PivotCharts and Slicers, never the answer cells: the answer
 * range of a pivot question is the one cell the prompt asks the PivotTable to
 * start at (the reasons name it), and its key is empty (the expected values
 * live in `pivot_values`). Each names the PivotTable it is about by its
 * fields (`pivot`), so the grader finds it wherever it was made
 * (position-independent):
 * - `pivot_present`: a PivotTable whose Rows, Columns, Filters and Values
 *   (with the aggregation) are `pivot`'s; `areas` limits which areas are
 *   checked (default all four). A field in the wrong area fails naming both.
 * - `pivot_values`: the PivotTable's cells, per label (row label, and column
 *   label when `pivot` has Columns; `data` is the index into `pivot.values`),
 *   equal `expected` within `tolerance` (relative, as `value_equals_key`);
 *   Grand Totals are ignored, every other non-empty cell must be expected.
 * - `pivot_filter`: the item selected in the PivotTable's Filters (`via:
 *   "filter"`) or in a Slicer linked to it (`via: "slicer"`) for `field` is
 *   exactly `item`.
 * - `pivotchart_present`: a PivotChart made from the PivotTable, of `chart` type.
 * - `slicer_present`: a Slicer for `field` linked to the PivotTable.
 * - `pivot_source_external` (Level 8): the PivotTable takes its data from
 *   the other workbook `file` (a connection, `cacheSource type="external"`,
 *   or a range of that workbook), compared by file name without case.
 *
 * The Summary checks (Level 9) read the workbook's charts and conditional
 * formatting, never the answer cells; like a pivot question, the answer
 * range is one anchor cell the reasons name and the key is empty:
 * - `chart_present`: a chart (any sheet) with a plot of `chartType` (`line`;
 *   `column` and `bar` are a bar chart's `barDir`) that has a series whose
 *   values refer to `values` (sheet-qualified; `$` and case ignored) and, when
 *   given, whose categories refer to `categories`. Position, size, title and
 *   style are not graded.
 * - `conditional_format`: the question's sheet has a conditional formatting
 *   rule of `rule` (`cellIs` with its operator and number, or `dataBar`)
 *   whose `sqref` covers every cell of `range`. Colours are not graded.
 */
/** The aggregations a pivot question asks for (Value Field Settings › Summarize value field by). */
export const PIVOT_AGGREGATIONS = ["sum", "count", "average"] as const;
export type PivotAggregation = (typeof PIVOT_AGGREGATIONS)[number];

const pivotFieldName = z.string().trim().min(1).max(60);

/**
 * A PivotTable named by its fields: Rows, Columns, Filters, and Values with their aggregation.
 * Only text and number fields are supported on an axis: date fields (Excel
 * groups them into Years/Months) and boolean fields are not, and labels are
 * compared as text. The schema sees names only, so content must not use them.
 */
export const pivotSpecSchema = z
  .object({
    rows: z.array(pivotFieldName).max(4),
    columns: z.array(pivotFieldName).max(4),
    filters: z.array(pivotFieldName).max(4),
    values: z.array(z.object({ field: pivotFieldName, aggregation: z.enum(PIVOT_AGGREGATIONS) }).strict()).min(1).max(4),
  })
  .strict();

export type PivotSpec = z.infer<typeof pivotSpecSchema>;
export const PIVOT_AREAS = ["rows", "columns", "filters", "values"] as const;
export type PivotArea = (typeof PIVOT_AREAS)[number];
/** The PivotChart types a question may ask for. */
export const PIVOT_CHART_TYPES = ["clustered_column", "clustered_bar"] as const;

/** The chart types a `chart_present` question may ask for (a bar chart's `barDir` gives column or bar). */
export const CHART_TYPES = ["line", "column", "bar"] as const;
export type ChartType = (typeof CHART_TYPES)[number];
/** The `cellIs` operators of Highlight Cells Rules, as Excel saves them. */
export const CELL_IS_OPERATORS = ["lessThan", "greaterThan", "lessThanOrEqual", "greaterThanOrEqual", "equal", "notEqual"] as const;
export type CellIsOperator = (typeof CELL_IS_OPERATORS)[number];

export const conditionalRuleSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("cellIs"), operator: z.enum(CELL_IS_OPERATORS), value: z.number().finite() }).strict(),
  z.object({ type: z.literal("dataBar") }).strict(),
]);
export type ConditionalRule = z.infer<typeof conditionalRuleSchema>;

export const CHECKERS = {
  formula_present: z.object({ name: z.literal("formula_present") }).strict(),
  not_hard_coded: z.object({ name: z.literal("not_hard_coded") }).strict(),
  value_equals_key: z
    .object({ name: z.literal("value_equals_key"), tolerance: z.number().finite().min(0).max(0.01) })
    .strict(),
  uses_functions: z
    .object({ name: z.literal("uses_functions"), functions: z.array(z.string().regex(FUNCTION_NAME_RE)).min(1) })
    .strict(),
  uses_any_function: z
    .object({ name: z.literal("uses_any_function"), functions: z.array(z.string().regex(FUNCTION_NAME_RE)).min(2) })
    .strict(),
  uses_reference: z
    .object({ name: z.literal("uses_reference"), ref: z.string().regex(REFERENCE_RE), anyDollar: z.literal(true).optional() })
    .strict(),
  is_table: z
    .object({
      name: z.literal("is_table"),
      ref: z.string().regex(PLAIN_RANGE_RE),
      headers: z.array(z.string().trim().min(1)).min(1),
    })
    .strict(),
  spills: z.object({ name: z.literal("spills") }).strict(),
  values_equal_key: z
    .object({ name: z.literal("values_equal_key"), tolerance: z.number().finite().min(0).max(0.01) })
    .strict(),
  uses_query_steps: z
    .object({ name: z.literal("uses_query_steps"), steps: z.array(z.string().regex(QUERY_STEP_RE)).min(1) })
    .strict(),
  pivot_present: z
    .object({ name: z.literal("pivot_present"), pivot: pivotSpecSchema, areas: z.array(z.enum(PIVOT_AREAS)).min(1).max(4).optional() })
    .strict(),
  pivot_values: z
    .object({
      name: z.literal("pivot_values"),
      pivot: pivotSpecSchema,
      tolerance: z.number().finite().min(0).max(0.01),
      expected: z
        .array(
          z
            .object({
              row: z.string().trim().min(1).max(120),
              column: z.string().trim().min(1).max(120).optional(),
              data: z.number().int().min(0).max(3).optional(),
              value: z.number().finite(),
            })
            .strict(),
        )
        .min(1)
        .max(200),
    })
    .strict(),
  pivot_filter: z
    .object({
      name: z.literal("pivot_filter"),
      pivot: pivotSpecSchema,
      field: pivotFieldName,
      item: z.string().trim().min(1).max(120),
      via: z.enum(["filter", "slicer"]),
    })
    .strict(),
  pivotchart_present: z
    .object({ name: z.literal("pivotchart_present"), pivot: pivotSpecSchema, chart: z.enum(PIVOT_CHART_TYPES) })
    .strict(),
  slicer_present: z.object({ name: z.literal("slicer_present"), pivot: pivotSpecSchema, field: pivotFieldName }).strict(),
  external_link: z.object({ name: z.literal("external_link"), file: z.string().regex(SOURCE_FILE_RE).optional() }).strict(),
  pivot_source_external: z
    .object({ name: z.literal("pivot_source_external"), pivot: pivotSpecSchema, file: z.string().regex(SOURCE_FILE_RE).optional() })
    .strict(),
  query_source_file: z.object({ name: z.literal("query_source_file"), file: z.string().regex(SOURCE_FILE_RE).optional() }).strict(),
  chart_present: z
    .object({
      name: z.literal("chart_present"),
      chartType: z.enum(CHART_TYPES),
      values: z.string().regex(SHEET_RANGE_RE),
      categories: z.string().regex(SHEET_RANGE_RE).optional(),
    })
    .strict(),
  conditional_format: z.object({ name: z.literal("conditional_format"), range: z.string().regex(PLAIN_RANGE_RE), rule: conditionalRuleSchema }).strict(),
} as const;

export type CheckName = keyof typeof CHECKERS;
export const CHECK_NAMES = Object.keys(CHECKERS) as CheckName[];

export const checkSchema = z.discriminatedUnion("name", [
  CHECKERS.formula_present,
  CHECKERS.not_hard_coded,
  CHECKERS.value_equals_key,
  CHECKERS.uses_functions,
  CHECKERS.uses_any_function,
  CHECKERS.uses_reference,
  CHECKERS.is_table,
  CHECKERS.spills,
  CHECKERS.values_equal_key,
  CHECKERS.uses_query_steps,
  CHECKERS.pivot_present,
  CHECKERS.pivot_values,
  CHECKERS.pivot_filter,
  CHECKERS.pivotchart_present,
  CHECKERS.slicer_present,
  CHECKERS.external_link,
  CHECKERS.pivot_source_external,
  CHECKERS.query_source_file,
  CHECKERS.chart_present,
  CHECKERS.conditional_format,
]);

export type Check = z.infer<typeof checkSchema>;

/** The checks that read the workbook's PivotTables, PivotCharts and Slicers, not the answer cells. */
export const PIVOT_CHECK_NAMES: readonly CheckName[] = ["pivot_present", "pivot_values", "pivot_filter", "pivotchart_present", "slicer_present", "pivot_source_external"];

/** A pivot question: it declares a pivot check (its range is one anchor cell, its key empty). */
export function isPivotQuestion(question: { checks: readonly { name: string }[] }): boolean {
  return question.checks.some((check) => (PIVOT_CHECK_NAMES as readonly string[]).includes(check.name));
}

/** The checks that read the workbook's charts and conditional formatting (Level 9), not the answer cells. */
export const SUMMARY_CHECK_NAMES: readonly CheckName[] = ["chart_present", "conditional_format"];

/** A Summary object question: it declares a chart or conditional formatting check (one anchor cell, an empty key). */
export function isSummaryObjectQuestion(question: { checks: readonly { name: string }[] }): boolean {
  return question.checks.some((check) => (SUMMARY_CHECK_NAMES as readonly string[]).includes(check.name));
}

/** A question graded on a workbook object (PivotTable, chart, conditional formatting): one anchor cell, an empty key. */
export function isObjectQuestion(question: { checks: readonly { name: string }[] }): boolean {
  return isPivotQuestion(question) || isSummaryObjectQuestion(question);
}

/**
 * The default relative tolerance of `value_equals_key`. Keys are doubles
 * computed like Excel computes the expected formula, but a product such as
 * 12178.14 × 1.04 is not exact in binary floating point and Excel may round
 * differently, so the checker compares within this tolerance, never exactly.
 */
export const KEY_TOLERANCE = 1e-9;

/**
 * Function names only Microsoft 365 has (`level-curriculum.md` › Dilarang,
 * plus the other Microsoft 365-only functions): Excel 2021 cannot run them, so
 * no question, Instructions text, hint, Tip or level function list may name them.
 */
export const M365_ONLY_FUNCTIONS = [
  "LAMBDA",
  "TEXTSPLIT",
  "VSTACK",
  "HSTACK",
  "TAKE",
  "DROP",
  "GROUPBY",
  "PIVOTBY",
  "TEXTBEFORE",
  "TEXTAFTER",
  "TOCOL",
  "TOROW",
  "WRAPROWS",
  "WRAPCOLS",
  "CHOOSEROWS",
  "CHOOSECOLS",
  "EXPAND",
  "BYROW",
  "BYCOL",
  "MAP",
  "REDUCE",
  "SCAN",
  "MAKEARRAY",
  "ISOMITTED",
  "IMAGE",
  "REGEXTEST",
  "REGEXEXTRACT",
  "REGEXREPLACE",
  "PERCENTOF",
  "TRIMRANGE",
] as const;

const M365_NAMES = M365_ONLY_FUNCTIONS.join("|");
// Not part of a longer or dotted name (`XTAKE`, `T.TAKE`, `TAKE.X`); a sentence's full stop still ends the word.
const BEFORE = "(?<![A-Za-z0-9_]|[A-Za-z0-9_]\\.)";
// Either the bare name in uppercase (`pakai VSTACK`, `=TAKE(`), or the name in any case written as a
// call (`=take(`, `Take(`): ordinary prose (`take a break`, `peta map`) does not match.
const M365_RE = new RegExp(
  `${BEFORE}(?:(${M365_NAMES})(?=\\()|(${M365_NAMES})(?![A-Za-z0-9_]|\\.[A-Za-z0-9_]))`,
  "gi",
);
const UPPERCASE_NAME = new Set<string>(M365_ONLY_FUNCTIONS);

/**
 * The Microsoft 365-only function names in `text` (in uppercase), each once, in
 * order of appearance: whole words in uppercase, as Excel names are written in
 * content (`pakai VSTACK`), or a call in any case (`=take(A1:A9,3)`, `Lambda(x`).
 * Lowercase or capitalized prose without a `(` does not match.
 */
export function findM365Functions(text: string): string[] {
  const names: string[] = [];
  for (const match of text.matchAll(M365_RE)) {
    // A call counts in any case; the bare-word branch matched case-insensitively and counts only in uppercase.
    const name = match[1] !== undefined ? match[1].toUpperCase() : UPPERCASE_NAME.has(match[2]) ? match[2] : null;
    if (name !== null) names.push(name);
  }
  return [...new Set(names)];
}
