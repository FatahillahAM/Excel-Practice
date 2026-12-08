"use client";

import Link from "next/link";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import type { AttemptStatus } from "@/adapters/supabase/attempts";
import { OrbitLoader } from "@/components/exam/orbit-loader";
import { markResultsCountUp } from "@/components/results/count-up-marker";
import type { HintState } from "@/core/services/attempts";
import { examMessages, shellMessages } from "@/messages/id";
import {
  SLOW_GRADING_S,
  elapsedAt,
  formatElapsed,
  isGradingSlow,
  reanchor,
  reanchorRemaining,
  receivedAnchorOnChange,
  remainingAt,
  timerAnnouncement,
  slowGradingWaitMs,
  type Anchor,
} from "./exam-time";
import { HintPanel, RevealedHintList } from "./hint-panel";
import { retryGrading, type RetryState } from "./retry-actions";
import { UploadDropzone } from "./upload-dropzone";

/** AD-11: the exam screen polls every 2 s while the attempt is in one of these. */
const POLLED: readonly AttemptStatus[] = ["open", "received", "grading_failed"];
/** The Orbit moves while something is still under way: Excel open, or grading. It stops once grading failed. */
const ORBIT: readonly AttemptStatus[] = ["open", "received"];
const RETRY_IDLE: RetryState = { status: "idle" };

/** Primary Button (the Start button's classes, `levels/start-control.tsx`). */
const PRIMARY_BUTTON =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-[18px] font-bold text-primary-foreground shadow-[0_4px_0_0_var(--primary-edge)] transition-[transform,box-shadow,opacity] hover:shadow-[0_4px_0_0_var(--primary-edge),0_0_0_4px_var(--glow-soft)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--primary-edge)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60";

export const POLL_MS = 2000;
/** The elapsed time steps once a second, while the attempt is open. */
export const TICK_MS = 1000;

/** Status answers that polling again cannot fix: no session (401) or no such attempt (404). */
export function isFinalPollFailure(httpStatus: number): boolean {
  return httpStatus === 401 || httpStatus === 404;
}

/** The Exam Status Line's main text for a status (EXPERIENCE.md › Exam Status Line), without the time. */
export function statusLine(status: AttemptStatus, itemLabel: string): string {
  switch (status) {
    case "open":
      return `Excel is open — ${itemLabel}`;
    case "received":
      return "File received — grading…";
    case "grading_failed":
      return "File received — grading failed.";
    case "graded":
      // Reached only without a valid Result (graded by SQL before results existed): with one, the screen moves to Results.
      return "This attempt was graded without detailed results.";
    case "abandoned":
      return "This attempt was abandoned.";
    default:
      return "This attempt is closed.";
  }
}

/** Statuses after which the exam screen only offers the way back to Dashboard (`graded` here has no Result to show). */
export function isEnded(status: AttemptStatus): boolean {
  return status === "abandoned" || status === "closed" || status === "graded";
}

type StatusBody = {
  ok?: boolean;
  data?: { status?: AttemptStatus; elapsedSeconds?: number; resultId?: string | null; remainingSeconds?: number | null };
};

/** Where a status answer sends the exam screen: `/results/<resultId>` once `graded` with a Result (AD-11), else `null`. */
export function resultPath(body: unknown): string | null {
  const data = (body as StatusBody | null)?.data;
  if ((body as StatusBody | null)?.ok !== true || data?.status !== "graded") return null;
  const id = data.resultId;
  return typeof id === "string" && id !== "" ? `/results/${encodeURIComponent(id)}` : null;
}

