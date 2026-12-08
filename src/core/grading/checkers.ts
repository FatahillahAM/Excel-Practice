import { parseCell } from "../content/a1";
import type { Check, CheckName } from "../content/checks";
import type { ExamCellValue, ExamQuestion } from "../content/level-module";
import { ANY_SOURCE, sameFileName } from "./file-name";
import { shiftFormula, tokenize, type FormulaToken } from "./formula";
import type { Reason } from "./reasons";
import { pivotchartPresent, pivotFilter, pivotPresent, pivotSourceExternal, pivotValues, slicerPresent } from "./pivot-checkers";
import { chartPresent, conditionalFormat } from "./summary-checkers";
import type { CellReading, ChartReading, ConditionalFormatReading, ExternalLinkReading, PivotWorkbookReading, TableReading } from "./workbook-reading";

/**
 * Checker primitives (AD-3): level modules declare checks by name
 * (`src/core/content/checks.ts`); the implementations live only here. A
 * checker looks at every answer cell of one question, in range order, and
 * fails on the first cell that does not pass, with that cell's reason.
 *
 * Every checker stands on its own: an empty cell is `empty` and a typed value
 * `typed_value` (`array_formula` when the value is an array formula's, not
 * typed), whatever order the checks are declared in. A check over no cells
 * never passes: it throws (fail closed; `grade()` always passes a range). Formulas are read
 * with the one tokenizer (`./formula.ts`) the workbook reader also uses.
 *
 * A question that declares `spills` expects one spilled formula in its
 * top-left cell: the formula checks then look at that cell only, and
 * `value_equals_key` takes the other cells' spilled values. `is_table` reads
 * the Excel Tables of the question's sheet (`CheckContext`), not its cells.
 */

/** One answer cell: its A1 reference and what the workbook holds there (`undefined`: nothing). */
export interface AnswerCell {
  ref: string;
  reading: CellReading | undefined;
}

export type CheckOutcome = { ok: true } | { ok: false; reason: Reason };

/** What a checker may read beyond the answer cells. */
export interface CheckContext {
  /** The Excel Tables of the question's sheet (`is_table`). */
  tables: readonly TableReading[];
  /** The names of every Excel Table in the workbook: a bare `Table1` in a formula refers to its cells (`not_hard_coded`). */
  tableNames?: readonly string[];
  /** The workbook's Power Query M document (`uses_query_steps`); `null` or absent: no readable query. */
  powerQuery?: string | null;
  /** The workbook's PivotTables, PivotCharts and Slicers (the pivot checks); absent: none. */
  pivots?: PivotWorkbookReading | null;
  /** The workbook's external links, in `[n]` order (`external_link`); absent: none. */
  externalLinks?: readonly ExternalLinkReading[];
  /** The workbook's charts (`chart_present`); absent: none. */
  charts?: readonly ChartReading[];
  /** The conditional formatting rules of the question's sheet (`conditional_format`); absent: none. */
  conditionalFormats?: readonly ConditionalFormatReading[];
}

export type Checker<N extends CheckName = CheckName> = (
  check: Extract<Check, { name: N }>,
  question: ExamQuestion,
  cells: readonly AnswerCell[],
  /** Absent: the sheet has no Tables. */
  context?: CheckContext,
) => CheckOutcome;

const OK: CheckOutcome = { ok: true };
const NO_TABLES: CheckContext = { tables: [] };

/** Whether the question expects one spilled formula in its top-left cell (`spills` declared). */
export function declaresSpill(question: ExamQuestion): boolean {
  return question.checks.some((check) => check.name === "spills");
}

/** A cell with neither a formula nor a value. */
export function isEmptyCell(reading: CellReading | undefined): boolean {
  return reading === undefined || (reading.formula === null && reading.type === "empty");
}

/**
 * Runs `test` on each answer cell in range order, after the rule every checker
 * applies first (an empty cell is `empty`, a value without a formula
 * `typed_value`, or `array_formula` inside an array formula's range); the
 * first cell that fails decides. No cells at all throws: a check never passes
 * vacuously.
 */
