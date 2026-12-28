import { isPastDeadline } from "@/core/services/attempts/deadline";
import type { AttemptStatus } from "@/core/services/attempts/lifecycle";

/**
 * The final exam's pass counter and Lulus status (ticket 7.5; CAP-14, epic 7
 * R5): derived per request from the user's `UA` attempts, never stored (AD-7).
 *
 * An attempt passes ("lolos") when it is `graded` with a score ≥
 * `FINAL_EXAM_PASS_SCORE`, 0 hints and its file received within the time
 * limit. The database already refuses a file past `deadline_at` + grace
 * (`attempts_deadline`, migration 20261208000001), so a `graded` attempt was
 * received in time; `received_at` is checked against the deadline again here
 * all the same.
 *
 * It fails (the counter goes back to 0) on a score below 90, any hint, a close
 * for passing the deadline (`closed`), an `open` attempt already past deadline
 * + grace (failed before the lazy close runs), and Abandon. An attempt still
 * in progress (`open` within its time, `received`, `grading_failed`) counts
 * neither way.
 *
 * The counter is the passes in a row counting back from the most recent
 * finished attempt (by `started_at`, then `id`: one attempt at a time, so
 * Start order is finish order). Lulus is reached the first time the counter
 * gets to `FINAL_EXAM_PASSES_FOR_LULUS` and is permanent: later failures reset
 * the counter, never Lulus. The final exam stays startable after Lulus.
 */

/** The score a final exam attempt needs to pass (CAP-14: ≥ 90, not the levels' `PASS_SCORE`). */
export const FINAL_EXAM_PASS_SCORE = 90;
/** Passes in a row that give Lulus (CAP-14). */
export const FINAL_EXAM_PASSES_FOR_LULUS = 5;

/** One `UA` attempt as the counter reads it (the adapter's `FinalExamAttemptRow`). */
export interface FinalExamAttempt {
  id: string;
  status: AttemptStatus;
  startedAt: string;
  receivedAt: string | null;
  deadlineAt: string | null;
  /** `result->score` (unvalidated), `null` without a Result. */
  score: unknown;
  /** `result->hintsUsed` (unvalidated), `null` without a Result. */
  hintsUsed: unknown;
}

/** Why a finished attempt did not pass. `unreadable`: `graded` without a valid score or hint count (never a pass). */
export type FinalExamFailure = "time" | "hints" | "score" | "abandoned" | "unreadable";

export type FinalExamVerdict = { outcome: "passed" } | { outcome: "failed"; reason: FinalExamFailure } | { outcome: "pending" };

const isScore = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100;
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/**
 * The Result's own part of the rule: score ≥ 90 and 0 hints. A stored Result
 * exists only on a `graded` attempt, which the database accepted in time, so
 * Results can tell a pass from its Result alone.
 */
export function isFinalExamPassingResult(result: { score: number; hintsUsed: number }): boolean {
  return result.hintsUsed === 0 && result.score >= FINAL_EXAM_PASS_SCORE;
}

/** Whether `attempt` passed, failed (and why) or is still in progress at `nowMs`. */
export function finalExamVerdict(attempt: FinalExamAttempt, nowMs: number): FinalExamVerdict {
  switch (attempt.status) {
    case "abandoned":
      return { outcome: "failed", reason: "abandoned" };
    case "closed":
      return { outcome: "failed", reason: "time" };
    case "open":
      return isPastDeadline(attempt, nowMs) ? { outcome: "failed", reason: "time" } : { outcome: "pending" };
    case "received":
    case "grading_failed":
      return { outcome: "pending" };
    case "graded": {
      if (attempt.receivedAt === null || !isScore(attempt.score) || !isCount(attempt.hintsUsed)) {
        return { outcome: "failed", reason: "unreadable" };
      }
      const received = Date.parse(attempt.receivedAt);
      if (Number.isNaN(received)) return { outcome: "failed", reason: "unreadable" };
      if (attempt.deadlineAt !== null && isPastDeadline(attempt, received)) return { outcome: "failed", reason: "time" };
      if (attempt.hintsUsed > 0) return { outcome: "failed", reason: "hints" };
      if (attempt.score < FINAL_EXAM_PASS_SCORE) return { outcome: "failed", reason: "score" };
      return { outcome: "passed" };
    }
  }
}

export interface FinalExamStanding {
  /** Passes in a row, counting back from the most recent finished attempt (not capped at 5). */
  streak: number;
  /** The counter has reached `FINAL_EXAM_PASSES_FOR_LULUS` at least once (permanent). */
  lulus: boolean;
  /** The attempt whose pass first brought the counter to 5; `null` before Lulus. */
  lulusAttemptId: string | null;
}

/** One finished attempt in Start order, with the standing right after it. */
export interface FinalExamStep {
  attemptId: string;
  verdict: Exclude<FinalExamVerdict, { outcome: "pending" }>;
  standing: FinalExamStanding;
}

const NO_STANDING: FinalExamStanding = { streak: 0, lulus: false, lulusAttemptId: null };

function startOrder(a: FinalExamAttempt, b: FinalExamAttempt): number {
  const at = Date.parse(a.startedAt);
  const bt = Date.parse(b.startedAt);
  if (at !== bt && !Number.isNaN(at) && !Number.isNaN(bt)) return at - bt;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Every finished attempt in Start order with the counter and Lulus after it; attempts in progress are left out. */
export function finalExamSteps(attempts: readonly FinalExamAttempt[], nowMs: number): FinalExamStep[] {
  let standing = NO_STANDING;
  const steps: FinalExamStep[] = [];
  for (const attempt of [...attempts].sort(startOrder)) {
    const verdict = finalExamVerdict(attempt, nowMs);
    if (verdict.outcome === "pending") continue;
    const streak = verdict.outcome === "passed" ? standing.streak + 1 : 0;
    const reached = !standing.lulus && streak >= FINAL_EXAM_PASSES_FOR_LULUS;
    standing = {
      streak,
      lulus: standing.lulus || reached,
      lulusAttemptId: reached ? attempt.id : standing.lulusAttemptId,
    };
    steps.push({ attemptId: attempt.id, verdict, standing });
  }
  return steps;
}

/** The counter and Lulus now (Dashboard, Level Map). */
export function finalExamStanding(attempts: readonly FinalExamAttempt[], nowMs: number): FinalExamStanding {
  return finalExamSteps(attempts, nowMs).at(-1)?.standing ?? NO_STANDING;
}

/** What Results shows for one final exam attempt: what was true right after it (as History shows an old Result). */
export interface FinalExamAttemptStanding {
  verdict: FinalExamStep["verdict"];
  standing: FinalExamStanding;
  /** This attempt is the one that gave Lulus (the counter reached 5 for the first time). */
  lulusNow: boolean;
}

/** `null` when `attemptId` is not a finished attempt of `attempts`. */
export function finalExamStandingAt(attempts: readonly FinalExamAttempt[], attemptId: string, nowMs: number): FinalExamAttemptStanding | null {
  const step = finalExamSteps(attempts, nowMs).find((entry) => entry.attemptId === attemptId);
  if (!step) return null;
  return { verdict: step.verdict, standing: step.standing, lulusNow: step.standing.lulusAttemptId === attemptId };
}

/** The counter as shown, "n/5": capped at 5 (after Lulus it keeps counting, but "7/5" says nothing more than Lulus does). */
export function finalExamCounterValue(streak: number): number {
  return Math.min(Math.max(0, streak), FINAL_EXAM_PASSES_FOR_LULUS);
}