/**
 * Orbit Loader + Exam Status Line. After Start (`?download=1`) navigates once
 * to the stored file, then drops the query so a reload does not download
 * again; polls `/api/attempts/<id>/status` every 2 s while the attempt is in
 * progress, and a failed poll is retried on the next tick.
 *
 * Time is the server's (AD-8): the page renders `initialElapsed`, the client
 * adds the seconds since its last anchor and re-anchors to `elapsedSeconds`
 * on every poll. The slow-grading message counts from `initialReceivedSeconds`
 * (server, at render) or from 0 when a poll first sees `received`.
 *
 * Live regions carry line 1, the instruction and the slow message; the time
 * sits on line 1 but outside them, so it is never announced per tick.
 *
 * While `open`, the Upload Dropzone sits under the status line (CAP-4); with
 * a hint state whose quota is above 0 (`hints`, read by the page on the
 * service role), the Hint Select + Hint Button sit beside it and the revealed
 * hints below (`HintPanel`, CAP-7). No hint state (quota 0, Ujian Akhir, or
 * the read failed): the Dropzone alone. The hint state lives here, so once
 * the attempt leaves `open` the revealed hints stay on screen read-only (no
 * Select, no button), a reveal that resolves after that still joins them, and
 * a new server state (refresh) replaces it only when the server has at least
 * as many reveals (or after `out_of_order` asked for it). A hint press that
 * answers `not_open` polls the status at once. An
 * accepted upload moves the screen at once, as when a poll sees the change.
 * A poll that sees `graded` with a `resultId` replaces this page with Results
 * (polling stops and the screen stays as it was while Results loads); `graded`
 * without one says so and offers Dashboard.
 *
 * `grading_failed`: no Orbit, the destructive "Penilaian gagal" alert and the
 * "Try again" Primary Button, which posts the attempt to `retryGrading`
 * ("Trying again…" and disabled while pending). `retried` moves the screen to
 * `received` at once (the slow message counts from 0); `unchanged` waits for
 * the next poll; `error` puts the network message in the alert and the
 * button comes back. Polling goes on throughout.
 *
 * Timed attempt (Ujian Akhir, 7.2: `initialRemaining` is a number): line 1
 * shows "Time left mm:ss" counting down from the server's seconds (same
 * anchor rule, re-anchored to `remainingSeconds` on every poll) instead of
 * the elapsed time; a separate live region speaks only at 10, 5 and 1
 * minutes left. At 0 while still `open` the Dropzone is disabled and the
 * screen says the Finish send is being processed; polling goes on until
 * `received` or `closed`. `closed` says the attempt counts as not passed.
 */