function everyFormula(
  question: ExamQuestion,
  cells: readonly AnswerCell[],
  test: (formula: string, reading: CellReading, ref: string) => Reason | null,
): CheckOutcome {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  // A spilled answer has its one formula in the top-left cell; the other cells hold its values.
  for (const { ref, reading } of declaresSpill(question) ? cells.slice(0, 1) : cells) {
    if (reading === undefined || isEmptyCell(reading)) return { ok: false, reason: { kind: "empty", ref } };
    if (reading.formula === null) return { ok: false, reason: { kind: reading.array === true ? "array_formula" : "typed_value", ref } };
    // A function Excel does not know (`_xludf.`, shown as #NAME?) decides before any other check on the cell.
    if (callsUnknownFunction(reading.formula)) return { ok: false, reason: { kind: "unknown_function", ref } };
    const reason = test(reading.formula, reading, ref);
    if (reason !== null) return { ok: false, reason };
  }
  return OK;
}

/** `formula_present`: every answer cell holds a formula; an empty cell is `empty`, a typed value `typed_value`. */
export const formulaPresent: Checker<"formula_present"> = (_check, question, cells) => everyFormula(question, cells, () => null);

/** An external workbook index (`[1]`): a bracket, but not a reference to any cell. */
const WORKBOOK_INDEX_RE = /^\[\d+\]$/;

/** A token that refers to cells: a cell, range, whole column or row, a structured reference, or a Table's own name. */
function isReference(token: FormulaToken, next: FormulaToken | undefined, tableNames: ReadonlySet<string>): boolean {
  if (token.kind === "bracket") return !WORKBOOK_INDEX_RE.test(token.text);
  if (token.kind === "name") return next?.text !== "(" && tableNames.has(token.text.toUpperCase());
  return token.kind === "cells" || token.kind === "columns" || token.kind === "rows";
}

/**
 * `not_hard_coded`: every formula refers to at least one cell, range, whole
 * column or row, or structured reference (`Table1[Unit]`, or a workbook
 * Table's bare name `Table1`); `=1159*1123.51` is `hard_coded`. Another
 * defined name and an external workbook index (`=[1]!Rate*2`) do not count.
 * A formula whose references were all deleted (`=#REF!*#REF!`) is
 * `error_value`: it once referred to cells, so `hard_coded` would be wrong.
 * A reference multiplied by a literal zero only pads a typed answer
 * (`=[1]Sumber!A1*0+1234`): `hard_coded` too.
 */
export const notHardCoded: Checker<"not_hard_coded"> = (_check, question, cells, context) => {
  const tableNames = new Set((context?.tableNames ?? []).map((name) => name.toUpperCase()));
  return everyFormula(question, cells, (formula, _reading, ref) => {
    const tokens = solidTokens(formula);
    if (tokens.some((token, i) => token.text === "*" && [tokens[i - 1], tokens[i + 1]].some((side) => side?.kind === "number" && Number(side.text) === 0))) return { kind: "hard_coded", ref };
    if (tokens.some((token, i) => isReference(token, tokens[i + 1], tableNames))) return null;
    return tokens.some((token) => token.kind === "error" && token.text.toUpperCase() === "#REF!")
      ? { kind: "error_value", ref }
      : { kind: "hard_coded", ref };
  });
};

const FUNCTION_PREFIX_RE = /^(?:_xl(?:fn|ws|pm|udf)\.)+/i;
/** The prefix Excel saves before a function name it does not know (`=_xludf.IFZ(…)`, shown as #NAME?). */
const UNKNOWN_FUNCTION_RE = /^(?:_xl(?:fn|ws|pm)\.)*_xludf\./i;

/** Tokens of a formula without whitespace, so neighbours can be compared. */
function solidTokens(formula: string): FormulaToken[] {
  return tokenize(formula).filter((token) => token.kind !== "space");
}

