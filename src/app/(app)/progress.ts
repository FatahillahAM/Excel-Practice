import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { listFinalExamAttempts, listHistoryAttempts, listItemDurations, listProgressAttempts, listRecordAttempts } from "@/adapters/supabase/attempts";
import { getSessionUser } from "@/adapters/supabase/auth";
import { listFreezes, listStreakDays } from "@/adapters/supabase/freezes";
import { readTimeZone, type TimeZoneRead } from "@/adapters/supabase/profiles";
import { createClient } from "@/adapters/supabase/server";
import {
  bestScores,
  curriculumSummary,
  finalExamStanding,
  finalExamStandingAt,
  levelProgress,
  localDate,
  newestRecord,
  newRecordIds,
  practiceStats,
  records,
  streakOverview,
  toGradedAttempts,
  type CurriculumSummary,
  type FinalExamAttempt,
  type FinalExamAttemptStanding,
  type FinalExamStanding,
  type GradedAttempt,
  type HistoryAttempt,
  type ItemRecord,
  type LevelProgress,
  type NewestRecord,
  type PracticeStats,
  type StreakOverview,
} from "@/core/progress";
import { finalExamLabel, findItem, levels } from "@/content/levels";
import { FALLBACK_ZONE } from "@/lib/known-zone";
import { requestNow } from "@/lib/request-now";

/** The session user, read once per request: every loader here (and the header's Streak Chip) starts from it. */
const sessionUser = cache(() => getSessionUser());

/** The profile's time zone, once per request. */
const profileZone = cache(async (userId: string) => readTimeZone(await createClient(), userId));

/** The user's freeze days, once per request. */
const freezeDays = cache(async (userId: string) => listFreezes(await createClient(), userId));

/** The narrow uncapped read of graded attempts (`listRecordAttempts`), once per request. */
const recordAttempts = cache(async (userId: string) => listRecordAttempts(await createClient(), userId));

/**
 * Server only: the session user's graded attempts (`listProgressAttempts`,
 * RLS, AD-9; AD-7, nothing stored), the one read progress, gates and
 * records derive from. `[]` without a session (the proxy sends those to
 * Login). `"failed"` when the database could not answer (already logged) or
 * anything threw (`progress.load_failed`). `cache()`: the layout and the page
 * of one request share one read.
 */
