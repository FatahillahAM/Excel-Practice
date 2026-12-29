import { describe, expect, it } from "vitest";
import { matchRanges, searchForm } from "./search";

const marked = (text: string, query: string) => matchRanges(text, query).map(([start, end]) => text.slice(start, end));

describe("searchForm", () => {
  it("drops backticks and marks, collapses whitespace, trims and lowers", () => {
    expect(searchForm("  `SUMIFS`  Café \n x ")).toBe("sumifs cafe x");
    expect(searchForm("   ")).toBe("");
  });
});

describe("matchRanges", () => {
  it("gives every match as written in the text", () => {
    expect(matchRanges("SORT dan SORTBY", "sort")).toEqual([
      [0, 4],
      [9, 13],
    ]);
    expect(marked("Isi cepat: fill handle", "CEPAT")).toEqual(["cepat"]);
  });

  it("maps back over diacritics and collapsed whitespace", () => {
    expect(marked("Daftar  café baru", "daftar cafe")).toEqual(["Daftar  café"]);
    expect(marked("Cafe\u0301 dan teh", "cafe")).toEqual(["Cafe\u0301"]);
    expect(marked("😀 teh", "teh")).toEqual(["teh"]);
  });

  it("no match and an empty query give nothing", () => {
    expect(matchRanges("SUM", "xyz")).toEqual([]);
    expect(matchRanges("SUM", "  ")).toEqual([]);
  });
});