/**
 * The functions a formula calls: each name followed by `(`, in upper case,
 * with `_xlfn.`-style prefixes dropped.
 */
export function calledFunctions(formula: string): Set<string> {
  const tokens = solidTokens(formula);
  const called = new Set<string>();
  tokens.forEach((token, i) => {
    if (token.kind === "name" && tokens[i + 1]?.text === "(") {
      called.add(functionName(token.text));
    }
  });
  return called;
}

/**
 * Whether a formula calls a function Excel did not recognize: a name with the
 * `_xludf.` prefix followed by `(` (a typo, or a function newer than the
 * Excel that saved the file). Excel shows such a cell as `#NAME?`.
 */
export function callsUnknownFunction(formula: string): boolean {
  const tokens = solidTokens(formula);
  return tokens.some((token, i) => token.kind === "name" && tokens[i + 1]?.text === "(" && UNKNOWN_FUNCTION_RE.test(token.text));
}

/** A function name as compared: `_xlfn.`-style prefixes (and `_xludf.`) dropped, upper case. */
export function functionName(name: string): string {
  return name.replace(FUNCTION_PREFIX_RE, "").toUpperCase();
}

/**
 * `uses_functions`: every formula calls each declared function; the first
 * missing one (declared order) is named. Declared names are compared like
 * called ones (`_xlfn.SUM` is `SUM`), although the content schema already
 * refuses a prefixed or lowercase name.
 */
export const usesFunctions: Checker<"uses_functions"> = (check, question, cells) =>
  everyFormula(question, cells, (formula, _reading, ref) => {
    const called = calledFunctions(formula);
    const missing = check.functions.map(functionName).find((name) => !called.has(name));
    return missing === undefined ? null : { kind: "missing_function", ref, function: missing };
  });

/**
 * `uses_any_function`: every formula calls at least one declared function
 * (`IF` or `IFS`); otherwise `missing_any_function`, naming them all ("IF atau IFS").
 */
export const usesAnyFunction: Checker<"uses_any_function"> = (check, question, cells) =>
  everyFormula(question, cells, (formula, _reading, ref) => {
    const called = calledFunctions(formula);
    const names = check.functions.map(functionName);
    return names.some((name) => called.has(name)) ? null : { kind: "missing_any_function", ref, function: names.join(" atau ") };
  });

/**
 * What `ref` (written for the range's top-left cell) becomes in `cell`,
 * shifted as Excel's fill does (`$` parts stay put), in upper case; `null`
 * when the shift pushes it off the sheet (`#REF!`, which never matches).
 */
export function shiftedReference(ref: string, range: string, cell: string): string | null {
  const topLeft = parseCell(range.split(":")[0]);
  const at = parseCell(cell);
  if (topLeft === null || at === null) throw new Error(`Malformed answer range ${range} or cell ${cell}`);
  const shifted = shiftFormula(ref, at.row - topLeft.row, at.column - topLeft.column);
  return shifted.includes("#REF!") ? null : shifted.toUpperCase();
}

/** A sheet name token's name: as is, or unquoted (`'My ''Data'''` gives `My 'Data'`). */
function sheetNameOf(token: FormulaToken | undefined): string | null {
  if (token === undefined) return null;
  if (token.kind === "name") return token.text;
  if (token.kind === "quoted" && token.text.length >= 2 && token.text.endsWith("'")) {
    return token.text.slice(1, -1).replace(/''/g, "'");
  }
  return null;
}

/**
 * Whether `formula` holds the reference token `expected` exactly (same `$`
 * parts, same range), with no sheet prefix or with `sheet`'s own
 * (case-insensitive, quoted or not). Another sheet, an external workbook
 * (`[1]Data!`), a 3D reference (`Data:Data2!`), a deleted sheet
 * (`#REF!$L$2`) or a spill reference (`$L$2#`) does not count. With
 * `anyDollar`, `$` parts are ignored on both sides.
 */
