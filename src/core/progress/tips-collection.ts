import type { Result, Tip } from "@/core/grading/result";
import { plainText } from "@/core/content/rich-text";

/** One stored attempt whose Result already passed `resultSchema`; given newest first (`started_at desc, id desc`, the database's order). */
export interface TipSourceRow {
  attemptId: string;
  itemId: string;
  startedAt: string;
  result: Result;
}

/** One card of the Tips & Tricks collection. */
export interface CollectedTip {
  tip: Tip;
  /** The newest attempt's item (where the Tip comes from). */
  itemId: string;
  /** The level of that item; `null` when the item is not in the registry. */
  levelNumber: number | null;
}

export interface TipFilter {
  level: number | "all";
  query: string;
}

/**
 * The Tips collection (CAP-8, AD-7): every Tip stored on the given Results,
 * one card per Tip id. Rows come newest first in the database's order (not
 * re-sorted here: `started_at` has microseconds a JS Date drops), so the first
 * card seen per id wins: the newest attempt's content and level. Questions without a Tip (Result v1) add nothing.
 * Output is newest-first-seen. Pure: no I/O, no clock.
 */
export function tipsCollection(rows: readonly TipSourceRow[], levelOf: (itemId: string) => number | null): CollectedTip[] {
  const seen = new Set<string>();
  const out: CollectedTip[] = [];
  for (const row of rows) {
    const levelNumber = levelOf(row.itemId);
    for (const question of row.result.questions) {
      const tip = question.tip;
      if (!tip || seen.has(tip.id)) continue;
      seen.add(tip.id);
      out.push({ tip, itemId: row.itemId, levelNumber });
    }
  }
  return out;
}

/** Search form: Excel-term backticks dropped (`plainText`), marks stripped (NFD), inner whitespace collapsed, trimmed, lower case in `id-ID`. */
function normalize(text: string): string {
  return plainText(text).normalize("NFD").replace(/\p{M}+/gu, "").replace(/\s+/g, " ").trim().toLocaleLowerCase("id-ID");
}

/** Level filter AND search (title, body, any shortcut; see `normalize`). */
export function filterTips(tips: readonly CollectedTip[], filter: TipFilter): CollectedTip[] {
  const query = normalize(filter.query);
  return tips.filter(({ tip, levelNumber }) => {
    if (filter.level !== "all" && levelNumber !== filter.level) return false;
    if (query === "") return true;
    return [tip.title, tip.body, ...tip.shortcuts].some((text) => normalize(text).includes(query));
  });
}

/** The levels that have at least one card, ascending (cards without a level are left out). */
export function tipLevels(tips: readonly CollectedTip[]): number[] {
  const levels = new Set<number>();
  for (const { levelNumber } of tips) if (levelNumber !== null) levels.add(levelNumber);
  return [...levels].sort((a, b) => a - b);
}

/** A stable 32-bit hash of `text` (FNV-1a with a final mix). */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * The Tip of the day (`[0]`) and the ones "Another tip" goes through, at most
 * `limit`: the Tips ordered by a hash of the local date and their id. The same
 * date gives the same order whatever the collection's order, and a Tip
 * collected during the day rarely takes the first place. `[]` without Tips
 * (nothing is made up: the Dashboard then says there are none yet).
 */
export function dailyTips(tips: readonly CollectedTip[], date: string, limit = Infinity): CollectedTip[] {
  return tips
    .map((entry) => ({ entry, rank: hash(`${date}|${entry.tip.id}`) }))
    .sort((a, b) => a.rank - b.rank || (a.entry.tip.id < b.entry.tip.id ? -1 : 1))
    .slice(0, limit)
    .map(({ entry }) => entry);
}
