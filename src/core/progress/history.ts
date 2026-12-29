import { FINAL_EXAM_ITEM_ID } from "@/core/content/final-exam-module";
import { isPassingScore } from "@/core/grading/result";
import { attemptDurationSeconds } from "@/core/services/attempts/elapsed";
import { finalExamVerdict, type FinalExamAttempt } from "./final-exam-standing";
import { MAX_COUNTED_SECONDS } from "./practice-stats";

/** One graded attempt as History shows it (CAP-21): a valid score and hint count, no Result. */
export interface HistoryAttempt extends FinalExamAttempt {
  itemId: string;
  score: number;
  hintsUsed: number;
}

/** What the History chips filter by. */
export type HistoryKind = "practice" | "test" | "final";

/** The kind of `itemId` from its id alone, so an item no longer in the registry keeps one. */
export function historyKind(itemId: string): HistoryKind {
  if (itemId === FINAL_EXAM_ITEM_ID) return "final";
  return itemId.endsWith("-T") ? "test" : "practice";
}

/** "1 hint", "2 hints". */
export const hintLabel = (hints: number): string => (hints === 1 ? "1 hint" : `${hints} hints`);

/** Whether the attempt passed what it was: a level's Test, or one Ujian Akhir attempt. A practice has nothing to pass. */
export function isPassedAttempt(attempt: HistoryAttempt, nowMs: number): boolean {
  switch (historyKind(attempt.itemId)) {
    case "final":
      return finalExamVerdict(attempt, nowMs).outcome === "passed";
    case "test":
      return attempt.status === "graded" && isPassingScore(attempt.score);
    case "practice":
      return false;
  }
}

/** The numbers in the History header, over every attempt listed. */
export interface HistoryStats {
  count: number;
  /** Rounded; 0 without an attempt. */
  average: number;
  perfect: number;
  /** Practice time, at most `MAX_COUNTED_SECONDS` per attempt (as on the Dashboard). */
  seconds: number;
}

export function historyStats(attempts: readonly HistoryAttempt[]): HistoryStats {
  const total = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
  return {
    count: attempts.length,
    average: attempts.length === 0 ? 0 : Math.round(total / attempts.length),
    perfect: attempts.filter((attempt) => attempt.score === 100).length,
    seconds: attempts.reduce((sum, attempt) => sum + Math.min(attemptDurationSeconds(attempt.startedAt, attempt.receivedAt) ?? 0, MAX_COUNTED_SECONDS), 0),
  };
}
