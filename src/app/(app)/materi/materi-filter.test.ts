import { describe, expect, it } from "vitest";
import { filterMateri, type MateriLevel } from "./materi-filter";

const level = (number: number, name: string, functions: string[], titles: string[]): MateriLevel => ({
  id: `l${number}`,
  number,
  name,
  functions,
  topics: titles.map((title, i) => ({ id: `t${i}`, number: i + 1, title, href: `/materi/l${number}/t${i}` })),
});
const LEVELS = [
  level(1, "Fondasi", ["SUM"], ["Rumus dan alamat sel", "`SUM` dan [[Ctrl+D]]"]),
  level(2, "Rapikan data", ["TRIM", "EDATE"], ["Rapikan spasi", "Hitung tanggal"]),
];
const found = (query: string, chip: number | "all" = "all") =>
  filterMateri(LEVELS, { level: chip, query }).map((entry) => [entry.level.number, entry.topics.map((topic) => topic.number), entry.byFunction]);

describe("filterMateri", () => {
  it("everything without a search; the chip keeps one level", () => {
    expect(found(" ")).toEqual([[1, [1, 2], false], [2, [1, 2], false]]);
    expect(found("", 2)).toEqual([[2, [1, 2], false]]);
  });

  it("titles, without their markup; a topic keeps its number", () => {
    expect(found("sum dan ctrl+d")).toEqual([[1, [2], false]]);
    expect(found("TANGGAL")).toEqual([[2, [2], false]]);
  });

  it("a level name shows all its topics; a function only when no title matches", () => {
    expect(found("rapikan data")).toEqual([[2, [1, 2], false]]);
    expect(found("edate")).toEqual([[2, [1, 2], true]]);
    expect(found("sum")).toEqual([[1, [2], false]]);
  });

  it("chip and search combine", () => {
    expect(found("sum", 2)).toEqual([]);
    expect(found("xyz")).toEqual([]);
  });
});
