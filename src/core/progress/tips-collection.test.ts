import { describe, expect, it } from "vitest";
import { buildResult, PRACTICE_85, RESULT_TIPS, V1_NO_TIPS } from "@/core/grading/__fixtures__/results";
import type { Result, Tip } from "@/core/grading/result";
import { dailyTips, filterTips, tipGroups, tipsCollection, tipShortcuts, type CollectedTip, type TipSourceRow } from "./tips-collection";

const tip = (id: string, title = `Judul ${id}`, extra: Partial<Tip> = {}): Tip => ({ id, title, body: `Isi ${id}.`, shortcuts: [], ...extra });

function withTips(tips: (Tip | null)[]): Result {
  const base = buildResult();
  return { ...base, questions: base.questions.map((q, i) => ({ ...q, tip: tips[i] ?? null })) };
}

const row = (attemptId: string, startedAt: string, result: Result, itemId = "L01-P1"): TipSourceRow => ({ attemptId, itemId, startedAt, result });
const level1 = (itemId: string) => (itemId.startsWith("L01") ? 1 : itemId.startsWith("L02") ? 2 : null);
const ids = (tips: CollectedTip[]) => tips.map((t) => t.tip.id);

describe("tipsCollection", () => {
  it("keeps one card per Tip id across overlapping attempts (4 + 4, 2 shared → 6)", () => {
    const older = withTips([tip("a"), tip("b"), tip("c"), tip("d")]);
    const newer = withTips([tip("c"), tip("d"), tip("e"), tip("f")]);
    const out = tipsCollection([row("2", "2026-11-02T00:00:00Z", newer), row("1", "2026-11-01T00:00:00Z", older)], level1);
    expect(ids(out)).toEqual(["c", "d", "e", "f", "a", "b"]);
    expect(out.every((t) => t.levelNumber === 1)).toBe(true);
  });

  it("trusts the given (database) order: the first row's content wins", () => {
    const neu = row("2", "2026-11-02T00:00:00.000002Z", withTips([tip("kunci-sel", "B")]));
    const old = row("1", "2026-11-02T00:00:00.000001Z", withTips([tip("kunci-sel", "A")]));
    expect(tipsCollection([neu, old], level1)[0].tip.title).toBe("B");
  });

  it("takes the level of the first (newest) row's item", () => {
    const neu = row("2", "2026-11-02T00:00:00Z", withTips([tip("x")]), "L02-P1");
    const old = row("1", "2026-11-01T00:00:00Z", withTips([tip("x")]), "L01-P1");
    expect(tipsCollection([neu, old], level1)[0]).toMatchObject({ levelNumber: 2, itemId: "L02-P1" });
  });

  it("is not thrown off by an invalid started_at", () => {
    const out = tipsCollection([row("2", "not a date", withTips([tip("x", "B")])), row("1", "", withTips([tip("x", "A"), tip("y")]))], level1);
    expect(out.map((t) => t.tip.title)).toEqual(["B", "Judul y"]);
  });

  it("skips questions without a Tip (Result v1) and keeps the others", () => {
    expect(tipsCollection([row("1", "2026-11-01T00:00:00Z", V1_NO_TIPS)], level1)).toEqual([]);
    expect(ids(tipsCollection([row("1", "2026-11-01T00:00:00Z", withTips([null, tip("b"), null, tip("d")]))], level1))).toEqual(["b", "d"]);
  });

  it("gives an unknown item no level", () => {
    expect(tipsCollection([row("1", "2026-11-01T00:00:00Z", PRACTICE_85, "L77-P1")], level1)[0].levelNumber).toBeNull();
  });

  it("keeps Tips from beyond the 50 newest attempts", () => {
    const rows = Array.from({ length: 120 }, (_, i) =>
      row(String(i).padStart(3, "0"), new Date(Date.UTC(2026, 0, 1) - i * 60_000).toISOString(), withTips([tip(i === 119 ? "oldest" : "common")])),
    );
    expect(ids(tipsCollection(rows, level1))).toEqual(["common", "oldest"]);
  });

  it("is empty without rows", () => {
    expect(tipsCollection([], level1)).toEqual([]);
  });
});

