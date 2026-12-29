import { FINAL_EXAM_ITEM_ID } from "@/core/content/final-exam-module";
import { attemptDurationSeconds } from "@/core/services/attempts/elapsed";
import { addDays, localDate } from "./streak";

/**
 * The Dashboard's statistics (9.4; AD-7, nothing stored), derived per request
 * from the graded attempts Records reads (`listRecordAttempts`: uncapped, any
 * score). A day is the local date of `received_at` in the user's zone, as the
 * streak's (`streak_days`); "last 7 days" is rolling and ends today.
 */

/** A graded attempt as the statistics read it: the score unvalidated (two old ones have none). */
export interface StatAttempt {
  id: string;
  itemId: string;
  score: unknown;
  startedAt: string;
  receivedAt: string | null;
}

/** Attempts in the average (and in the one before it, for the delta). */
export const AVERAGE_WINDOW = 10;
/** Days of practice time, today included. */
export const TIME_DAYS = 7;
/** The most one attempt adds to the practice time (user, 9.4): a file left open is not practice. Records are not capped. */
export const MAX_COUNTED_SECONDS = 60 * 60;

/** "1h 12m", "40m", "0m": whole minutes, and at least 1 once anything was practised. */
export function practiceTimeLabel(seconds: number): string {
  const minutes = seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0;
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}

const isScore = (score: unknown): score is number => typeof score === "number" && Number.isInteger(score) && score >= 0 && score <= 100;

/** `received_at` in ms, or `null` when it is missing or does not parse. */
function receivedMs(attempt: Pick<StatAttempt, "receivedAt">): number | null {
  if (attempt.receivedAt === null) return null;
  const at = Date.parse(attempt.receivedAt);
  return Number.isNaN(at) ? null : at;
}

const mean = (scores: readonly number[]) => Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);

export interface AverageScore {
  /** The rounded average of `scores`; `null` without one. */
  average: number | null;
  /** The last (up to) 10 valid scores, oldest first. */
  scores: number[];
  /** `average` minus the rounded average of the 10 before; `null` until there are 10 before. */
  delta: number | null;
}

/** The average of the last 10 graded attempts with a valid score (by `received_at`, then `id`); the others are left out. */
export function averageScore(attempts: readonly StatAttempt[]): AverageScore {
  const scores = attempts
    .flatMap((attempt) => {
      const at = receivedMs(attempt);
      return at !== null && isScore(attempt.score) ? [{ at, id: attempt.id, score: attempt.score }] : [];
    })
    .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1))
    .map((entry) => entry.score);
  const last = scores.slice(-AVERAGE_WINDOW);
  if (last.length === 0) return { average: null, scores: [], delta: null };
  const before = scores.slice(-2 * AVERAGE_WINDOW, -AVERAGE_WINDOW);
  const average = mean(last);
  return { average, scores: last, delta: before.length === AVERAGE_WINDOW ? average - mean(before) : null };
}

export interface PracticesDone {
  /** Every graded attempt, Practice again included: `practices + tests + finalExams`. */
  total: number;
  practices: number;
  tests: number;
  finalExams: number;
  /** Of `total`, those of the last 7 days. */
  last7Days: number;
}

/** Graded attempts of all time by kind (a missing score still counts), and how many came in the last 7 days. */
export function practicesDone(attempts: readonly StatAttempt[], today: string, zone: string): PracticesDone {
  const first = addDays(today, 1 - TIME_DAYS);
  const done: PracticesDone = { total: attempts.length, practices: 0, tests: 0, finalExams: 0, last7Days: 0 };
  for (const attempt of attempts) {
    if (attempt.itemId === FINAL_EXAM_ITEM_ID) done.finalExams++;
    else if (attempt.itemId.endsWith("-T")) done.tests++;
    else done.practices++;
    const at = receivedMs(attempt);
    if (at === null) continue;
    const day = localDate(new Date(at), zone);
    if (day >= first && day <= today) done.last7Days++;
  }
  return done;
}

export interface PracticeDay {
  /** `YYYY-MM-DD` in the user's zone. */
  date: string;
  seconds: number;
}

export interface PracticeTime {
  /** The last 7 days, oldest first, today last. */
  days: PracticeDay[];
  seconds: number;
}

/** `received_at − started_at` of each graded attempt, at most 60 minutes each, on the day its file was received. */
export function practiceTime(attempts: readonly StatAttempt[], today: string, zone: string): PracticeTime {
  const days: PracticeDay[] = Array.from({ length: TIME_DAYS }, (_, i) => ({ date: addDays(today, i + 1 - TIME_DAYS), seconds: 0 }));
  const byDate = new Map(days.map((day) => [day.date, day]));
  for (const attempt of attempts) {
    const seconds = attemptDurationSeconds(attempt.startedAt, attempt.receivedAt);
    if (seconds === null || attempt.receivedAt === null) continue;
    const day = byDate.get(localDate(attempt.receivedAt, zone));
    if (day) day.seconds += Math.min(seconds, MAX_COUNTED_SECONDS);
  }
  return { days, seconds: days.reduce((sum, day) => sum + day.seconds, 0) };
}

export interface PracticeStats {
  average: AverageScore;
  done: PracticesDone;
  time: PracticeTime;
}

/** The three stat tiles at `now` in `zone` (throws a RangeError for an unknown zone, as `streak`). */
export function practiceStats({ attempts, now, zone }: { attempts: readonly StatAttempt[]; now: Date; zone: string }): PracticeStats {
  const today = localDate(now, zone);
  return { average: averageScore(attempts), done: practicesDone(attempts, today, zone), time: practiceTime(attempts, today, zone) };
}