export function hasReference(formula: string, expected: string, sheet: string, anyDollar = false): boolean {
  const tokens = solidTokens(formula);
  const form = (text: string) => (anyDollar ? text.replace(/\$/g, "") : text).toUpperCase();
  return tokens.some((token, i) => {
    if (token.kind !== "cells" || form(token.text) !== form(expected)) return false;
    if (tokens[i + 1]?.text === "#") return false;
    if (tokens[i - 1]?.kind === "error") return false;
    if (tokens[i - 1]?.text !== "!") return true;
    const name = sheetNameOf(tokens[i - 2]);
    if (name === null || name.toUpperCase() !== sheet.toUpperCase()) return false;
    const before = tokens[i - 3];
    return before === undefined || (before.kind !== "bracket" && before.text !== ":");
  });
}

/**
 * `uses_reference`: every formula refers to `ref`, shifted from the range's
 * top-left cell to that cell as Excel's fill does; otherwise `wrong_reference`
 * (the reason never names the reference: that is the hint's job). The anchor
 * of an array formula over several cells is `array_formula`: one formula over
 * whole ranges is not a formula that was copied.
 */
export const usesReference: Checker<"uses_reference"> = (check, question, cells) =>
  everyFormula(question, cells, (formula, reading, ref) => {
    if (reading.array === true) return { kind: "array_formula", ref };
    const expected = shiftedReference(check.ref, question.range, ref);
    return expected !== null && hasReference(formula, expected, question.sheet, check.anyDollar === true) ? null : { kind: "wrong_reference", ref };
  });

/** Text as compared with a text key: trimmed, lower case. */
const foldText = (text: string) => text.trim().toLowerCase();

/**
 * Whether a cell's cached value equals the key: a number within
 * `tolerance × max(1, |key|)`, text ignoring case and surrounding whitespace. A formula Excel has not
 * calculated (`null`), an error, or a type other than the key's is not equal.
 */
export function valueMatches(reading: CellReading, key: ExamCellValue, tolerance: number): boolean {
  if (typeof key === "number") {
    if (reading.type !== "number" || typeof reading.value !== "number" || !Number.isFinite(reading.value)) return false;
    return Math.abs(reading.value - key) <= tolerance * Math.max(1, Math.abs(key));
  }
  // Text compares as Excel's own `=` does: case-insensitive, surrounding whitespace ignored (user, 2026-11-30).
  return reading.type === "string" && typeof reading.value === "string" && foldText(reading.value) === foldText(key);
}

/**
 * `value_equals_key`: every answer cell's formula value equals its key. Per
 * cell, in order: `empty`, `typed_value`, `error_value` (an error such as
 * `#DIV/0!`), an empty text result (`t="str"` without a value: right where
 * the key is "", else `wrong_value`), `not_calculated` (a formula without a
 * cached value), then
 * `wrong_value` for any other mismatch.
 */
export const valueEqualsKey: Checker<"value_equals_key"> = (check, question, cells) => {
  const valueReason = (reading: CellReading, ref: string): Reason | null => {
    if (reading.type === "error") return { kind: "error_value", ref };
    const key = Object.hasOwn(question.key, ref) ? question.key[ref] : undefined;
    // An empty text result (`t="str"`, `<v></v>` or no `<v>`): Excel's own "", right only where the key is "".
    if (reading.value === null && reading.type === "string") return key === "" ? null : { kind: "wrong_value", ref };
    if (reading.value === null) return { kind: "not_calculated", ref };
    return key !== undefined && valueMatches(reading, key, check.tolerance) ? null : { kind: "wrong_value", ref };
  };
  const outcome = everyFormula(question, cells, (_formula, reading, ref) => valueReason(reading, ref));
  if (!outcome.ok || !declaresSpill(question)) return outcome;
  // A spilled answer: the other cells hold the anchor's values (array members), or formulas of their own.
  for (const { ref, reading } of cells.slice(1)) {
    if (reading === undefined || isEmptyCell(reading)) return { ok: false, reason: { kind: "empty", ref } };
    if (reading.formula === null && reading.array !== true) return { ok: false, reason: { kind: "typed_value", ref } };
    const reason = valueReason(reading, ref);
    if (reason !== null) return { ok: false, reason };
  }
  return OK;
};

