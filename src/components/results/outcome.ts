import type { LevelItemKind } from "@/core/content/level-module";
import { PASS_SCORE, isPassingScore, type Result } from "@/core/grading/result";
import { FINAL_EXAM_ITEM_ID } from "@/core/content/final-exam-module";
import { CURRICULUM, FINAL_EXAM_NAME } from "@/core/progress/level-progress";
import {
  finalExamCounterValue,
  FINAL_EXAM_PASSES_FOR_LULUS,
  isFinalExamPassingResult,
  type FinalExamAttemptStanding,
  type FinalExamFailure,
  type FinalExamStanding,
} from "@/core/progress/final-exam-standing";
import { finalExamMessages } from "@/messages/id";

/**
 * What the Results screen says about a stored `Result`, as plain text (CAP-5):
 * the outcome is always in the `<h1>`, never only in a colour or a glow.
 */

/** `pass`: score ≥ 80 (a practice, or a Test passed), or a final exam pass (7.5). `calm`: otherwise, shown without glow or red mood. */
export type ResultsVariant = "pass" | "calm";

export interface ResultsOutcome {
  variant: ResultsVariant;
  /** The `<h1>` and, through `surfaceTitle`, the document title. */
  heading: string;
}

/** The registry's view of the item; `null` when no level has `itemId`. */
export type OutcomeItem = { kind: LevelItemKind; number: number } | null;

/** The item when it is one Results knows how to name (a practice or a Test); `null` otherwise, shown by its id. */
export function knownItem(item: OutcomeItem): OutcomeItem {
  return item !== null && (item.kind === "practice" || item.kind === "test") ? item : null;
}

/** Whether `itemId` is the final exam (`UA`). */
export function isFinalExam(itemId: string): boolean {
  return itemId === FINAL_EXAM_ITEM_ID;
}

/**
 * The heading and variant. The final exam (`UA`) is `pass` only for a pass
 * by its own rule (7.5: score ≥ 90, 0 hints, in time), never at `PASS_SCORE`:
 * `finalExamPassed` when the counter read gave the verdict, else the Result
 * alone (`isFinalExamPassingResult`; a stored Result was accepted in time).
 */
export function resultsOutcome({
  item,
  itemId,
  result,
  finalExamPassed,
}: {
  item: OutcomeItem;
  itemId: string;
  result: Pick<Result, "score" | "hintsUsed">;
  finalExamPassed?: boolean;
}): ResultsOutcome {
  const passed = isPassingScore(result.score);
  const score = `${result.score}/100`;
  if (isFinalExam(itemId) && knownItem(item) === null) {
    const finalPassed = finalExamPassed ?? isFinalExamPassingResult(result);
    return { variant: finalPassed ? "pass" : "calm", heading: `${FINAL_EXAM_NAME} — ${score}` };
  }
  const variant: ResultsVariant = passed ? "pass" : "calm";
  const known = knownItem(item);
  if (known === null) return { variant, heading: `${itemId} — ${score}` };
  if (known.kind === "practice") return { variant, heading: `Practice ${known.number} — ${score}` };
  return { variant, heading: passed ? `Test passed — ${score}` : `Test not passed — ${score}, needs ${PASS_SCORE}` };
}

/** What Results shows of the final exam's pass counter for one attempt (7.5). */
export interface FinalExamResults {
  passed: boolean;
  /** Why it did not pass; `null` for a pass. */
  reason: FinalExamFailure | null;
  /** The counter and Lulus right after this attempt; `null` when they could not be read (the counter is hidden). */
  standing: FinalExamStanding | null;
  /** This attempt gave Lulus (the counter reached 5 for the first time). */
  lulusNow: boolean;
}

/**
 * The final exam's Results view from the counter read (`finalExamStandingAt`)
 * or, when that is `null` (failed read), from the Result alone: score ≥ 90
 * and 0 hints, no counter.
 */
export function finalExamResults(result: Pick<Result, "score" | "hintsUsed">, at: FinalExamAttemptStanding | null): FinalExamResults {
  if (at !== null) {
    const passed = at.verdict.outcome === "passed";
    return { passed, reason: at.verdict.outcome === "failed" ? at.verdict.reason : null, standing: at.standing, lulusNow: at.lulusNow };
  }
  const passed = isFinalExamPassingResult(result);
  return { passed, reason: passed ? null : result.hintsUsed > 0 ? "hints" : "score", standing: null, lulusNow: false };
}

/** The counter, a UI label (English, like "x/5 practices done"): "3/5 passes in a row" (capped at 5). */
export function finalExamCounterText(streak: number): string {
  return `${finalExamCounterValue(streak)}/${FINAL_EXAM_PASSES_FOR_LULUS} passes in a row`;
}

/**
 * The verdict line on Results: the Lulus message for the attempt that gave
 * it, "Lolos!" for a pass, else why not, that the counter starts again at 0,
 * and, once Lulus, that the status stays.
 */