export function ExamStatus({
  attemptId,
  itemLabel,
  initialStatus,
  initialElapsed,
  initialReceivedSeconds,
  hints = null,
  initialRemaining = null,
}: {
  attemptId: string;
  itemLabel: string;
  initialStatus: AttemptStatus;
  /** Seconds since Start at server render. */
  initialElapsed: number;
  /** Seconds since the current grading was requested (`grading_requested_at`, else `received_at`) at server render; `null` when not received yet. */
  initialReceivedSeconds: number | null;
  /** The attempt's hint state at server render (only while `open`); `null` hides the hint group. */
  hints?: HintState | null;
  /** Timed attempt only (Ujian Akhir): seconds left until the deadline at server render; `null` when untimed. */
  initialRemaining?: number | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<AttemptStatus>(initialStatus);
  const [elapsed, setElapsed] = useState(initialElapsed);
  const [receivedSeconds, setReceivedSeconds] = useState(initialReceivedSeconds ?? 0);
  const [tick, setTick] = useState(0);
  const timed = initialRemaining !== null;
  const [remaining, setRemaining] = useState(initialRemaining ?? 0);
  const remainingAnchor = useRef<Anchor>({ base: initialRemaining ?? 0, at: null });
  /** The next poll goes now instead of after `POLL_MS` (a hint press found the attempt no longer open). */
  const pollNow = useRef(false);

  const [lost, setLost] = useState(false);
  /** Moving to Results: no more polls, and the screen keeps its last state meanwhile. */
  const [leaving, setLeaving] = useState(false);
  const elapsedAnchor = useRef<Anchor>({ base: initialElapsed, at: null });
  const receivedAnchor = useRef<Anchor>({ base: initialReceivedSeconds ?? 0, at: null });
  const downloadStarted = useRef(false);
  const downloadUrl = `/exam/${attemptId}/download`;

  /** The attempt's hint state: the server's at render, then each reveal. */
  const [hintState, setHintState] = useState<HintState | null>(hints);
  const [shownHints, setShownHints] = useState<HintState | null>(hints);
  /** `out_of_order` asked for the server's state: take the next one even with fewer reveals. */
  const [resync, setResync] = useState(false);
  if (hints !== shownHints) {
    setShownHints(hints);
    // Never wipe a reveal this screen already has with an older server state.
    if (hints !== null && (resync || hintState === null || hints.used >= hintState.used)) {
      setHintState(hints);
      setResync(false);
    }
  }
  const changeHints = useCallback((update: (current: HintState) => HintState) => {
    setHintState((current) => (current === null ? current : update(current)));
  }, []);

  /** A Try again that failed, shown only while the attempt is still in the `grading_failed` that produced it. */
  const [retryError, setRetryError] = useState(false);

  /** A status the screen learned (poll or accepted upload); a move to `received` counts from now. */
  const applyStatus = useCallback(
    (next: AttemptStatus) => {
      if (next !== "grading_failed") setRetryError(false);
      const anchor = receivedAnchorOnChange(status, next, performance.now());
      if (anchor !== null) {
        receivedAnchor.current = anchor;
        setReceivedSeconds(anchor.base);
      }
      setStatus(next);
    },
    [status],
  );

  const [, retryAction, retryPending] = useActionState(
    async (previous: RetryState, formData: FormData): Promise<RetryState> => {
      setRetryError(false);
      let next: RetryState;
      try {
        next = await retryGrading(previous, formData);
      } catch (error) {
        // Next's redirect (no session → Login) and interrupts go on; a transport failure is a message.
        unstable_rethrow(error);
        next = { status: "error" };
      }
      if (next.status === "retried") applyStatus("received");
      if (next.status === "error") setRetryError(true);
      return next;
    },
    RETRY_IDLE,
  );

  useEffect(() => {
    if (downloadStarted.current) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("download") !== "1") return;
    downloadStarted.current = true;
    url.searchParams.delete("download");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    // An attachment response: the browser saves it and stays on this page.
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.click();
  }, [downloadUrl]);

  // Seconds since Start: one step a second from the last anchor, only while open.
  useEffect(() => {
    if (lost || status !== "open") return;
    const anchor = elapsedAnchor.current;
    if (anchor.at === null) anchor.at = performance.now();
    const timer = window.setInterval(() => {
      const { base, at } = elapsedAnchor.current;
      const now = performance.now();
      setElapsed(elapsedAt(base, at ?? now, now));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [status, lost]);

  // Seconds left (timed attempt): one step down a second from the last anchor, while open and above 0.
  useEffect(() => {
    if (!timed || lost || status !== "open") return;
    const anchor = remainingAnchor.current;
    if (anchor.at === null) anchor.at = performance.now();
    const timer = window.setInterval(() => {
      const { base, at } = remainingAnchor.current;
      const now = performance.now();
      setRemaining(remainingAt(base, at ?? now, now));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [timed, status, lost]);

  // The slow-grading message once the attempt has been received for 15 s.
  useEffect(() => {
    if (lost || status !== "received" || isGradingSlow(status, receivedSeconds)) return;
    const anchor = receivedAnchor.current;
    if (anchor.at === null) anchor.at = performance.now();
    const at = anchor.at;
    const wait = slowGradingWaitMs(anchor.base, at, performance.now());
    const timer = window.setTimeout(() => {
      setReceivedSeconds(Math.max(SLOW_GRADING_S, elapsedAt(receivedAnchor.current.base, at, performance.now())));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [status, receivedSeconds, lost]);

  useEffect(() => {
    if (lost || leaving || !POLLED.includes(status)) return;
    let cancelled = false;
    const delay = pollNow.current ? 0 : POLL_MS;
    const timer = window.setTimeout(async () => {
      pollNow.current = false;
      try {
        const res = await fetch(`/api/attempts/${attemptId}/status`, { cache: "no-store" });
        if (isFinalPollFailure(res.status)) {
          if (!cancelled) setLost(true);
          return;
        }
        if (!res.ok) return;
        const body = (await res.json()) as StatusBody;
        if (cancelled || !body.ok) return;
        const results = resultPath(body);
        if (results !== null) {
          setLeaving(true);
          // Results counts the score up only after this client move (3.7).
          markResultsCountUp(results);
          router.replace(results);
          // The shared (app) layout does not re-render on a client move: refresh so the sidebar count follows the grade.
          router.refresh();
          return;
        }
        const seconds = body.data?.elapsedSeconds;
        if (typeof seconds === "number" && Number.isFinite(seconds)) {
          // What is on screen now, so a 0–1 s lag from flooring never steps the time back.
          const now = performance.now();
          const { base, at } = elapsedAnchor.current;
          const shown = elapsedAt(base, at ?? now, now);
          const next = reanchor(shown, seconds);
          elapsedAnchor.current = { base: next, at: now };
          setElapsed(next);
        }
        const left = body.data?.remainingSeconds;
        if (timed && typeof left === "number" && Number.isFinite(left)) {
          const now = performance.now();
          const { base, at } = remainingAnchor.current;
          const nextLeft = reanchorRemaining(remainingAt(base, at ?? now, now), left);
          remainingAnchor.current = { base: nextLeft, at: now };
          setRemaining(nextLeft);
        }
        const next = body.data?.status;
        if (typeof next === "string") applyStatus(next);
      } catch {
        // Network error: the time keeps stepping; the next tick tries again.
      } finally {
        if (!cancelled) setTick((n) => n + 1);
      }
    }, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // `tick` re-arms the timer after every poll, also when the status did not change.
  }, [attemptId, status, tick, lost, leaving, applyStatus, router, timed]);

  if (lost) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p role="alert" lang="id">
          {shellMessages.firstLoadFailed}
        </p>
        <a href={`/exam/${attemptId}`} className="font-bold text-primary underline-offset-4 hover:underline">
          Try again
        </a>
      </div>
    );
  }

  const open = status === "open";
  /** Abandoned (here or on another device) or closed: nothing more to do on this screen. */
  const ended = isEnded(status);
  const slow = isGradingSlow(status, receivedSeconds);
  const failed = status === "grading_failed";
  const retryFailed = retryError && !retryPending;
  /** Timed and out of time while still open: the macro's send may still arrive within the grace. */
  const timeUp = timed && open && remaining <= 0;
  const announce = timed && open ? timerAnnouncement(remaining) : null;

  return (
    <div className="flex w-full flex-col items-center">
      {ORBIT.includes(status) && <OrbitLoader />}
      <div className="mt-[18px] flex flex-col items-center text-center">
        <p className="text-[15px] font-semibold text-foreground">
          <span role="status">{statusLine(status, itemLabel)}</span>
          {open && (
            <>
              {" · "}
              {timed ? (
                <span data-testid="time-left">
                  Time left <span className="font-mono font-bold tabular-nums">{formatElapsed(remaining)}</span>
                </span>
              ) : (
                <span className="font-mono font-bold tabular-nums">{formatElapsed(elapsed)}</span>
              )}
            </>
          )}
        </p>
        {timed && (
          <p role="status" aria-live="polite" lang="id" className="sr-only" data-testid="timer-announcement">
            {announce === null ? "" : examMessages.minutesLeft(announce)}
          </p>
        )}
        <div role="status" lang="id" className="text-muted-foreground">
          {open && !timeUp && <p className="mt-1">{examMessages.finishHint}</p>}
          {timeUp && <p className="mt-1">{examMessages.timeUp}</p>}
          {slow && <p className="mt-1">{examMessages.gradingSlow}</p>}
        </div>
        {open && (
          <p className="mt-2 text-[13px] text-muted-foreground">
            Download didn&apos;t start?{" "}
            <a href={downloadUrl} className="font-bold text-primary underline-offset-4 hover:underline">
              Download again
            </a>
          </p>
        )}
      </div>
      {failed && (
        <div className="mt-3 flex flex-col items-center gap-3 text-center">
          <p role="alert" lang="id" className="text-sm font-medium text-destructive">
            {retryFailed ? examMessages.retryFailed : examMessages.gradingFailed}
          </p>
          <form action={retryAction}>
            <input type="hidden" name="attemptId" value={attemptId} />
            <button type="submit" disabled={retryPending} className={PRIMARY_BUTTON}>
              {retryPending ? "Trying again…" : "Try again"}
            </button>
          </form>
        </div>
      )}
      {timed && status === "closed" && (
        <p role="alert" lang="id" className="mt-3 text-sm font-medium text-destructive">
          {examMessages.closedByTime}
        </p>
      )}
      {ended && (
        <Link href="/dashboard" className="mt-2 font-bold text-primary underline-offset-4 hover:underline">
          Back to Dashboard
        </Link>
      )}
      {open &&
        (hintState !== null && hintState.quota > 0 ? (
          <div className="mt-[26px] w-full">
            <HintPanel
              attemptId={attemptId}
              state={hintState}
              onChange={changeHints}
              onResync={() => {
                setResync(true);
                router.refresh();
              }}
              onNotOpen={() => {
                pollNow.current = true;
                setTick((n) => n + 1);
              }}
              beside={<UploadDropzone onReceived={applyStatus} onSessionLost={() => setLost(true)} disabled={timeUp} />}
            />
          </div>
        ) : (
          <div className="mt-[26px] w-full max-w-[400px]">
            <UploadDropzone onReceived={applyStatus} onSessionLost={() => setLost(true)} disabled={timeUp} />
          </div>
        ))}
      {!open && hintState !== null && (
        <div className="mt-[26px] w-full">
          <RevealedHintList revealed={hintState.revealed} />
        </div>
      )}
    </div>
  );
}
