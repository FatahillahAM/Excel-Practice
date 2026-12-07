import type { PivotArea, PivotSpec } from "../content/checks";
import type { Checker, CheckOutcome } from "./checkers";
import { ANY_SOURCE, sameFileName } from "./file-name";
import type { Reason, ReasonKind } from "./reasons";
import type { PivotCellReading, PivotTableReading, PivotWorkbookReading } from "./workbook-reading";

/**
 * The PivotTable checkers (Level 7, `pivot-grading.md`): they read the
 * workbook's PivotTables, PivotCharts and Slicers (`CheckContext.pivots`),
 * never the answer cells. The answer range of a pivot question is the cell
 * the prompt asks the PivotTable to start at; reasons name it as `{ref}`.
 *
 * The PivotTable is found by its fields, wherever it was made
 * (`findPivot`): the one that best matches the question's Rows, Columns,
 * Filters and Values. Field names and labels compare without case and outer
 * spaces, as Excel compares them. A failure names the layer that failed:
 * a field in the wrong area, the aggregation, a label, a value, the filter,
 * the chart or the Slicer.
 */

const OK: CheckOutcome = { ok: true };
const NO_PIVOTS: PivotWorkbookReading = { tables: [], charts: [], slicers: [] };

/** The area names as Excel shows them in the PivotTable Fields pane. */
export const AREA_NAMES: Readonly<Record<PivotArea, string>> = { rows: "Rows", columns: "Columns", filters: "Filters", values: "Values" };
/** The aggregation names as Value Field Settings shows them. */
export const AGGREGATION_NAMES: Readonly<Record<string, string>> = {
  sum: "Sum",
  count: "Count",
  average: "Average",
  max: "Max",
  min: "Min",
  product: "Product",
  countNums: "Count Numbers",
  stdDev: "StdDev",
  stdDevp: "StdDevp",
  var: "Var",
  varp: "Varp",
};
/** The chart type names as Insert Chart shows them. */
export const CHART_NAMES: Readonly<Record<string, string>> = { clustered_column: "Clustered Column", clustered_bar: "Clustered Bar" };

/** How names and labels compare: no case, no outer spaces. */
export const same = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase();

/** The fields of a PivotTable per area (filters by name). */
function areasOf(pivot: PivotTableReading): Record<PivotArea, string[]> {
  return { rows: pivot.rows, columns: pivot.columns, filters: pivot.filters.map((filter) => filter.field), values: pivot.values.map((value) => value.field) };
}

/**
 * The PivotTable of the workbook that best matches `spec`: per spec field 3
 * points in its own area (a value also with its aggregation), 1 in another
 * area; ties go to the first (`pivotTables` order). `null` without PivotTables.
 */
export function findPivot(tables: readonly PivotTableReading[], spec: PivotSpec): PivotTableReading | null {
  let best: PivotTableReading | null = null;
  let bestScore = -1;
  for (const pivot of tables) {
    const areas = areasOf(pivot);
    const all = Object.values(areas).flat();
    let score = 0;
    for (const area of ["rows", "columns", "filters"] as const) {
      for (const field of spec[area]) score += areas[area].some((name) => same(name, field)) ? 3 : all.some((name) => same(name, field)) ? 1 : 0;
    }
    for (const value of spec.values) {
      score += pivot.values.some((v) => same(v.field, value.field) && v.aggregation === value.aggregation) ? 3 : all.some((name) => same(name, value.field)) ? 1 : 0;
    }
    // A draft with fields or values the question did not ask for loses to an exact one.
    for (const area of ["rows", "columns", "filters"] as const) score -= areas[area].filter((name) => !spec[area].some((field) => same(name, field))).length;
    score -= pivot.values.filter((v) => !spec.values.some((value) => same(v.field, value.field) && v.aggregation === value.aggregation)).length;
    if (score > bestScore) {
      best = pivot;
      bestScore = score;
    }
  }
  return best;
}

const fail = (kind: ReasonKind, ref: string, extra: Omit<Reason, "kind" | "ref"> = {}): CheckOutcome => ({ ok: false, reason: { kind, ref, ...extra } });

/** The anchor cell (reasons name it) and the PivotTable the check is about; a failure when there is none. */
function locate(
  cells: readonly { ref: string }[],
  pivots: PivotWorkbookReading | null | undefined,
  spec: PivotSpec,
): { ref: string; all: PivotWorkbookReading; pivot: PivotTableReading } | { failure: CheckOutcome } {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  const ref = cells[0].ref;
  const all = pivots ?? NO_PIVOTS;
  const pivot = findPivot(all.tables, spec);
  return pivot === null ? { failure: fail("no_pivot", ref) } : { ref, all, pivot };
}

