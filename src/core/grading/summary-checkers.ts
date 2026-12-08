import { parseCell } from "../content/a1";
import type { CellIsOperator, ChartType, ConditionalRule } from "../content/checks";
import type { Checker, CheckOutcome } from "./checkers";
import type { ReasonKind } from "./reasons";
import type { ChartReading, ConditionalFormatReading } from "./workbook-reading";

/**
 * The Summary checkers (Level 9): they read the workbook's charts
 * (`CheckContext.charts`) and the question sheet's conditional formatting
 * (`CheckContext.conditionalFormats`), never the answer cells. The answer
 * range of such a question is one anchor cell (the first cell of the range
 * it is about); reasons name it as `{ref}` and never name the expected range
 * or number (U2).
 *
 * - `chart_present` passes when a chart (not a PivotChart) has a plot of the
 *   asked type with a series whose values refer to the asked range and, when
 *   asked, whose categories refer to the asked range. References compare
 *   without `$`, quotes and case; a single cell equals the range of that cell.
 *   A failure names the layer: no chart, another type, other values, other
 *   categories.
 * - `conditional_format` passes when a rule of the asked kind (`cellIs` with
 *   the operator and the number, or `dataBar`) has `sqref`s that together
 *   cover every cell of the range. A failure names the closest layer: the rule
 *   covers part of the range, the number differs, another kind of rule, or no
 *   rule touches the range at all.
 */

const OK: CheckOutcome = { ok: true };

/** The chart type names as Insert Chart shows them. */
export const CHART_TYPE_NAMES: Readonly<Record<ChartType, string>> = { line: "Line", column: "Column", bar: "Bar" };

/** The Highlight Cells Rules as the ribbon shows them. */
export const OPERATOR_NAMES: Readonly<Record<CellIsOperator, string>> = {
  lessThan: "Highlight Cells Rules → Less Than",
  greaterThan: "Highlight Cells Rules → Greater Than",
  lessThanOrEqual: "kurang dari atau sama dengan",
  greaterThanOrEqual: "lebih dari atau sama dengan",
  equal: "Highlight Cells Rules → Equal To",
  notEqual: "tidak sama dengan",
};

/** How a rule is named in a reason. */
export const ruleName = (rule: ConditionalRule) => (rule.type === "dataBar" ? "Data Bars" : OPERATOR_NAMES[rule.operator]);

const fail = (kind: ReasonKind, ref: string, expected?: string): CheckOutcome => ({ ok: false, reason: expected === undefined ? { kind, ref } : { kind, ref, expected } });

function anchor(cells: readonly { ref: string }[]): string {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  return cells[0].ref;
}

// ---------------------------------------------------------------------------
// References

interface Bounds {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

/** A range or cell without its sheet (`$C$2:$C$17`, `E5`) as bounds; `null` when malformed. */
export function boundsOf(range: string): Bounds | null {
  const [a, b = a] = range.replace(/\$/g, "").trim().toUpperCase().split(":");
  const start = parseCell(a);
  const end = parseCell(b);
  if (start === null || end === null) return null;
  return {
    top: Math.min(start.row, end.row),
    left: Math.min(start.column, end.column),
    bottom: Math.max(start.row, end.row),
    right: Math.max(start.column, end.column),
  };
}

/**
 * A sheet-qualified reference as one comparable text: the sheet unquoted and
 * upper-cased, the range without `$` with both corners (`DATA!I2:I7`);
 * `null` when it is not one sheet's single range (a union, a name, a literal).
 */
export function normalizeSheetRange(reference: string): string | null {
  const text = reference.trim().replace(/^=/, "").replace(/^\((.*)\)$/, "$1");
  const bang = text.lastIndexOf("!");
  if (bang <= 0) return null;
  let sheet = text.slice(0, bang);
  if (/^'.*'$/.test(sheet)) sheet = sheet.slice(1, -1).replace(/''/g, "'");
  // `[1]Data` (another workbook) is never this workbook's sheet.
  if (sheet.includes("[") || sheet.trim() === "") return null;
  const bounds = boundsOf(text.slice(bang + 1));
  if (bounds === null || text.includes(",") || /\s/.test(text.slice(bang + 1).trim())) return null;
  const corner = (row: number, column: number) => `${columnName(column)}${row}`;
  return `${sheet.trim().toUpperCase()}!${corner(bounds.top, bounds.left)}:${corner(bounds.bottom, bounds.right)}`;
}

function columnName(n: number): string {
  let out = "";
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) out = String.fromCharCode(65 + ((x - 1) % 26)) + out;
  return out;
}

