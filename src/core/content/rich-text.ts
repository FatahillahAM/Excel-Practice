/**
 * Excel terms in Indonesian content text (5.5): a function name, a cell or
 * range, or an error value is written between backticks (`` `SUMIFS` ``,
 * `` `$O$3` ``, `` `#N/A` ``) in hints and Tips, and rendered as
 * `<code lang="en">` (never as raw HTML). Prompts are not marked: they are
 * written into the Instructions sheet, where Excel would show the backticks.
 *
 * Reasons and text stored before the markup existed carry no backticks:
 * `reasonSegments` finds the Excel terms itself, so old Results read the same.
 */

/** A piece of content text: plain Indonesian, or an Excel term (`code`, rendered `<code lang="en">`). */
export interface RichSegment {
  kind: "text" | "code";
  value: string;
}

/** `` `x` `` → code, the rest text, in order; an unmatched backtick stays text. */
export function richSegments(text: string): RichSegment[] {
  const segments: RichSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(/`([^`]+)`/g)) {
    if (match.index > last) segments.push({ kind: "text", value: text.slice(last, match.index) });
    segments.push({ kind: "code", value: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ kind: "text", value: text.slice(last) });
  return segments;
}

/** The text without its markup (`` `SUMIFS` `` → `SUMIFS`): for search and plain-text places. */
export const plainText = (text: string) => richSegments(text).map((segment) => segment.value).join("");

/** Keys that look like a cell (`F4`): never an Excel term on their own. */
const FUNCTION_KEYS = new Set(Array.from({ length: 12 }, (_, i) => `F${i + 1}`));

/** Uppercase words in content that are not Excel function names (company forms, product codes). */
export const UPPERCASE_ALLOWLIST: ReadonlySet<string> = new Set(["PT", "CV", "UHT", "PCB", "LED", "HVS", "QC", "PPIC", "SMT", "OK", "PO", "SKU", "ID", "UD", "NIK", "KPI"]);

const REF = String.raw`\$?[A-Z]{1,3}\$?[1-9]\d{0,6}`;
/**
 * One Excel term in plain text: an error value, a whole-column range (`B:B`),
 * a cell or range (`$E$2:$E$13`, `I2`), or an all-caps word of two or more
 * letters (`SUMIFS`, `T.TEST`) that is not in the allowlist.
 */
const TERM_RE = new RegExp(
  [
    String.raw`#(?:VALUE!|DIV\/0!|N\/A|NAME\?|REF!|NUM!|NULL!|SPILL!|CALC!)`,
    String.raw`(?<![\w$])\$?[A-Z]{1,3}:\$?[A-Z]{1,3}(?![\w])`,
    String.raw`(?<![\w$+])${REF}(?::${REF})?(?![\w])`,
    String.raw`(?<![\w$])[A-Z]{2,}[0-9]*(?:\.[A-Z0-9]+)*(?![\w])`,
  ].join("|"),
  "g",
);

const isTerm = (value: string) => !FUNCTION_KEYS.has(value) && !UPPERCASE_ALLOWLIST.has(value);

/** The Excel terms in plain text (outside any backticks), in order. */
function termsIn(text: string): RegExpMatchArray[] {
  return [...text.matchAll(TERM_RE)].filter((match) => isTerm(match[0]));
}

/**
 * The Excel terms of `text` written outside backticks (the content lint):
 * empty when every function name, cell, range and error value is marked.
 */
export function unwrappedExcelTerms(text: string): string[] {
  return richSegments(text)
    .filter((segment) => segment.kind === "text")
    .flatMap((segment) => termsIn(segment.value).map((match) => match[0]));
}

/**
 * Reason text (and any text stored without markup) as segments: backtick
 * spans as code, and every Excel term found in the rest as code too, so
 * "Rumus di M2 tidak memakai fungsi SUMIFS." renders `M2` and `SUMIFS` as code.
 */
export function reasonSegments(text: string): RichSegment[] {
  const out: RichSegment[] = [];
  for (const segment of richSegments(text)) {
    if (segment.kind === "code") {
      out.push(segment);
      continue;
    }
    let last = 0;
    for (const match of termsIn(segment.value)) {
      const index = match.index ?? 0;
      if (index > last) out.push({ kind: "text", value: segment.value.slice(last, index) });
      out.push({ kind: "code", value: match[0] });
      last = index + match[0].length;
    }
    if (last < segment.value.length) out.push({ kind: "text", value: segment.value.slice(last) });
  }
  return out;
}