/** The first area (rows, columns, filters, values) that holds `field`. */
function areaOf(pivot: PivotTableReading, field: string): PivotArea | null {
  const areas = areasOf(pivot);
  return (["rows", "columns", "filters", "values"] as const).find((area) => areas[area].some((name) => same(name, field))) ?? null;
}

/**
 * `pivot_present`: per checked area (rows, columns, filters, values, in that
 * order), every field the question asks for is there (`pivot_field_missing`
 * when in no area, `pivot_field_area` when in another; a Values field with
 * another aggregation `pivot_aggregation`), then no field the question does
 * not ask for is in a checked area (`pivot_extra_field`).
 */
export const pivotPresent: Checker<"pivot_present"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  const { pivot } = found;
  const spec = check.pivot;
  const areas = check.areas ?? ["rows", "columns", "filters", "values"];
  const ordered = (["rows", "columns", "filters", "values"] as const).filter((area) => areas.includes(area));
  const current = areasOf(pivot);

  for (const area of ordered) {
    const wanted = area === "values" ? spec.values.map((value) => value.field) : spec[area];
    for (const field of wanted) {
      if (current[area].some((name) => same(name, field))) continue;
      const elsewhere = areaOf(pivot, field);
      if (elsewhere === null) return fail("pivot_field_missing", found.ref, { field, expected: AREA_NAMES[area] });
      return fail("pivot_field_area", found.ref, { field, area: AREA_NAMES[elsewhere], expected: AREA_NAMES[area] });
    }
    if (area === "values") {
      for (const value of spec.values) {
        const fields = pivot.values.filter((v) => same(v.field, value.field));
        if (!fields.some((v) => v.aggregation === value.aggregation)) {
          return fail("pivot_aggregation", found.ref, { field: value.field, area: AGGREGATION_NAMES[fields[0].aggregation] ?? fields[0].aggregation, expected: AGGREGATION_NAMES[value.aggregation] });
        }
      }
    }
  }
  for (const area of ordered) {
    if (area === "values") {
      const extra = pivot.values.find((v) => !spec.values.some((value) => same(value.field, v.field) && value.aggregation === v.aggregation));
      if (extra !== undefined) return fail("pivot_extra_field", found.ref, { field: extra.field, area: AREA_NAMES.values });
      continue;
    }
    const extra = current[area].find((name) => !spec[area].some((field) => same(field, name)));
    if (extra !== undefined) return fail("pivot_extra_field", found.ref, { field: extra, area: AREA_NAMES[area] });
  }
  return OK;
};

const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((name, i) => same(name, b[i]));
const labelKey = (row: string, column: string | null | undefined, data: number) => `${row.trim().toUpperCase()}\u0000${(column ?? "").trim().toUpperCase()}\u0000${data}`;
const labelOf = (row: string, column: string | null | undefined) => (column === null || column === undefined ? row : `${row} / ${column}`);

/**
 * `pivot_values`: the PivotTable's Rows and Columns are the question's and
 * every declared Values field is there (else `pivot_values_layout`); then per
 * expected label (in order) its cell holds the expected number within the
 * tolerance (`pivot_missing_label` when the label is not there, else
 * `pivot_wrong_value`), and no other label shows a value (`pivot_extra_label`).
 */
export const pivotValues: Checker<"pivot_values"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  const { pivot } = found;
  const spec = check.pivot;
  const dataIndex = spec.values.map((value) => pivot.values.findIndex((v) => same(v.field, value.field) && v.aggregation === value.aggregation));
  if (!sameList(pivot.rows, spec.rows) || !sameList(pivot.columns, spec.columns) || dataIndex.some((index) => index === -1)) {
    return fail("pivot_values_layout", found.ref);
  }
  const byLabel = new Map<string, PivotCellReading>();
  for (const cell of pivot.cells) {
    const declared = dataIndex.indexOf(cell.data);
    if (declared !== -1) byLabel.set(labelKey(cell.row, cell.column, declared), cell);
  }
  const expectedKeys = new Set<string>();
  for (const expected of check.expected) {
    const key = labelKey(expected.row, expected.column, expected.data ?? 0);
    expectedKeys.add(key);
    const cell = byLabel.get(key);
    const label = labelOf(expected.row, expected.column);
    // Names only the Rows field, never the missing item: that would give away which labels the answer has.
    if (cell === undefined) return fail("pivot_missing_label", found.ref, { field: check.pivot.rows.join(" / ") });
    const value = cell.value;
    if (typeof value !== "number" || Math.abs(value - expected.value) > check.tolerance * Math.max(1, Math.abs(expected.value))) {
      return fail("pivot_wrong_value", found.ref, { field: label });
    }
  }
  for (const [key, cell] of byLabel) {
    if (!expectedKeys.has(key) && cell.value !== null && cell.value !== "") return fail("pivot_extra_label", found.ref, { field: labelOf(cell.row, cell.column) });
  }
  return OK;
};