/**
 * `spills`: the top-left answer cell holds a formula whose spilled range is
 * exactly the answer range (for a one-cell range: an ordinary formula, not
 * the anchor of a larger array). `empty`, `typed_value`, else `wrong_spill`
 * (also when the cell is only a value of another cell's spill); the reason
 * never names the expected size. A Ctrl+Shift+Enter array over exactly the range also passes: harmless, its values must still match the key.
 */
export const spills: Checker<"spills"> = (_check, question, cells) => {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  const { ref, reading } = cells[0];
  if (reading === undefined || isEmptyCell(reading)) return { ok: false, reason: { kind: "empty", ref } };
  if (reading.formula === null) return { ok: false, reason: { kind: reading.array === true ? "wrong_spill" : "typed_value", ref } };
  if (callsUnknownFunction(reading.formula)) return { ok: false, reason: { kind: "unknown_function", ref } };
  const expected = question.range.includes(":") ? question.range.toUpperCase() : undefined;
  return reading.arrayRef === expected ? OK : { ok: false, reason: { kind: "wrong_spill", ref } };
};

interface Bounds {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

function boundsOf(range: string): Bounds | null {
  const [first, last = first] = range.split(":");
  const a = parseCell(first);
  const b = parseCell(last);
  if (a === null || b === null) return null;
  return {
    top: Math.min(a.row, b.row),
    bottom: Math.max(a.row, b.row),
    left: Math.min(a.column, b.column),
    right: Math.max(a.column, b.column),
  };
}

const overlaps = (a: Bounds, b: Bounds) => a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/**
 * `is_table`: an Excel Table on the question's sheet lies over exactly
 * `ref`, with its header row on and `headers` as its column names. No Table
 * overlapping `ref` is `not_a_table`; one that overlaps with another range
 * `wrong_table_range` (a Total Row is not part of the range); a header row
 * off or other column names (compared trimmed, case-insensitive, as Excel
 * names columns) `wrong_table_header`. Each reason names `ref` (the prompt names it too).
 */
export const isTable: Checker<"is_table"> = (check, _question, _cells, context) => {
  const want = boundsOf(check.ref);
  if (want === null) throw new Error(`Malformed Table range ${check.ref}`);
  const overlapping = (context?.tables ?? []).filter((table) => {
    const bounds = boundsOf(table.ref);
    return bounds !== null && overlaps(bounds, want);
  });
  if (overlapping.length === 0) return { ok: false, reason: { kind: "not_a_table", ref: check.ref } };
  const table = overlapping.find((candidate) => candidate.ref.toUpperCase() === check.ref) ?? overlapping[0];
  if (table.ref.toUpperCase() !== check.ref) return { ok: false, reason: { kind: "wrong_table_range", ref: check.ref } };
  const headersMatch =
    table.headerRow &&
    table.columns.length === check.headers.length &&
    table.columns.every((name, i) => name.trim().toUpperCase() === check.headers[i].trim().toUpperCase());
  return headersMatch ? OK : { ok: false, reason: { kind: "wrong_table_header", ref: check.ref } };
};

/**
 * `values_equal_key`: every answer cell holds its key's value, typed or as a
 * formula's result (Remove Duplicates and a Power Query load leave values).
 * Per cell, in order: a key of `""` wants an empty cell (`leftover_value`
 * otherwise); then `empty`, `error_value`, `not_calculated` (a formula
 * without a cached value), `wrong_value`.
 */
export const valuesEqualKey: Checker<"values_equal_key"> = (check, question, cells) => {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  for (const { ref, reading } of cells) {
    const key = Object.hasOwn(question.key, ref) ? question.key[ref] : undefined;
    const blank = reading === undefined || isEmptyCell(reading) || (reading.type === "string" && typeof reading.value === "string" && reading.value.trim() === "");
    if (key === "") {
      if (!blank) return { ok: false, reason: { kind: "leftover_value", ref } };
      continue;
    }
    if (reading === undefined || isEmptyCell(reading)) return { ok: false, reason: { kind: "empty", ref } };
    if (reading.formula !== null && callsUnknownFunction(reading.formula)) return { ok: false, reason: { kind: "unknown_function", ref } };
    if (reading.type === "error") return { ok: false, reason: { kind: "error_value", ref } };
    if (reading.value === null) return { ok: false, reason: { kind: reading.type === "string" ? "wrong_value" : "not_calculated", ref } };
    if (key === undefined || !valueMatches(reading, key, check.tolerance)) return { ok: false, reason: { kind: "wrong_value", ref } };
  }
  return OK;
};

/** Strings (`"…"`, `""` escapes a quote) and comments (`//…`, `/*…*\/`) of an M document, blanked out. */
function stripMLiterals(m: string): string {
  return m.replace(/"(?:[^"]|"")*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, " ");
}

