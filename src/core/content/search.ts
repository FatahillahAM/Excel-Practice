import { plainText } from "./rich-text";

/**
 * Search over content text (Materi and Tips & Tricks): marks stripped (NFD),
 * whitespace runs as one space, lower case in `id-ID`. `from[i]` is the place
 * in `text` the folded character `i` came from, so a match can be marked in
 * the text as written.
 */
function fold(text: string): { folded: string; from: number[] } {
  let folded = "";
  const from: number[] = [];
  let index = 0;
  for (const char of text) {
    const space = /\s/.test(char);
    const out = space ? (folded === "" || folded.endsWith(" ") ? "" : " ") : char.normalize("NFD").replace(/\p{M}+/gu, "").toLocaleLowerCase("id-ID");
    folded += out;
    for (let i = 0; i < out.length; i++) from.push(index);
    index += char.length;
  }
  return { folded, from };
}

/** The form text is searched in (`fold`, trimmed), with the Excel-term backticks dropped (`plainText`). */
export function searchForm(text: string): string {
  return fold(plainText(text)).folded.trimEnd();
}

/** Where `query` occurs in `text` (plain, without markup), as `[start, end)` places in order; `[]` for an empty query. */
export function matchRanges(text: string, query: string): [number, number][] {
  const needle = searchForm(query);
  if (needle === "") return [];
  const { folded, from } = fold(text);
  const ranges: [number, number][] = [];
  for (let at = folded.indexOf(needle); at !== -1; at = folded.indexOf(needle, at + needle.length)) {
    ranges.push([from[at], from[at + needle.length] ?? text.length]);
  }
  return ranges;
}
