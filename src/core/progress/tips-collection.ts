import type { Result, Tip } from "@/core/grading/result";
import { FINAL_EXAM_ITEM_ID } from "@/core/content/final-exam-module";
import { searchForm } from "@/core/content/search";
import { dailyOrder } from "./daily";
import { FINAL_EXAM_NAME } from "./level-progress";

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

/** Where a Tip is filed: a level's number, or the Ujian Akhir. */
export type TipGroup = number | "final";

export interface TipFilter {
  level: TipGroup | "all";
  /** One shortcut as written on the Tip (`Ctrl+T`); `null` for any. */
  shortcut: string | null;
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

/** The Tip's level, `"final"` when it comes from the Ujian Akhir, `null` when its item is not in the registry. */
export function tipGroup({ itemId, levelNumber }: Pick<CollectedTip, "itemId" | "levelNumber">): TipGroup | null {
  return itemId === FINAL_EXAM_ITEM_ID ? "final" : levelNumber;
}

/** "Level 3", or "Ujian Akhir". */
export const tipGroupLabel = (group: TipGroup): string => (group === "final" ? FINAL_EXAM_NAME : `Level ${group}`);

/** Level filter AND shortcut (exact) AND search (title, body, any shortcut; see `searchForm`). */
export function filterTips(tips: readonly CollectedTip[], filter: TipFilter): CollectedTip[] {
  const query = searchForm(filter.query);
  return tips.filter((entry) => {
    const { tip } = entry;
    if (filter.level !== "all" && tipGroup(entry) !== filter.level) return false;
    if (filter.shortcut !== null && !tip.shortcuts.includes(filter.shortcut)) return false;
    if (query === "") return true;
    return [tip.title, tip.body, ...tip.shortcuts].some((text) => searchForm(text).includes(query));
  });
}

/** The groups that have at least one Tip, with how many: levels ascending, then the Ujian Akhir (Tips without a group are left out). */
export function tipGroups(tips: readonly CollectedTip[]): { group: TipGroup; count: number }[] {
  const counts = new Map<TipGroup, number>();
  for (const entry of tips) {
    const group = tipGroup(entry);
    if (group !== null) counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  const order = (group: TipGroup) => (group === "final" ? Infinity : group);
  return [...counts].map(([group, count]) => ({ group, count })).sort((a, b) => order(a.group) - order(b.group));
}

/** Every shortcut on the given Tips, the one on most Tips first, then by name. */
export function tipShortcuts(tips: readonly CollectedTip[]): string[] {
  const counts = new Map<string, number>();
  for (const { tip } of tips) for (const shortcut of new Set(tip.shortcuts)) counts.set(shortcut, (counts.get(shortcut) ?? 0) + 1);
  return [...counts].sort(([a, countA], [b, countB]) => countB - countA || (a < b ? -1 : 1)).map(([shortcut]) => shortcut);
}

/**
 * The Tip of the day (`[0]`) and the ones "Another tip" goes through, at most
 * `limit`, in the date's order (`dailyOrder`): the Dashboard and /tips show
 * the same one. `[]` without Tips (nothing is made up: the Dashboard then
 * says there are none yet).
 */
export function dailyTips(tips: readonly CollectedTip[], date: string, limit = Infinity): CollectedTip[] {
  return dailyOrder(tips, date, (entry) => entry.tip.id).slice(0, limit);
}