/** Whether the M document calls (or names, as `Text.Trim` passed to `Table.TransformColumns`) the library function `step`, outside strings and comments. */
export function queryUsesStep(m: string, step: string): boolean {
  const escaped = step.replace(/\./g, "\\.");
  return new RegExp(`(?<![A-Za-z0-9_.#])${escaped}(?![A-Za-z0-9_])`).test(stripMLiterals(m));
}

/**
 * `uses_query_steps`: the workbook has a Power Query (`CheckContext.powerQuery`)
 * whose M names each declared step; no readable query is `no_query`, the first
 * missing step (declared order) `missing_query_step`. The reasons name the
 * answer range's top-left cell; the answer cells themselves are not read.
 */
export const usesQuerySteps: Checker<"uses_query_steps"> = (check, question, cells, context) => {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  const ref = cells[0].ref;
  const m = context?.powerQuery;
  if (m === undefined || m === null || m.trim() === "") return { ok: false, reason: { kind: "no_query", ref } };
  const missing = check.steps.find((step) => !queryUsesStep(m, step));
  return missing === undefined ? OK : { ok: false, reason: { kind: "missing_query_step", ref, function: missing } };
};

export { sameFileName };

/** A bracketed workbook in a quoted sheet name: `'[1]Sumber Data'`, `'C:\\x\\[sumber.xlsx]Sumber'`. */
const QUOTED_WORKBOOK_RE = /^'[^']*?\[([^\]]+)\]/;

/**
 * The workbooks a formula's references name, as written: `1` for `[1]Sumber!E2`
 * or `'[1]My Sheet'!E2` (the saved form), or a file name for
 * `[sumber.xlsx]Sumber!E2`. A Table's structured reference (`Table1[Jumlah]`)
 * and `[0]` (this workbook) are not one.
 */
export function externalWorkbooks(formula: string): string[] {
  const tokens = solidTokens(formula);
  const out: string[] = [];
  tokens.forEach((token, i) => {
    let id: string | null = null;
    if (token.kind === "bracket") {
      const next = tokens[i + 1];
      const before = tokens[i - 1];
      // `[1]Sumber!…` or `[1]!Name`; not `Table1[Jumlah]` (a name right before it).
      const opensSheet = next?.text === "!" || ((next?.kind === "name" || next?.kind === "quoted") && tokens[i + 2]?.text === "!");
      if (opensSheet && before?.kind !== "name") id = token.text.slice(1, -1);
    } else if (token.kind === "quoted" && tokens[i + 1]?.text === "!") {
      id = QUOTED_WORKBOOK_RE.exec(token.text)?.[1] ?? null;
    }
    if (id !== null && id.trim() !== "" && id.trim() !== "0") out.push(id.trim());
  });
  return out;
}