const loadGradedAttempts = cache(async (): Promise<GradedAttempt[] | "failed"> => {
  try {
    const user = await sessionUser();
    if (!user) return [];
    const read = await listProgressAttempts(await createClient(), user.id);
    if (!read.ok) return "failed";
    return toGradedAttempts(read.value);
  } catch (error) {
    // Next's own interrupts (prerender, redirect) are not failures.
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "progress.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
});

/**
 * Server only: the session user's progress per curriculum level, derived per
 * request from their graded attempts — what the Dashboard and
 * /levels share. Without a session, the empty progress. `"failed"` as
 * `loadGradedAttempts`.
 */
export async function loadProgress(): Promise<LevelProgress[] | "failed"> {
  const attempts = await loadGradedAttempts();
  if (attempts === "failed") return "failed";
  return levelProgress(attempts, levels);
}

/**
 * Server only: the sidebar's curriculum count for the (app) layout, `null`
 * when progress failed or deriving it threw (logged `progress.load_failed`):
 * the shell always renders.
 */
export async function loadCurriculumSummary(): Promise<CurriculumSummary | null> {
  try {
    const progress = await loadProgress();
    return progress === "failed" ? null : curriculumSummary(progress);
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "progress.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return null;
  }
}

/** What /levels shows: progress, and the record time and best score per item. */
export interface LevelMapData {
  progress: LevelProgress[];
  records: Map<string, ItemRecord>;
  bestScores: Map<string, number>;
}

/**
 * Server only: the Level Map's data from ONE graded-attempts read
 * (`loadGradedAttempts`, the progress read; no time-zone read): progress,
 * `records()` and `bestScores()`. `"failed"` only when progress cannot be
 * built (the first-load alert); if deriving records or best scores throws,
 * it is logged (`progress.load_failed`) and the panel shows "—" cells.
 */
export async function loadLevelMap(): Promise<LevelMapData | "failed"> {
  const attempts = await loadGradedAttempts();
  if (attempts === "failed") return "failed";
  const progress = levelProgress(attempts, levels);
  try {
    return { progress, records: records(attempts), bestScores: bestScores(attempts) };
  } catch (error) {
    console.error(JSON.stringify({ event: "progress.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return { progress, records: new Map(), bestScores: new Map() };
  }
}

/** What /records shows: the best time per item, the newest of them, the progress its Practice again checks (`canStart`), and the date zone. */
export interface RecordsView {
  records: Map<string, ItemRecord>;
  newest: NewestRecord | null;
  progress: LevelProgress[];
  timeZone: string;
}

const validScore = (score: unknown): score is number => typeof score === "number" && Number.isInteger(score) && score >= 0 && score <= 100;

/**
 * Server only: Records from an uncapped narrow read (`listRecordAttempts`:
 * times and `result->score`, so the progress read's cap never hides a best
 * time; a row whose score is not an integer 0–100 is dropped), the progress
 * for `canStart` (`loadProgress`) and the profile's time zone (fallback
 * `FALLBACK_ZONE`). Record items the registry does not know are
 * left out and logged (`records.orphan_items`, ids only). Without a session, no records.
 * `"failed"` when a read failed (already logged) or anything threw
 * (`progress.load_failed`).
 */
export async function loadRecords(): Promise<RecordsView | "failed"> {
  try {
    const user = await sessionUser();
    if (!user) return { records: new Map(), newest: null, progress: levelProgress([], levels), timeZone: FALLBACK_ZONE };
    const [read, progress, zone] = await Promise.all([recordAttempts(user.id), loadProgress(), profileZone(user.id)]);
    if (!read.ok || progress === "failed") return "failed";
    const attempts: GradedAttempt[] = read.value.flatMap((row) =>
      validScore(row.score) ? [{ id: row.id, itemId: row.itemId, score: row.score, startedAt: row.startedAt, receivedAt: row.receivedAt }] : [],
    );
    const best = records(attempts);
    const orphans = [...best.keys()].filter((itemId) => findItem(itemId) === null && finalExamLabel(itemId) === null);
    if (orphans.length > 0) console.error(JSON.stringify({ event: "records.orphan_items", itemIds: orphans }));
    for (const itemId of orphans) best.delete(itemId);
    const timeZone = zone.ok && zone.timeZone !== null ? zone.timeZone : FALLBACK_ZONE;
    return { records: best, newest: newestRecord(best, attempts), progress, timeZone };
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "progress.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
}

/** What /history shows: every graded attempt with a readable score, and the date zone. */
export interface HistoryView {
  attempts: HistoryAttempt[];
  timeZone: string;
}

/**
 * Server only: the attempts History lists (`listHistoryAttempts`: uncapped,
 * only the Result's score and hint count) and the profile's time zone
 * (fallback `FALLBACK_ZONE`). An attempt whose score or hint count is not
 * readable is left out and logged (`history.result_invalid`, id only). `null`
 * without a session. `"failed"` when the read failed (already logged) or
 * anything threw (`history.load_failed`).
 */
export async function loadHistory(): Promise<HistoryView | null | "failed"> {
  try {
    const user = await sessionUser();
    if (!user) return null;
    const [read, zone] = await Promise.all([createClient().then((client) => listHistoryAttempts(client, user.id)), profileZone(user.id)]);
    if (!read.ok) return "failed";
    const attempts = read.value.flatMap((row): HistoryAttempt[] => {
      const { score, hintsUsed } = row;
      if (validScore(score) && typeof hintsUsed === "number" && Number.isInteger(hintsUsed) && hintsUsed >= 0) return [{ ...row, score, hintsUsed }];
      console.error(JSON.stringify({ event: "history.result_invalid", attemptId: row.id }));
      return [];
    });
    return { attempts, timeZone: zone.ok && zone.timeZone !== null ? zone.timeZone : FALLBACK_ZONE };
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "history.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
}

/**
 * Server only: whether Results shows "New record" for `attemptId` of
 * `itemId` (`newRecordIds`), from a narrow uncapped read of that item's graded
 * attempts (`listItemDurations`: ids, times and scores; a row whose score is
 * not an integer 0–100 is dropped, as in `loadRecords`). Call it after the
 * Result loaded. A failed read hides the badge (`false`): Results still
 * renders.
 */
export async function loadNewRecord(itemId: string, attemptId: string): Promise<boolean> {
  try {
    const user = await sessionUser();
    if (!user) return false;
    const read = await listItemDurations(await createClient(), user.id, itemId);
    if (!read.ok) return false;
    return newRecordIds(read.value.flatMap((row) => (validScore(row.score) ? [{ ...row, itemId, score: row.score }] : []))).has(attemptId);
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "progress.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return false;
  }
}

/** What the Dashboard's streak card and the header's Streak Chip show, at the server's `now`. */
export type StreakView = StreakOverview;

/**
 * Server only: the session user's streak (AD-7, derived per request from
 * `streak_days`, their distinct local graded days, uncapped and with the
 * database fence's definition of a graded day, plus their `freezes`; AD-8,
 * days in `profiles.time_zone` at the server's clock). `null` without a session (the
 * proxy sends those to Login). `"failed"` when a read failed (already
 * logged), the profile has no time zone (`streak.time_zone_missing`) or
 * anything threw (an unknown zone included: `streak.load_failed`). `cache()`:
 * the header's Streak Chip and the Dashboard share one read (call it without
 * `now`; tests pass one).
 */
export const loadStreak = cache(async (now?: Date): Promise<StreakView | null | "failed"> => {
  try {
    const user = await sessionUser();
    if (!user) return null;
    const [zone, days, freezes] = await Promise.all([profileZone(user.id), createClient().then(listStreakDays), freezeDays(user.id)]);
    if (!zone.ok || !days.ok || !freezes.ok) return "failed";
    if (zone.timeZone === null) {
      console.error(JSON.stringify({ event: "streak.time_zone_missing" }));
      return "failed";
    }
    return streakOverview({ gradedDays: days.value, freezes: freezes.value, now: now ?? requestNow(), zone: zone.timeZone });
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "streak.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
});

/** The Dashboard's stat tiles (9.4). */
export interface StatsView extends PracticeStats {
  /** Freeze days (`YYYY-MM-DD`), outlined in the practice-time bars; empty when they could not be read (no number depends on them). */
  frozenDays: string[];
}

/**
 * Server only: the Dashboard's statistics (`practiceStats`) from the same
 * uncapped read as Records (`listRecordAttempts`), with days in the profile's
 * time zone. `null` without a session. `"failed"` when the attempts or the
 * zone could not be read (or there is none: a day would be a guess), or
 * anything threw (`stats.load_failed`).
 */
export async function loadStats(now?: Date): Promise<StatsView | null | "failed"> {
  try {
    const user = await sessionUser();
    if (!user) return null;
    const [read, zone, freezes] = await Promise.all([
      recordAttempts(user.id),
      profileZone(user.id),
      freezeDays(user.id).catch(() => ({ ok: false }) as const),
    ]);
    if (!read.ok || !zone.ok || zone.timeZone === null) return "failed";
    return {
      ...practiceStats({ attempts: read.value, now: now ?? requestNow(), zone: zone.timeZone }),
      frozenDays: freezes.ok ? freezes.value : [],
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "stats.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
}

/**
 * Server only: the stored time zone as Settings shows it (`Not set` is not a
 * failure there), `null` without a session. Shares the streak's read.
 */
export async function loadProfileZone(): Promise<TimeZoneRead | null> {
  try {
    const user = await sessionUser();
    return user && (await profileZone(user.id));
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "profile.zone_failed", name: (error as Error)?.name ?? "unknown" }));
    return { ok: false };
  }
}

/**
 * Server only: the profile's time zone (the streak's), `null` when there is
 * none or it could not be read: the Dashboard's clock then follows the
 * device, and `loadToday` uses `FALLBACK_ZONE`.
 */
export async function loadTimeZone(): Promise<string | null> {
  try {
    const user = await sessionUser();
    if (!user) return null;
    const zone = await profileZone(user.id);
    if (!zone.ok || zone.timeZone === null) return null;
    localDate(new Date(), zone.timeZone); // An unknown zone throws here, not while rendering.
    return zone.timeZone;
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "profile.zone_failed", name: (error as Error)?.name ?? "unknown" }));
    return null;
  }
}

/** Server only: today's local date (`YYYY-MM-DD`) in the profile's zone, for what is picked once a day (Tip of the day, Materi's "Review today"). */
export async function loadToday(): Promise<string> {
  const zone = await loadTimeZone();
  return localDate(requestNow(), zone ?? FALLBACK_ZONE);
}

/**
 * Server only: the session user's final exam (`UA`) attempts, every status
 * (`listFinalExamAttempts`, RLS, AD-9), once per request (`cache()`): what
 * the pass counter and Lulus derive from (7.5; AD-7, nothing stored). `[]`
 * without a session. `"failed"` when the read failed (already logged) or
 * anything threw (`final_exam.load_failed`).
 */
const loadFinalExamAttempts = cache(async (): Promise<FinalExamAttempt[] | "failed"> => {
  try {
    const user = await sessionUser();
    if (!user) return [];
    const read = await listFinalExamAttempts(await createClient(), user.id);
    return read.ok ? read.value : "failed";
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "final_exam.load_failed", name: (error as Error)?.name ?? "unknown" }));
    return "failed";
  }
});

/**
 * Server only: the final exam's pass counter and Lulus now (`finalExamStanding`
 * at the server's `now`), for the Dashboard and the Level Map. `null` when
 * the read failed: those surfaces then show the Ujian Akhir without its
 * counter, and nothing else changes.
 */
export async function loadFinalExamStanding(now: Date = new Date()): Promise<FinalExamStanding | null> {
  const attempts = await loadFinalExamAttempts();
  return attempts === "failed" ? null : finalExamStanding(attempts, now.getTime());
}

/**
 * Server only: what Results shows for final exam attempt `attemptId`: its
 * verdict, the counter and Lulus right after it (`finalExamStandingAt`).
 * `null` when the read failed or the attempt is not a finished one of the
 * user's: Results then falls back to the Result alone and hides the counter.
 */
export async function loadFinalExamAttemptStanding(attemptId: string, now: Date = new Date()): Promise<FinalExamAttemptStanding | null> {
  const attempts = await loadFinalExamAttempts();
  return attempts === "failed" ? null : finalExamStandingAt(attempts, attemptId, now.getTime());
}
