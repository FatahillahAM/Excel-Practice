/**
 * `true` when two paths or URLs name the same file: compared by file name only
 * (after the last `/` or `\`, without a URL's `?…`/`#…`, trimmed, any case),
 * never by folder (Level 8: the folder is the learner's own computer).
 */
export function sameFileName(a: string, b: string): boolean {
  const base = (name: string) => (name.replace(/[?#].*$/, "").split(/[\\/]/).pop() ?? "").trim().toLowerCase();
  return base(a) !== "" && base(a) === base(b);
}

/** What a reason names when a check accepts any source file: "… file sumber …". */
export const ANY_SOURCE = "sumber";
