import { finalExamLabel, findItem } from "@/content/levels";
import type { Messages } from "@/messages";

/** "Level 3 · Latihan 2" or the final exam's name in the app's language; `null` when the item is not in the registry. */
export function itemName(t: Messages, itemId: string): string | null {
  const found = findItem(itemId);
  if (found) return `Level ${found.level.number} · ${t.item.of(found.item)}`;
  return finalExamLabel(itemId) === null ? null : t.finalExam.name;
}