/** The Slicers of `field` that filter `pivot`. */
function slicersOf(all: PivotWorkbookReading, pivot: PivotTableReading, field: string) {
  return all.slicers.filter(
    (slicer) => same(slicer.field, field) && slicer.pivots.some((p) => same(p.name, pivot.name) && (p.sheet === null || same(p.sheet, pivot.sheet))),
  );
}

/**
 * `pivot_filter`: via Filters, `field` is in the Filters area
 * (`pivot_filter_missing`), not (All) (`pivot_filter_all`) and exactly `item`
 * is selected (`pivot_filter_wrong`); via a Slicer, a Slicer of `field`
 * filters the PivotTable (`no_slicer`) with exactly `item` selected
 * (`slicer_wrong_item`).
 */
export const pivotFilter: Checker<"pivot_filter"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  const { pivot, all } = found;
  const only = (selected: readonly string[]) => selected.length === 1 && same(selected[0], check.item);
  if (check.via === "filter") {
    const filter = pivot.filters.find((candidate) => same(candidate.field, check.field));
    if (filter === undefined) return fail("pivot_filter_missing", found.ref, { field: check.field });
    if (filter.selected === null) return fail("pivot_filter_all", found.ref, { field: check.field });
    return only(filter.selected) ? OK : fail("pivot_filter_wrong", found.ref, { field: check.field });
  }
  const slicers = slicersOf(all, pivot, check.field);
  if (slicers.length === 0) return fail("no_slicer", found.ref, { field: check.field });
  return slicers.some((slicer) => only(slicer.selected)) ? OK : fail("slicer_wrong_item", found.ref, { field: check.field });
};

/** `pivotchart_present`: a chart made from the PivotTable (`no_pivotchart`) of the asked type (`pivotchart_type`). */
export const pivotchartPresent: Checker<"pivotchart_present"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  const { pivot, all } = found;
  const charts = all.charts.filter((chart) => same(chart.pivot, pivot.name) && (chart.sheet === null || same(chart.sheet, pivot.sheet)));
  if (charts.length === 0) return fail("no_pivotchart", found.ref);
  const [type, grouping] = check.chart === "clustered_column" ? ["column", "clustered"] : ["bar", "clustered"];
  return charts.some((chart) => chart.type === type && (chart.grouping ?? "clustered") === grouping) ? OK : fail("pivotchart_type", found.ref, { expected: CHART_NAMES[check.chart] });
};

/** `slicer_present`: a Slicer of `field` filters the PivotTable (`no_slicer`). */
export const slicerPresent: Checker<"slicer_present"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  return slicersOf(found.all, found.pivot, check.field).length > 0 ? OK : fail("no_slicer", found.ref, { field: check.field });
};

/**
 * `pivot_source_external` (Level 8): the PivotTable takes its data from the
 * workbook `file` (`pivot_source_wrong_file` when another workbook;
 * `pivot_source_internal` when a range of this file or no file at all).
 * Without `file`, any other workbook passes.
 * Only the file name counts: the folder in the connection is the learner's PC's.
 */
export const pivotSourceExternal: Checker<"pivot_source_external"> = (check, _question, cells, context) => {
  const found = locate(cells, context?.pivots, check.pivot);
  if ("failure" in found) return found.failure;
  const expected = check.file ?? ANY_SOURCE;
  if (found.pivot.source?.kind === "query") return fail("pivot_source_query", found.ref, { expected });
  const file = found.pivot.source?.file ?? null;
  if (file === null || file.trim() === "") return fail("pivot_source_internal", found.ref, { expected });
  if (check.file === undefined) return OK;
  return sameFileName(file, check.file) ? OK : fail("pivot_source_wrong_file", found.ref, { expected });
};
