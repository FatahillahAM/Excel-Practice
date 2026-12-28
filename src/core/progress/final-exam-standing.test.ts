import { describe, expect, it } from "vitest";
import {
  FINAL_EXAM_PASS_SCORE,
  FINAL_EXAM_PASSES_FOR_LULUS,
  finalExamCounterValue,
  finalExamStanding,
  finalExamStandingAt,
  finalExamSteps,
  finalExamVerdict,
  isFinalExamPassingResult,
  type FinalExamAttempt,
} from "./final-exam-standing";

const HOUR = 3_600_000;
const T0 = Date.parse("2026-12-01T01:00:00Z");
/** Long after every attempt below: nothing open is still within its time. */
const LATER = T0 + 1000 * HOUR;

let seq = 0;
/**
 * A `UA` attempt started `hour` hours after T0 with a 60-minute deadline. By
 * default graded 95, no hints, received after 40 minutes.
 */
function ua(hour: number, patch: Partial<FinalExamAttempt> = {}): FinalExamAttempt {
  const started = T0 + hour * HOUR;
  return {
    id: `ua-${String(++seq).padStart(3, "0")}`,
    status: "graded",
    startedAt: new Date(started).toISOString(),
    receivedAt: new Date(started + 40 * 60_000).toISOString(),
    deadlineAt: new Date(started + HOUR).toISOString(),
    score: 95,
    hintsUsed: 0,
    ...patch,
  };
}
const pass = (hour: number) => ua(hour);
const fail = (hour: number) => ua(hour, { score: 70 });

describe("finalExamVerdict", () => {
  it("passes a graded attempt with a score ≥ 90, 0 hints, received in time", () => {
    expect(FINAL_EXAM_PASS_SCORE).toBe(90);
    expect(finalExamVerdict(ua(0, { score: 90 }), LATER)).toEqual({ outcome: "passed" });
    expect(finalExamVerdict(ua(0, { score: 100 }), LATER)).toEqual({ outcome: "passed" });
  });

  it("fails below 90, even at the levels' pass score 80", () => {
    expect(finalExamVerdict(ua(0, { score: 89 }), LATER)).toEqual({ outcome: "failed", reason: "score" });
    expect(finalExamVerdict(ua(0, { score: 80 }), LATER)).toEqual({ outcome: "failed", reason: "score" });
    expect(finalExamVerdict(ua(0, { score: 0 }), LATER)).toEqual({ outcome: "failed", reason: "score" });
  });

  it("fails with any hint, whatever the score", () => {
    expect(finalExamVerdict(ua(0, { hintsUsed: 1, score: 95 }), LATER)).toEqual({ outcome: "failed", reason: "hints" });
    expect(finalExamVerdict(ua(0, { hintsUsed: 2, score: 60 }), LATER)).toEqual({ outcome: "failed", reason: "hints" });
  });

  it("fails a graded attempt whose file came after deadline + 30 s grace; within the grace it passes", () => {
    const started = T0;
    const at = (ms: number) => ua(0, { receivedAt: new Date(started + HOUR + ms).toISOString() });
    expect(finalExamVerdict(at(30_000), LATER)).toEqual({ outcome: "passed" });
    expect(finalExamVerdict(at(30_001), LATER)).toEqual({ outcome: "failed", reason: "time" });
  });

  it("fails a closed attempt (closed for passing the deadline) and an abandoned one", () => {
    expect(finalExamVerdict(ua(0, { status: "closed", receivedAt: null, score: null, hintsUsed: null }), LATER)).toEqual({ outcome: "failed", reason: "time" });
    expect(finalExamVerdict(ua(0, { status: "abandoned", receivedAt: null, score: null, hintsUsed: null }), LATER)).toEqual({
      outcome: "failed",
      reason: "abandoned",
    });
    // Abandoned after the file was received (received → abandoned) still fails.
    expect(finalExamVerdict(ua(0, { status: "abandoned", score: null, hintsUsed: null }), LATER)).toEqual({ outcome: "failed", reason: "abandoned" });
  });

  it("an open attempt fails once past deadline + grace, before the lazy close runs; within its time it is pending", () => {
    const open = ua(0, { status: "open", receivedAt: null, score: null, hintsUsed: null });
    expect(finalExamVerdict(open, T0 + 59 * 60_000)).toEqual({ outcome: "pending" });
    expect(finalExamVerdict(open, T0 + HOUR + 30_000)).toEqual({ outcome: "pending" });
    expect(finalExamVerdict(open, T0 + HOUR + 30_001)).toEqual({ outcome: "failed", reason: "time" });
  });

  it("an attempt being graded (received, grading_failed) is pending", () => {
    expect(finalExamVerdict(ua(0, { status: "received", score: null, hintsUsed: null }), LATER)).toEqual({ outcome: "pending" });
    expect(finalExamVerdict(ua(0, { status: "grading_failed", score: null, hintsUsed: null }), LATER)).toEqual({ outcome: "pending" });
  });

  it("a graded attempt without a valid score, hint count or received time is never a pass", () => {
    for (const patch of [
      { score: null },
      { score: "95" },
      { score: 95.5 },
      { score: 101 },
      { hintsUsed: null },
      { hintsUsed: -1 },
      { receivedAt: null },
      { receivedAt: "not a date" },
    ] as Partial<FinalExamAttempt>[]) {
      expect(finalExamVerdict(ua(0, patch), LATER), JSON.stringify(patch)).toEqual({ outcome: "failed", reason: "unreadable" });
    }
  });
});

