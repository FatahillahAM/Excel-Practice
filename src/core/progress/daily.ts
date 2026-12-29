/** A stable 32-bit hash of `text` (FNV-1a with a final mix). */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * `items` in the order of one local date (`YYYY-MM-DD`): by a hash of the
 * date and each item's id. The same date gives the same order whatever the
 * order of `items`, and an item added during the day rarely comes first.
 */
export function dailyOrder<T>(items: readonly T[], date: string, idOf: (item: T) => string): T[] {
  return items
    .map((item) => {
      const id = idOf(item);
      return { item, id, rank: hash(`${date}|${id}`) };
    })
    .sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : 1))
    .map(({ item }) => item);
}