const sameReference = (actual: string | null, expected: string) => actual !== null && normalizeSheetRange(actual) !== null && normalizeSheetRange(actual) === normalizeSheetRange(expected);

// ---------------------------------------------------------------------------
// chart_present

export const chartPresent: Checker<"chart_present"> = (check, _question, cells, context) => {
  const ref = anchor(cells);
  const charts: readonly ChartReading[] = (context?.charts ?? []).filter((chart) => !chart.pivot);
  if (charts.length === 0) return fail("no_chart", ref);
  const typeName = CHART_TYPE_NAMES[check.chartType];
  const plots = charts.flatMap((chart) => chart.plots).filter((plot) => plot.type === check.chartType);
  if (plots.length === 0) return fail("chart_type", ref, typeName);
  const series = plots.flatMap((plot) => plot.series).filter((s) => sameReference(s.values, check.values));
  if (series.length === 0) return fail("chart_wrong_values", ref, typeName);
  if (check.categories !== undefined && !series.some((s) => sameReference(s.categories, check.categories!))) return fail("chart_wrong_categories", ref, typeName);
  return OK;
};

// ---------------------------------------------------------------------------
// conditional_format

const overlaps = (a: Bounds, b: Bounds) => a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/** Whether the union of `ranges` covers every cell of `target`. */
export function covers(ranges: readonly string[], target: Bounds): boolean {
  const parts = ranges.map(boundsOf).filter((b): b is Bounds => b !== null && overlaps(b, target));
  for (let row = target.top; row <= target.bottom; row++) {
    for (let column = target.left; column <= target.right; column++) {
      if (!parts.some((b) => b.top <= row && row <= b.bottom && b.left <= column && column <= b.right)) return false;
    }
  }
  return true;
}

/** A rule's number (`700`, `=700`, `"700"`); `null` when it is not a plain number (a cell reference, a formula). */
function ruleNumber(formula: string | undefined): number | null {
  if (formula === undefined) return null;
  const text = formula.trim().replace(/^=/, "").replace(/^"(.*)"$/, "$1").trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)(E[+-]?\d+)?$/i.test(text)) return null;
  return Number(text);
}

const sameKind = (rule: ConditionalFormatReading, wanted: ConditionalRule) => rule.type === wanted.type && (wanted.type !== "cellIs" || rule.operator === wanted.operator);
const sameRule = (rule: ConditionalFormatReading, wanted: ConditionalRule) => sameKind(rule, wanted) && (wanted.type !== "cellIs" || ruleNumber(rule.formulas[0]) === wanted.value);

export const conditionalFormat: Checker<"conditional_format"> = (check, _question, cells, context) => {
  const ref = anchor(cells);
  const target = boundsOf(check.range);
  if (target === null) throw new Error(`conditional_format: malformed range ${check.range}`);
  const touching = (context?.conditionalFormats ?? []).filter((rule) => rule.ranges.some((range) => {
    const b = boundsOf(range);
    return b !== null && overlaps(b, target);
  }));
  const name = ruleName(check.rule);
  if (touching.length === 0) return fail("no_conditional_format", ref);
  const exact = touching.filter((rule) => sameRule(rule, check.rule));
  // Excel may keep the same rule in several blocks (applied twice, or after a copy): their union counts.
  if (exact.length > 0 && covers(exact.flatMap((rule) => rule.ranges), target)) return OK;
  if (exact.length > 0) return fail("cf_partial_range", ref, name);
  if (touching.some((rule) => sameKind(rule, check.rule))) return fail("cf_wrong_value", ref, name);
  return fail("cf_wrong_rule", ref, name);
};