export function finalExamVerdictText(view: FinalExamResults): string {
  if (view.lulusNow) return finalExamMessages.lulusNow;
  if (view.passed) return finalExamMessages.passed;
  const why = finalExamMessages.notPassed[view.reason ?? "score"];
  return [why, finalExamMessages.reset, view.standing?.lulus ? finalExamMessages.lulusKept : null].filter(Boolean).join(" ");
}

/**
 * EXPERIENCE.md › Level Callout: the line after the Test of the last level
 * with content passes (`lastAvailableLevel`), e.g. "Level 5 complete — Level 6
 * is coming soon"; after Level 9 the Ujian Akhir is what comes next: "is
 * open" once it is out (`finalExamOpen`, 7.4: passing Test L09 opens it),
 * "is coming soon" before.
 */
export function comingSoonLine(lastLevel: number, finalExamOpen = false): string {
  const next = CURRICULUM.find((entry) => entry.number === lastLevel + 1);
  if (next) return `Level ${lastLevel} complete — Level ${next.number} is coming soon`;
  return `Level ${lastLevel} complete — ${FINAL_EXAM_NAME} is ${finalExamOpen ? "open" : "coming soon"}`;
}

/**
 * The end-of-content line under the Results heading (5.5, data-driven since
 * 6.2): `comingSoonLine(lastLevel)` for a passed Test of `lastLevel` (the last
 * level with content), else `null` (also when `lastLevel` is not given).
 * Nothing opens: the next level stays Under Construction (after Level 9 the
 * Ujian Akhir opens when it is out: `finalExamOpen`).
 */
export function endOfContentLine({
  item,
  level,
  result,
  lastLevel,
  finalExamOpen = false,
}: {
  item: OutcomeItem;
  level: { number: number } | null;
  result: Pick<Result, "score">;
  lastLevel: number | undefined;
  /** The Ujian Akhir is out (`!FINAL_EXAM.underConstruction`): after Level 9 the line says it is open. */
  finalExamOpen?: boolean;
}): string | null {
  const known = knownItem(item);
  return known?.kind === "test" && lastLevel !== undefined && level?.number === lastLevel && isPassingScore(result.score) ? comingSoonLine(lastLevel, finalExamOpen) : null;
}

type Deducted = Pick<Result, "hintsUsed" | "pointsEarned" | "score">;

/**
 * The deduction line under the Score Badge: its label and, with hints, the
 * points actually taken (shown in `warning`): `pointsEarned − score`, which is
 * 5 × hints unless the floor at 0 took less (10 earned, 3 hints → −10).
 */
export function deductionParts(result: Deducted): { label: string; penalty: string | null } {
  if (result.hintsUsed <= 0) return { label: "No hints", penalty: null };
  return { label: `Hint ×${result.hintsUsed}`, penalty: `−${Math.max(0, result.pointsEarned - result.score)}` };
}

/** "No hints", or "Hint ×3 −15". */
export function deductionText(result: Deducted): string {
  const { label, penalty } = deductionParts(result);
  return penalty === null ? label : `${label} ${penalty}`;
}

/** The label before the level's (Indonesian) name: "Level 1 — " or "Test · Level 1 — ". */
export function levelLabelLead(levelNumber: number, kind: LevelItemKind): string {
  return `${kind === "test" ? "Test · " : ""}Level ${levelNumber} — `;
}

/** "Level 1 — Fondasi" / "Test · Level 1 — Fondasi". */
export function levelLabel(level: { number: number; name: string }, kind: LevelItemKind): string {
  return `${levelLabelLead(level.number, kind)}${level.name}`;
}

/** The keys of one shortcut: "Ctrl+Shift+%" → ["Ctrl", "Shift", "%"] (`SHORTCUT_RE` never has `+` as a key). */
export function shortcutKeys(shortcut: string): string[] {
  return shortcut.split("+").filter((key) => key.length > 0);
}

/** Which Results motion may play, before the motion preference (AD-12). */
export interface ResultsMotion {
  /** The Score Badge turn and the score count-up. */
  turn: boolean;
  /** The Fire Effect behind the badge (a Test passed). */
  fire: boolean;
  /** The scroll scene of the sections below the Outcome panel. */
  scene: boolean;
}

/**
 * Pure motion gate: `turn` and `scene` in `live` mode for a `pass` (the same
 * condition as the badge's `data-glow="true"`); `fire` also needs a Test or
 * the final exam (`finalExam`: its `pass` is a pass by its own rule, 7.5).
 * `kind` is `knownItem(item)?.kind ?? null`; `null` only blocks the fire.
 */
export function resultsMotion({
  variant,
  kind,
  mode,
  finalExam = false,
}: {
  variant: ResultsVariant;
  kind: LevelItemKind | null;
  mode: "live" | "static";
  finalExam?: boolean;
}): ResultsMotion {
  const moving = mode === "live" && variant === "pass";
  return { turn: moving, fire: moving && (kind === "test" || finalExam), scene: moving };
}