/**
 * `external_link`: every formula refers to another workbook (`no_external_link`
 * otherwise: only this file's cells, e.g. a copy of the data kept in it) and
 * one of them is `file` (`wrong_external_file`; without `file`, any resolved
 * other workbook passes). `[n]` resolves through the
 * workbook's external links; only file names are compared, never folders.
 */
export const externalLink: Checker<"external_link"> = (check, question, cells, context) => {
  const links = context?.externalLinks ?? [];
  return everyFormula(question, cells, (formula, _reading, ref) => {
    const books = externalWorkbooks(formula);
    if (books.length === 0) return { kind: "no_external_link", ref, expected: check.file ?? ANY_SOURCE };
    const files = books.map((id) => (/^\d+$/.test(id) ? (links.find((link) => link.index === Number(id))?.file ?? null) : id));
    const wanted = check.file;
    const matches = (file: string | null) => file !== null && (wanted === undefined ? file.trim() !== "" : sameFileName(file, wanted));
    return files.some(matches) ? null : { kind: wanted === undefined ? "no_external_link" : "wrong_external_file", ref, expected: wanted ?? ANY_SOURCE };
  });
};

/** The paths in an M document's `File.Contents("…")` and `Web.Contents("…")` (OneDrive/SharePoint) calls (`""` unescaped). */
export function queryFiles(m: string): string[] {
  // Comments blanked out, strings kept (the path is one).
  const code = m.replace(/"(?:[^"]|"")*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (part) => (part.startsWith('"') ? part : " "));
  return Array.from(code.matchAll(/(?<![A-Za-z0-9_.#])(?:File|Web)\.Contents\s*\(\s*"((?:[^"]|"")*)"/g), (match) => match[1].replace(/""/g, '"'));
}

/**
 * `query_source_file`: the workbook has a Power Query (`no_query`) that reads
 * `file` with `File.Contents` (`query_wrong_source`; compared by file name,
 * never folder; without `file`, any `File.Contents`/`Web.Contents` source). The reasons name the answer range's top-left cell.
 */
export const querySourceFile: Checker<"query_source_file"> = (check, _question, cells, context) => {
  if (cells.length === 0) throw new Error("A check needs at least one answer cell");
  const ref = cells[0].ref;
  const m = context?.powerQuery;
  if (m === undefined || m === null || m.trim() === "") return { ok: false, reason: { kind: "no_query", ref } };
  const wanted = check.file;
  const found = queryFiles(m).some((file) => (wanted === undefined ? file.trim() !== "" : sameFileName(file, wanted)));
  return found ? OK : { ok: false, reason: { kind: "query_wrong_source", ref, expected: wanted ?? ANY_SOURCE } };
};

/** Every declared check's checker, by name (total: a check name without one does not type-check). */
export const CHECKER_REGISTRY: { readonly [N in CheckName]: Checker<N> } = {
  formula_present: formulaPresent,
  not_hard_coded: notHardCoded,
  value_equals_key: valueEqualsKey,
  uses_functions: usesFunctions,
  uses_any_function: usesAnyFunction,
  uses_reference: usesReference,
  is_table: isTable,
  spills,
  values_equal_key: valuesEqualKey,
  uses_query_steps: usesQuerySteps,
  pivot_present: pivotPresent,
  pivot_values: pivotValues,
  pivot_filter: pivotFilter,
  pivotchart_present: pivotchartPresent,
  slicer_present: slicerPresent,
  external_link: externalLink,
  pivot_source_external: pivotSourceExternal,
  query_source_file: querySourceFile,
  chart_present: chartPresent,
  conditional_format: conditionalFormat,
};

/** Runs one declared check on a question's answer cells (and, for `is_table`, the sheet's Tables). */
export function runCheck(check: Check, question: ExamQuestion, cells: readonly AnswerCell[], context: CheckContext = NO_TABLES): CheckOutcome {
  const checker = CHECKER_REGISTRY[check.name] as Checker;
  return checker(check as never, question, cells, context);
}
