import { isPassingScore } from "@/core/grading/result";
import { attemptDurationSeconds } from "@/core/services/attempts/elapsed";
import type { GradedAttempt } from "./level-progress";

/**
 * Records (CAP-11, AD-7): the best time per item, derived per request from
 * the graded attempts (`toGradedAttempts`), never stored. A practice and a
 * Test are different items, so they hold separate records. Any score counts
 * (Practice again and a failed Test too). The time is `received_at −
 * started_at` in whole seconds (`attemptDurationSeconds`, the Results time);
 * an attempt without one is ignored.
 */

/** The best attempt of one item. */
export interface ItemRecord {
  itemId: string;
  attemptId: string;
  seconds: number;
  /** When that attempt was received (the Records date). */
  receivedAt: string;
  score: number;
}

type Timed = { attempt: GradedAttempt; seconds: number; at: number };

function timed(attempt: GradedAttempt): Timed | null {
  const seconds = attemptDurationSeconds(attempt.startedAt, attempt.receivedAt);
  if (seconds === null || attempt.receivedAt === null) return null;
  return { attempt, seconds, at: Date.parse(attempt.receivedAt) };
}

/** History order: `received_at`, then `id` on a tie. */
function earlier(a: Timed, b: Timed): number {
  if (a.at !== b.at) return a.at - b.at;
  return a.attempt.id < b.attempt.id ? -1 : a.attempt.id > b.attempt.id ? 1 : 0;
}

/**
 * The record of every item with a timed graded attempt. On a tie the earlier
 * attempt keeps the record (a tie is not a new record).
 */
export function records(attempts: readonly GradedAttempt[]): Map<string, ItemRecord> {
  const ordered = attempts.map(timed).filter((entry): entry is Timed => entry !== null).sort(earlier);
  const best = new Map<string, ItemRecord>();
  for (const { attempt, seconds } of ordered) {
    const current = best.get(attempt.itemId);
    if (current && current.seconds <= seconds) continue;
    best.set(attempt.itemId, {
      itemId: attempt.itemId,
      attemptId: attempt.id,
      seconds,
      receivedAt: attempt.receivedAt as string,
      score: attempt.score,
    });
  }
  return best;
}

/** The record set last, for the Records hero. */
export interface NewestRecord {
  record: ItemRecord;
  /** The item's best time before it (always slower), `null` when it is the item's first timed attempt. */
  previousSeconds: number | null;
}

/** The newest of the records `best` (`records(attempts)`, or part of it), by `received_at` then `id`; `null` without one. */
export function newestRecord(best: ReadonlyMap<string, ItemRecord>, attempts: readonly GradedAttempt[]): NewestRecord | null {
  const all = attempts.map(timed).filter((entry): entry is Timed => entry !== null).sort(earlier);
  const newest = all.findLast((entry) => best.get(entry.attempt.itemId)?.attemptId === entry.attempt.id);
  if (!newest) return null;
  const before = all.filter((entry) => entry.attempt.itemId === newest.attempt.itemId && earlier(entry, newest) < 0);
  return {
    record: best.get(newest.attempt.itemId)!,
    previousSeconds: before.length === 0 ? null : Math.min(...before.map((entry) => entry.seconds)),
  };
}

/** The record with the best time, of any item and score; the earlier attempt on a tie. */
export function fastestRecord(list: readonly ItemRecord[]): ItemRecord | null {
  let best: ItemRecord | null = null;
  for (const record of list) {
    const faster = best === null || record.seconds < best.seconds;
    if (faster || (record.seconds === best!.seconds && Date.parse(record.receivedAt) < Date.parse(best!.receivedAt))) best = record;
  }
  return best;
}

/**
 * The attempts that show "New record" (Results and History): a passing score
 * (user, 9.6), strictly faster than every earlier timed graded attempt of the
 * same item, whatever its score, so the badge never claims a time Records
 * does not have. "Earlier" is by `received_at`, then `id`: an old attempt
 * still shows what was true then. The first attempt of an item, a tie and an
 * untimed attempt are never one.
 */
export function newRecordIds(attempts: readonly GradedAttempt[]): Set<string> {
  const best = new Map<string, number>();
  const ids = new Set<string>();
  for (const { attempt, seconds } of attempts.map(timed).filter((entry): entry is Timed => entry !== null).sort(earlier)) {
    const before = best.get(attempt.itemId);
    if (before !== undefined && seconds < before && isPassingScore(attempt.score)) ids.add(attempt.id);
    best.set(attempt.itemId, Math.min(before ?? seconds, seconds));
  }
  return ids;
}

/** The best score per item over graded attempts (any score, timed or not): the panel's "Best" column. */
export function bestScores(attempts: readonly GradedAttempt[]): Map<string, number> {
  const best = new Map<string, number>();
  for (const attempt of attempts) {
    const current = best.get(attempt.itemId);
    if (current === undefined || attempt.score > current) best.set(attempt.itemId, attempt.score);
  }
  return best;
}