describe("isFinalExamPassingResult", () => {
  it("is score ≥ 90 with 0 hints", () => {
    expect(isFinalExamPassingResult({ score: 90, hintsUsed: 0 })).toBe(true);
    expect(isFinalExamPassingResult({ score: 89, hintsUsed: 0 })).toBe(false);
    expect(isFinalExamPassingResult({ score: 80, hintsUsed: 0 })).toBe(false);
    expect(isFinalExamPassingResult({ score: 100, hintsUsed: 1 })).toBe(false);
  });
});

describe("finalExamStanding", () => {
  it("no attempts: 0, not Lulus", () => {
    expect(finalExamStanding([], LATER)).toEqual({ streak: 0, lulus: false, lulusAttemptId: null });
  });

  it("counts passes in a row back from the most recent finished attempt", () => {
    expect(finalExamStanding([pass(0)], LATER).streak).toBe(1);
    expect(finalExamStanding([pass(0), pass(1), pass(2)], LATER).streak).toBe(3);
    expect(finalExamStanding([pass(0), pass(1), fail(2)], LATER).streak).toBe(0);
    expect(finalExamStanding([pass(0), fail(1), pass(2), pass(3)], LATER).streak).toBe(2);
  });

  it("every kind of failure resets the counter to 0", () => {
    const failures: FinalExamAttempt[] = [
      ua(3, { score: 89 }),
      ua(3, { hintsUsed: 1 }),
      ua(3, { status: "closed", receivedAt: null, score: null, hintsUsed: null }),
      ua(3, { status: "abandoned", receivedAt: null, score: null, hintsUsed: null }),
      ua(3, { status: "open", receivedAt: null, score: null, hintsUsed: null }),
      ua(3, { receivedAt: new Date(T0 + 4 * HOUR + 31_000).toISOString() }),
    ];
    for (const failure of failures) {
      expect(finalExamStanding([pass(0), pass(1), pass(2), failure], LATER).streak, failure.status).toBe(0);
      expect(finalExamStanding([pass(0), pass(1), pass(2), failure, pass(4)], LATER).streak, failure.status).toBe(1);
    }
  });

  it("orders by started_at (then id), not by the order given", () => {
    const attempts = [pass(3), fail(1), pass(2), pass(0)];
    expect(finalExamStanding(attempts, LATER).streak).toBe(2);
    expect(finalExamSteps(attempts, LATER).map((step) => step.standing.streak)).toEqual([1, 0, 1, 2]);
    // Same start: the id breaks the tie.
    const a = ua(5, { id: "b", score: 70 });
    const b = ua(5, { id: "a" });
    expect(finalExamSteps([a, b], LATER).map((step) => step.attemptId)).toEqual(["a", "b"]);
    expect(finalExamStanding([a, b], LATER).streak).toBe(0);
  });

  it("an open attempt within its time counts neither way; past its time it fails", () => {
    const open = ua(3, { status: "open", receivedAt: null, score: null, hintsUsed: null });
    const during = T0 + 3 * HOUR + 10 * 60_000;
    expect(finalExamStanding([pass(0), pass(1), pass(2), open], during).streak).toBe(3);
    expect(finalExamSteps([pass(0), open], during).map((step) => step.attemptId)).not.toContain(open.id);
    expect(finalExamStanding([pass(0), pass(1), pass(2), open], T0 + 4 * HOUR + 31_000).streak).toBe(0);
  });

  it("an attempt being graded counts neither way until it is graded", () => {
    const received = ua(3, { status: "received", score: null, hintsUsed: null });
    expect(finalExamStanding([pass(0), pass(1), received], LATER).streak).toBe(2);
    expect(finalExamStanding([pass(0), pass(1), { ...received, status: "graded", score: 92, hintsUsed: 0 }], LATER).streak).toBe(3);
  });

  it("Lulus at the 5th pass in a row, from that attempt on", () => {
    expect(FINAL_EXAM_PASSES_FOR_LULUS).toBe(5);
    const four = [pass(0), pass(1), pass(2), pass(3)];
    expect(finalExamStanding(four, LATER)).toEqual({ streak: 4, lulus: false, lulusAttemptId: null });
    const fifth = pass(4);
    expect(finalExamStanding([...four, fifth], LATER)).toEqual({ streak: 5, lulus: true, lulusAttemptId: fifth.id });
  });

  it("5 passes not in a row are not Lulus", () => {
    expect(finalExamStanding([pass(0), pass(1), pass(2), fail(3), pass(4), pass(5)], LATER)).toMatchObject({ streak: 2, lulus: false });
    expect(finalExamStanding([pass(0), pass(1), pass(2), pass(3), fail(4), pass(5)], LATER)).toMatchObject({ streak: 1, lulus: false });
  });

  it("Lulus is permanent: a later failure resets the counter, not Lulus; the first 5 keeps the Lulus attempt", () => {
    const run = [pass(0), pass(1), pass(2), pass(3), pass(4)];
    const lulusId = run[4].id;
    expect(finalExamStanding([...run, fail(5)], LATER)).toEqual({ streak: 0, lulus: true, lulusAttemptId: lulusId });
    const abandoned = ua(5, { status: "abandoned", receivedAt: null, score: null, hintsUsed: null });
    expect(finalExamStanding([...run, abandoned, pass(6)], LATER)).toEqual({ streak: 1, lulus: true, lulusAttemptId: lulusId });
    // Passing on keeps counting; a second run of 5 does not move the Lulus attempt.
    expect(finalExamStanding([...run, pass(5), pass(6)], LATER)).toEqual({ streak: 7, lulus: true, lulusAttemptId: lulusId });
    const again = [fail(5), pass(6), pass(7), pass(8), pass(9), pass(10)];
    expect(finalExamStanding([...run, ...again], LATER)).toEqual({ streak: 5, lulus: true, lulusAttemptId: lulusId });
  });
});

