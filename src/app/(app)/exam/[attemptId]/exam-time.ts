import type { AttemptStatus } from "@/adapters/supabase/attempts";

/**
 * Pure time helpers for the Exam Status Line. The server gives the seconds
 * (AD-8); the client only adds the seconds that passed on its own monotonic
 * count since the last anchor, never comparing its clock with `started_at`.
 */

/** AD-11: the slow-grading message after this long in `received`. */
export const SLOW_GRADING_S = 15;

/** `mm:ss` / `h:mm:ss`: lives in core since Results shows a time too; re-exported for the exam screen. */
export { formatElapsed } from "@/core/services/attempts/elapsed";

/**
 * Seconds to show at `nowMs`: the server's `base` at the anchor plus the
 * whole seconds since `anchorMs` (both from the same client clock). A clock
 * that went backwards shows `base`.
 */
export function elapsedAt(base: number, anchorMs: number, nowMs: number): number {
  const since = Math.floor((nowMs - anchorMs) / 1000);
  return Math.max(0, base) + (Number.isFinite(since) && since > 0 ? since : 0);
}

/** Grading is slow once the attempt has been `received` for `SLOW_GRADING_S`; never for `grading_failed`. */
export function isGradingSlow(status: AttemptStatus, secondsInReceived: number): boolean {
  return status === "received" && secondsInReceived >= SLOW_GRADING_S;
}

/**
 * The base for a new anchor when a poll answers: the server's floored seconds
 * are often one behind what is shown, so a 0–1 s lag keeps the larger value
 * (the time never steps backwards); any other difference takes the server's
 * value, which stays the source of truth for real drift.
 */
export function reanchor(displayed: number, server: number): number {
  const lag = displayed - server;
  return lag === 0 || lag === 1 ? Math.max(displayed, server) : server;
}

/**
 * Milliseconds until grading counts as slow, for a `received` anchor of
 * `anchorBase` seconds taken at `anchorAt` (same client clock as `nowMs`);
 * 0 once past.
 */
export function slowGradingWaitMs(anchorBase: number, anchorAt: number, nowMs: number): number {
  return Math.max(0, (SLOW_GRADING_S - anchorBase) * 1000 - (nowMs - anchorAt));
}

/** A server value in seconds and the moment (client monotonic clock) it was taken; `at` is set after hydration. */
export type Anchor = { base: number; at: number | null };

/**
 * The new `received` anchor when the screen learns of a move to `received`
 * (a poll or an accepted upload): it counts from 0 at `nowMs`, ≤ 2 s after
 * `received_at`. `null` when nothing changes (not `received`, or already was).
 */
export function receivedAnchorOnChange(previous: AttemptStatus, next: AttemptStatus, nowMs: number): Anchor | null {
  return next === "received" && previous !== "received" ? { base: 0, at: nowMs } : null;
}

/**
 * Seconds left to show at `nowMs` (Ujian Akhir, 7.2): the server's `base`
 * (`remainingSeconds`) at the anchor minus the whole seconds since `anchorMs`
 * (same client clock). Never negative; a clock that went backwards shows `base`.
 */
export function remainingAt(base: number, anchorMs: number, nowMs: number): number {
  const since = Math.floor((nowMs - anchorMs) / 1000);
  return Math.max(0, Math.max(0, base) - (Number.isFinite(since) && since > 0 ? since : 0));
}

/** The Exam Timer's announcement points (EXPERIENCE.md › Exam Timer), in seconds left. */
export const TIMER_ANNOUNCE_S = [600, 300, 60] as const;

/**
 * The minutes to announce for `remaining` seconds left: the smallest point
 * (10, 5, 1 min) not above it, while time is left, else `null`. The text
 * changes only when a point is crossed, so a live region holding it speaks
 * only at 10, 5 and 1 minutes.
 */
export function timerAnnouncement(remaining: number): number | null {
  if (!(remaining > 0)) return null;
  let minutes: number | null = null;
  for (const point of TIMER_ANNOUNCE_S) if (remaining <= point) minutes = point / 60;
  return minutes;
}

/**
 * The new remaining-time base when a poll answers: counting down, a 0–1 s
 * lag keeps the smaller value (the time never steps back up); any other
 * difference takes the server's value.
 */
export function reanchorRemaining(displayed: number, server: number): number {
  const lag = server - displayed;
  return lag === 0 || lag === 1 ? Math.min(displayed, server) : server;
}
