import type { ChartPlotReading, ChartReading, ChartSeriesReading, ConditionalFormatReading } from "@/core/grading/workbook-reading";
import { MAX_PIVOT_PARTS, parsePivotXml, relatedParts, type PartText, type PivotSheet } from "./pivot.ts";

/**
 * Charts and conditional formatting of a saved workbook (spike 6.1
 * `chart-cf.xlsm`, Level 9), as Excel 2021 saves them:
 *
 * - a chart on a worksheet: the sheet's relationship of type `/drawing` →
 *   `xl/drawings/drawingN.xml`, whose relationships of type `/chart` →
 *   `xl/charts/chartN.xml`. Its `c:plotArea` holds one plot per chart type
 *   (`c:lineChart`, `c:barChart` with `c:barDir` `col`/`bar`, …), each with
 *   its series (`c:ser`): the values formula `c:val/c:numRef/c:f`
 *   (`Data!$I$2:$I$7`) and the categories formula `c:cat/(c:strRef|c:numRef|c:multiLvlStrRef)/c:f`.
 *   A PivotChart (`c:pivotSource`) is marked `pivot`.
 * - conditional formatting: the sheet's `<conditionalFormatting sqref="…">`
 *   blocks and their `<cfRule type operator>` with `<formula>` texts. Excel
 *   2010+ also writes Data Bars again in the sheet's `extLst`
 *   (`x14:conditionalFormatting`, same `sqref`); that copy is not read, the
 *   main rule already is.
 *
 * Everything is parsed defensively: a part that is missing, not well-formed
 * or malformed is left out, never a reason to refuse the workbook (the
 * caller's part reader still throws on a spent inflate budget).
 */

type XmlNode = { [key: string]: unknown };

function child(node: XmlNode | undefined, name: string): XmlNode | undefined {
  const value = node?.[name];
  if (Array.isArray(value)) return value[0] as XmlNode | undefined;
  return typeof value === "object" && value !== null ? (value as XmlNode) : undefined;
}

function children(node: XmlNode | undefined, name: string): XmlNode[] {
  const value = node?.[name];
  if (Array.isArray(value)) return value as XmlNode[];
  return typeof value === "object" && value !== null ? [value as XmlNode] : [];
}

function attr(node: XmlNode | undefined, name: string): string | null {
  const value = node?.[`@_${name}`];
  return typeof value === "string" ? decodeXml(value) : null;
}

function text(node: XmlNode | undefined): string {
  const value = node?.["#text"];
  return typeof value === "string" ? decodeXml(value) : "";
}

function decodeXml(value: string): string {
  return value.replace(/&(lt|gt|amp|quot|apos|#x[0-9A-Fa-f]+|#[0-9]+);/g, (_, entity: string) => {
    switch (entity) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        return String.fromCodePoint(entity[1] === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
    }
  });
}

/** The formula of a data reference (`c:val`, `c:cat`): the first `c:f` of its `numRef`, `strRef` or `multiLvlStrRef`; `null` without one. */
function referenceOf(node: XmlNode | undefined): string | null {
  for (const kind of ["numRef", "strRef", "multiLvlStrRef"]) {
    const f = text(child(child(node, kind), "f")).trim();
    if (f !== "") return f;
  }
  return null;
}

/** A chart part's plots and whether it is a PivotChart; `null` when it is no chart. */
export function readChart(doc: XmlNode | null): { pivot: boolean; plots: ChartPlotReading[] } | null {
  const space = child(doc ?? undefined, "chartSpace");
  const plotArea = child(child(space, "chart"), "plotArea");
  if (space === undefined || plotArea === undefined) return null;
  const plots: ChartPlotReading[] = [];
  for (const name of Object.keys(plotArea).filter((key) => /Chart$/.test(key))) {
    for (const plot of children(plotArea, name)) {
      let type = name.replace(/Chart$/, "");
      if (type === "bar" || type === "bar3D") {
        const direction = attr(child(plot, "barDir"), "val") === "bar" ? "bar" : "column";
        type = type === "bar3D" ? `${direction}3D` : direction;
      }
      const series: ChartSeriesReading[] = children(plot, "ser").map((ser) => ({ values: referenceOf(child(ser, "val")), categories: referenceOf(child(ser, "cat")) }));
      plots.push({ type, grouping: attr(child(plot, "grouping"), "val"), series });
    }
  }
  return { pivot: child(space, "pivotSource") !== undefined, plots };
}

/** The charts drawn on each worksheet (sheet → drawing → chart), at most `MAX_PIVOT_PARTS` in all. */
export async function readCharts(read: PartText, sheets: readonly PivotSheet[]): Promise<ChartReading[]> {
  const charts: ChartReading[] = [];
  for (const sheet of sheets) {
    for (const drawing of await relatedParts(read, sheet.part, "/drawing")) {
      for (const part of await relatedParts(read, drawing, "/chart")) {
        if (charts.length >= MAX_PIVOT_PARTS) return charts;
        const chart = readChart(parsePivotXml(await read(part)));
        if (chart !== null) charts.push({ sheet: sheet.name, ...chart });
      }
    }
  }
  return charts;
}

/** The conditional formatting rules of one sheet's XML, in document order; none when it is unreadable. */
export function readConditionalFormats(sheetXml: string | null): ConditionalFormatReading[] {
  const worksheet = child(parsePivotXml(sheetXml) ?? undefined, "worksheet");
  const rules: ConditionalFormatReading[] = [];
  for (const block of children(worksheet, "conditionalFormatting")) {
    const ranges = (attr(block, "sqref") ?? "")
      .split(/\s+/)
      .map((range) => range.replace(/\$/g, "").toUpperCase())
      .filter((range) => range !== "");
    if (ranges.length === 0) continue;
    for (const rule of children(block, "cfRule")) {
      const type = attr(rule, "type");
      if (type === null) continue;
      rules.push({ ranges, type, operator: attr(rule, "operator"), formulas: children(rule, "formula").map((formula) => text(formula)) });
    }
  }
  return rules;
}
