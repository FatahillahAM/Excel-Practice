import { describe, expect, it } from "vitest";
import { hintLabel, historyKind, historyStats, isPassedAttempt, type HistoryAttempt } from "./history";

const NOW = Date.parse("2026-12-29T03:00:00Z");
const attempt = (itemId: string, score: number, minutes: number | null = 10, extra: Partial<HistoryAttempt> = {}): HistoryAttempt => ({
  id: `${itemId}-${score}`,
  itemId,
  status: "graded",
  startedAt: "2026-12-01T01:00:00Z",
  receivedAt: minutes === null ? null : new Date(Date.parse("2026-12-01T01:00:00Z") + minutes * 60_000).toISOString(),
  deadlineAt: null,
  score,
  hintsUsed: 0,
  ...extra,
});

describe("historyKind", () => {
  it.each([
    ["L01-P1", "practice"],
    ["L01-T", "test"],
    ["L99-T", "test"],
    ["UA", "final"],
  ])("%s is %s", (id, kind) => expect(historyKind(id)).toBe(kind));
});

describe("isPassedAttempt", () => {
  it("a Test from 80, never a practice or a closed attempt", () => {
    expect(isPassedAttempt(attempt("L01-T", 80), NOW)).toBe(true);
    expect(isPassedAttempt(attempt("L01-T", 79), NOW)).toBe(false);
    expect(isPassedAttempt(attempt("L01-T", 100, 10, { status: "closed" }), NOW)).toBe(false);
    expect(isPassedAttempt(attempt("L01-P1", 100), NOW)).toBe(false);
  });

  it("the Ujian Akhir from 90, without a hint and in time", () => {
    const deadlineAt = "2026-12-01T02:00:00Z";
    expect(isPassedAttempt(attempt("UA", 90, 14, { deadlineAt }), NOW)).toBe(true);
    expect(isPassedAttempt(attempt("UA", 89, 14, { deadlineAt }), NOW)).toBe(false);
    expect(isPassedAttempt(attempt("UA", 95, 14, { deadlineAt, hintsUsed: 1 }), NOW)).toBe(false);
    expect(isPassedAttempt(attempt("UA", 100, 61, { deadlineAt }), NOW)).toBe(false);
  });
});

describe("historyStats", () => {
  it("counts, averages (rounded), and counts at most 60 minutes per attempt", () => {
    expect(historyStats([attempt("L01-P1", 100, 10), attempt("L01-P2", 100, 90), attempt("L01-T", 0, null), attempt("UA", 95, 5)])).toEqual({
      count: 4,
      average: 74,
      perfect: 2,
      seconds: 75 * 60,
    });
    expect(historyStats([])).toEqual({ count: 0, average: 0, perfect: 0, seconds: 0 });
  });
});

it("hintLabel", () => expect([hintLabel(1), hintLabel(2)]).toEqual(["1 hint", "2 hints"]));