describe("finalExamStandingAt", () => {
  it("the verdict and the standing right after that attempt, and whether it gave Lulus", () => {
    const run = [pass(0), pass(1), fail(2), pass(3), pass(4), pass(5), pass(6), pass(7), fail(8), pass(9)];
    expect(finalExamStandingAt(run, run[1].id, LATER)).toEqual({ verdict: { outcome: "passed" }, standing: { streak: 2, lulus: false, lulusAttemptId: null }, lulusNow: false });
    expect(finalExamStandingAt(run, run[2].id, LATER)).toEqual({
      verdict: { outcome: "failed", reason: "score" },
      standing: { streak: 0, lulus: false, lulusAttemptId: null },
      lulusNow: false,
    });
    expect(finalExamStandingAt(run, run[7].id, LATER)).toEqual({ verdict: { outcome: "passed" }, standing: { streak: 5, lulus: true, lulusAttemptId: run[7].id }, lulusNow: true });
    expect(finalExamStandingAt(run, run[8].id, LATER)).toMatchObject({ standing: { streak: 0, lulus: true }, lulusNow: false });
    expect(finalExamStandingAt(run, run[9].id, LATER)).toMatchObject({ standing: { streak: 1, lulus: true }, lulusNow: false });
  });

  it("null for an attempt that is unknown or still in progress", () => {
    const open = ua(1, { status: "open", receivedAt: null, score: null, hintsUsed: null });
    expect(finalExamStandingAt([pass(0)], "nope", LATER)).toBeNull();
    expect(finalExamStandingAt([pass(0), open], open.id, T0 + HOUR + 60_000)).toBeNull();
  });
});

describe("finalExamCounterValue", () => {
  it("is the counter, capped at 5", () => {
    expect([0, 1, 4, 5, 6, 12, -1].map(finalExamCounterValue)).toEqual([0, 1, 4, 5, 5, 5, 0]);
  });
});