describe("filterTips / tipGroups / tipShortcuts", () => {
  const tips: CollectedTip[] = [
    { tip: RESULT_TIPS[0], itemId: "L01-P1", levelNumber: 1 },
    { tip: tip("sum", "Jumlahkan dengan SUM"), itemId: "L02-P1", levelNumber: 2 },
    { tip: RESULT_TIPS[1], itemId: "L01-P1", levelNumber: 1 },
    { tip: tip("lain", "Lain"), itemId: "L77-P1", levelNumber: null },
  ];

  it("search ignores the Excel-term backticks (5.5)", () => {
    const marked: CollectedTip[] = [{ tip: tip("x", "`XLOOKUP` sekaligus"), itemId: "L04-P1", levelNumber: 4 }, ...tips];
    expect(ids(filterTips(marked, { level: "all", shortcut: null, query: "xlookup sekaligus" }))).toEqual(["x"]);
  });

  it("filters by level; 'all' keeps every card", () => {
    expect(ids(filterTips(tips, { level: 1, shortcut: null, query: "" }))).toEqual(["l01-isi-rumus-sekaligus", "l01-kunci-sel-f4"]);
    expect(filterTips(tips, { level: "all", shortcut: null, query: "" })).toHaveLength(4);
  });

  it("searches shortcut, title and body, case-insensitive and trimmed", () => {
    expect(ids(filterTips(tips, { level: "all", shortcut: null, query: "ctrl+d" }))).toEqual(["l01-isi-rumus-sekaligus"]);
    expect(ids(filterTips(tips, { level: "all", shortcut: null, query: "sum" }))).toEqual(["sum"]);
    expect(ids(filterTips(tips, { level: "all", shortcut: null, query: "  KUNCI " }))).toEqual(["l01-kunci-sel-f4"]);
    expect(ids(filterTips(tips, { level: "all", shortcut: null, query: "$a$1" }))).toEqual(["l01-kunci-sel-f4"]);
  });

  it("collapses inner whitespace and ignores diacritics", () => {
    const more: CollectedTip[] = [
      { tip: tip("salin", "Salin cepat", { body: "Tekan Ctrl C lalu Ctrl V." }), itemId: "L01-P1", levelNumber: 1 },
      { tip: tip("kafe", "Daftar café"), itemId: "L01-P1", levelNumber: 1 },
    ];
    expect(ids(filterTips(more, { level: "all", shortcut: null, query: "ctrl  c" }))).toEqual(["salin"]);
    expect(ids(filterTips(more, { level: "all", shortcut: null, query: "CAFE" }))).toEqual(["kafe"]);
    expect(ids(filterTips(more, { level: "all", shortcut: null, query: "café" }))).toEqual(["kafe"]);
  });

  it("combines level and search (AND)", () => {
    expect(filterTips(tips, { level: 1, shortcut: null, query: "sum" })).toEqual([]);
    expect(filterTips(tips, { level: 1, shortcut: null, query: "xyz" })).toEqual([]);
    expect(ids(filterTips(tips, { level: 2, shortcut: null, query: "SUM" }))).toEqual(["sum"]);
  });

  it("filters by one exact shortcut, together with level and search", () => {
    const more: CollectedTip[] = [
      { tip: tip("a", "Salin", { shortcuts: ["Ctrl+C", "Ctrl+V"] }), itemId: "L01-P1", levelNumber: 1 },
      { tip: tip("b", "Salin nilai", { shortcuts: ["Ctrl+Shift+C"] }), itemId: "L01-P1", levelNumber: 1 },
      { tip: tip("c", "Tempel", { shortcuts: ["Ctrl+C"] }), itemId: "L02-P1", levelNumber: 2 },
    ];
    expect(ids(filterTips(more, { level: "all", shortcut: "Ctrl+C", query: "" }))).toEqual(["a", "c"]);
    expect(ids(filterTips(more, { level: 1, shortcut: "Ctrl+C", query: "" }))).toEqual(["a"]);
    expect(ids(filterTips(more, { level: "all", shortcut: "Ctrl+C", query: "tempel" }))).toEqual(["c"]);
    expect(filterTips(more, { level: 2, shortcut: "Ctrl+V", query: "" })).toEqual([]);
  });

  it("counts the cards per level, ascending, the Ujian Akhir last; no group for an unknown item", () => {
    const exam: CollectedTip = { tip: tip("ua"), itemId: "UA", levelNumber: null };
    expect(tipGroups([exam, ...tips])).toEqual([
      { group: 1, count: 2 },
      { group: 2, count: 1 },
      { group: "final", count: 1 },
    ]);
    expect(ids(filterTips([exam, ...tips], { level: "final", shortcut: null, query: "" }))).toEqual(["ua"]);
    expect(tipGroups([])).toEqual([]);
  });

  it("lists each shortcut once, the most used first, then by name", () => {
    const keys = (id: string, ...shortcuts: string[]): CollectedTip => ({ tip: tip(id, id, { shortcuts }), itemId: "L01-P1", levelNumber: 1 });
    expect(tipShortcuts([keys("a", "F9"), keys("b", "Ctrl+T", "F4"), keys("c", "F4"), keys("d", "Ctrl+A")])).toEqual(["F4", "Ctrl+A", "Ctrl+T", "F9"]);
    expect(tipShortcuts([keys("a")])).toEqual([]);
  });
});

describe("dailyTips", () => {
  const tips: CollectedTip[] = Array.from({ length: 20 }, (_, i) => ({ tip: tip(`t${i}`), itemId: "L01-P1", levelNumber: 1 }));
  const dates = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}`);

  it("the same date gives the same pick, whatever the collection's order", () => {
    expect(ids(dailyTips([...tips].reverse(), "2026-11-19"))).toEqual(ids(dailyTips(tips, "2026-11-19")));
  });

  it("other dates pick other Tips", () => {
    expect(new Set(dates.map((date) => dailyTips(tips, date)[0].tip.id)).size).toBeGreaterThan(8);
  });

  it("a Tip collected during the day changes the pick only when it takes the first place itself", () => {
    for (const date of dates) {
      const before = dailyTips(tips.slice(1), date)[0].tip.id;
      const after = dailyTips(tips, date)[0].tip.id;
      expect([before, "t0"]).toContain(after);
    }
  });

  it("goes through every Tip once, up to the limit; empty without Tips", () => {
    expect(new Set(ids(dailyTips(tips, "2026-11-19"))).size).toBe(20);
    expect(dailyTips(tips, "2026-11-19", 5)).toEqual(dailyTips(tips, "2026-11-19").slice(0, 5));
    expect(dailyTips([], "2026-11-19")).toEqual([]);
  });
});
