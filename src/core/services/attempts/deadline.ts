/**
 * The final exam's time limit (ticket 7.2, R3). The database stamps
 * `attempts.deadline_at` on Start and enforces it (migration
 * 20261208000001); these helpers give the app the same rule.
 */

/** Seconds after `deadline_at` a submitted file is still accepted; the database uses the same 30. */
export const FINAL_EXAM_GRACE_S = 30;

/** Whether `nowMs` is past `deadlineAt` plus the grace (a missing deadline never passes; an unparsable one does not either). */
export function isPastDeadline(attempt: { deadlineAt: string | null }, nowMs: number): boolean {
  if (attempt.deadlineAt === null) return false;
  const deadline = Date.parse(attempt.deadlineAt);
  if (Number.isNaN(deadline) || !Number.isFinite(nowMs)) return false;
  return nowMs > deadline + FINAL_EXAM_GRACE_S * 1000;
}

/** Whole seconds left until `deadlineAt` at `nowMs` (no grace: grace is never shown), never negative; `null` without a deadline. */
export function remainingSeconds(deadlineAt: string | null, nowMs: number): number | null {
  if (deadlineAt === null) return null;
  const deadline = Date.parse(deadlineAt);
  if (Number.isNaN(deadline) || !Number.isFinite(nowMs)) return 0;
  return Math.max(0, Math.ceil((deadline - nowMs) / 1000));
}
