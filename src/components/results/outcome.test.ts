import { describe, expect, it } from "vitest";
import { en } from "@/messages/en";
import { FLOORED_0, buildResult } from "@/core/grading/__fixtures__/results";
import {
  comingSoonLine,
  deductionParts,
  endOfContentLine,
  finalExamCounterText,
  finalExamResults,
  finalExamVerdictText,
  knownItem,
  levelLabelLead,
  resultsMotion,
  resultsOutcome,
  shortcutKeys,
  type OutcomeItem,
} from "./outcome";

const practice = { kind: "practice", number: 1 } as const;
const test = { kind: "test", number: 1 } as const;
const at = (score: number, hintsUsed = 0) => ({ score, hintsUsed });

describe("resultsOutcome", () => {
  it("is pass from 80 and calm below", () => {
    expect(resultsOutcome(en, { item: practice, itemId: "L01-P1", result: at(80) }).variant).toBe("pass");
    expect(resultsOutcome(en, { item: practice, itemId: "L01-P1", result: at(79) }).variant).toBe("calm");
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(80) }).variant).toBe("pass");
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(79) }).variant).toBe("calm");
    expect(resultsOutcome(en, { item: null, itemId: "L09-P9", result: at(100) }).variant).toBe("pass");
    expect(resultsOutcome(en, { item: null, itemId: "L09-P9", result: at(0) }).variant).toBe("calm");
  });

  it("names a practice by its number with the score", () => {
    expect(resultsOutcome(en, { item: practice, itemId: "L01-P1", result: at(85) }).heading).toBe("Practice 1 — 85/100");
    expect(resultsOutcome(en, { item: { kind: "practice", number: 5 }, itemId: "L01-P5", result: at(64) }).heading).toBe("Practice 5 — 64/100");
  });

  it("says whether a Test passed, and what it needs when it did not", () => {
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(88) }).heading).toBe("Test passed — 88/100");
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(80) }).heading).toBe("Test passed — 80/100");
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(72) }).heading).toBe("Test not passed — 72/100, needs 80");
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(79) }).heading).toBe("Test not passed — 79/100, needs 80");
  });

  it("falls back to the item id for a kind that is neither a practice nor a Test; the final exam UA by its name (7.4)", () => {
    const other = { kind: "final", number: 1 } as unknown as { kind: "test"; number: number };
    expect(resultsOutcome(en, { item: other, itemId: "L10-X", result: at(90) })).toEqual({ variant: "pass", heading: "L10-X — 90/100" });
    expect(resultsOutcome(en, { item: other, itemId: "UA", result: at(90) })).toEqual({ variant: "pass", heading: "Final Exam — 90/100" });
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(50) }).heading).toBe("Final Exam — 50/100");
  });

  it("the final exam is a pass only by its own rule (7.5): ≥ 90 and no hints, not the levels' 80", () => {
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(90) }).variant).toBe("pass");
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(89) }).variant).toBe("calm");
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(80) }).variant).toBe("calm");
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(100, 1) }).variant).toBe("calm");
    // The counter read's verdict wins over the Result alone (e.g. a file the read says came in late).
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(95), finalExamPassed: false })).toEqual({ variant: "calm", heading: "Final Exam — 95/100" });
    expect(resultsOutcome(en, { item: null, itemId: "UA", result: at(95), finalExamPassed: true }).variant).toBe("pass");
    // Another item is untouched by it.
    expect(resultsOutcome(en, { item: test, itemId: "L01-T", result: at(85), finalExamPassed: false }).variant).toBe("pass");
  });

  it("falls back to the item id for an item the registry does not know", () => {
    expect(resultsOutcome(en, { item: null, itemId: "L09-P9", result: at(70) }).heading).toBe("L09-P9 — 70/100");
  });
});

describe("deductionParts", () => {
  it("is No hints without hints", () => {
    expect(deductionParts(en, buildResult())).toEqual({ label: "No hints", penalty: null });
  });

  it("is the hint count and 5 points per hint", () => {
    expect(deductionParts(en, buildResult({ hintsUsed: 3 }))).toEqual({ label: "Hint ×3", penalty: "−15" });
    expect(deductionParts(en, buildResult({ hintsUsed: 1 }))).toEqual({ label: "Hint ×1", penalty: "−5" });
  });

  it("shows the points actually taken when the floor at 0 took fewer", () => {
    expect(FLOORED_0).toMatchObject({ pointsEarned: 10, hintPenalty: 15, score: 0 });
    expect(deductionParts(en, FLOORED_0)).toEqual({ label: "Hint ×3", penalty: "−10" });
  });
});

describe("levelLabelLead", () => {
  it("is the level, marked for a Test; the name follows it", () => {
    expect(levelLabelLead(en, 1, "practice")).toBe("Level 1 — ");
    expect(levelLabelLead(en, 3, "test")).toBe("Test · Level 3 — ");
  });
});

describe("shortcutKeys", () => {
  it("splits a shortcut into its keys", () => {
    expect(shortcutKeys("Ctrl+Shift+%")).toEqual(["Ctrl", "Shift", "%"]);
    expect(shortcutKeys("Ctrl+D")).toEqual(["Ctrl", "D"]);
    expect(shortcutKeys("F4")).toEqual(["F4"]);
  });
});

describe("resultsMotion", () => {
  const items: Record<string, OutcomeItem> = {
    practice: { kind: "practice", number: 1 },
    test: { kind: "test", number: 1 },
    unknown: null,
  };
  const cases = Object.entries(items).flatMap(([name, item]) =>
    [79, 80].flatMap((score) => (["live", "static"] as const).map((mode) => ({ name, item, score, mode }))),
  );
  it.each(cases)("$name, score $score, $mode", ({ item, score, mode }) => {
    const { variant } = resultsOutcome(en, { item, itemId: "X", result: at(score) });
    const motion = resultsMotion({ variant, kind: knownItem(item)?.kind ?? null, mode });
    const moving = mode === "live" && score >= 80;
    expect(motion).toEqual({ turn: moving, scene: moving, fire: moving && item?.kind === "test" });
  });
});

describe("endOfContentLine (5.5, data-driven in 6.2)", () => {
  const level5 = { number: 5 };
  const line = (props: Omit<Parameters<typeof endOfContentLine>[1], "lastLevel">, lastLevel: number | undefined = 5) => endOfContentLine(en, { ...props, lastLevel });
  it("is the coming-soon line for a passed Test of the last available level only", () => {
    expect(comingSoonLine(en, 4)).toBe("Level 4 complete — Level 5 is coming soon");
    expect(comingSoonLine(en, 5)).toBe("Level 5 complete — Level 6 is coming soon");
    expect(comingSoonLine(en, 9)).toBe("Level 9 complete — the Final Exam is coming soon");
    expect(comingSoonLine(en, 9, true)).toBe("Level 9 complete — the Final Exam is open");
    expect(comingSoonLine(en, 5, true)).toBe("Level 5 complete — Level 6 is coming soon");
    expect(line({ item: test, level: level5, result: at(80) })).toBe("Level 5 complete — Level 6 is coming soon");
    expect(line({ item: test, level: level5, result: at(79) })).toBeNull();
    expect(line({ item: practice, level: level5, result: at(100) })).toBeNull();
    expect(line({ item: test, level: { number: 4 }, result: at(100) })).toBeNull();
    expect(line({ item: null, level: level5, result: at(100) })).toBeNull();
    expect(line({ item: test, level: null, result: at(100) })).toBeNull();
    expect(endOfContentLine(en, { item: test, level: level5, result: at(100), lastLevel: undefined })).toBeNull();
  });

  it("after Test L09: the Ujian Akhir is open once it is out (7.4), coming soon before", () => {
    const level9 = { number: 9 };
    expect(endOfContentLine(en, { item: test, level: level9, result: at(80), lastLevel: 9, finalExamOpen: true })).toBe("Level 9 complete — the Final Exam is open");
    expect(endOfContentLine(en, { item: test, level: level9, result: at(80), lastLevel: 9 })).toBe("Level 9 complete — the Final Exam is coming soon");
    expect(endOfContentLine(en, { item: test, level: level9, result: at(79), lastLevel: 9, finalExamOpen: true })).toBeNull();
  });
});

describe("final exam Results (7.5)", () => {
  const standing = (streak: number, lulus = false) => ({ streak, lulus, lulusAttemptId: lulus ? "x" : null });

  it("from the counter read: verdict, reason, standing and the Lulus attempt", () => {
    expect(finalExamResults(at(95), { verdict: { outcome: "passed" }, standing: standing(3), lulusNow: false })).toEqual({
      passed: true,
      reason: null,
      standing: standing(3),
      lulusNow: false,
    });
    expect(finalExamResults(at(95), { verdict: { outcome: "failed", reason: "time" }, standing: standing(0, true), lulusNow: false })).toEqual({
      passed: false,
      reason: "time",
      standing: standing(0, true),
      lulusNow: false,
    });
    expect(finalExamResults(at(95), { verdict: { outcome: "passed" }, standing: standing(5, true), lulusNow: true }).lulusNow).toBe(true);
  });

  it("without the read: the Result alone, no counter", () => {
    expect(finalExamResults(at(92), null)).toEqual({ passed: true, reason: null, standing: null, lulusNow: false });
    expect(finalExamResults(at(85), null)).toEqual({ passed: false, reason: "score", standing: null, lulusNow: false });
    expect(finalExamResults(at(95, 1), null)).toEqual({ passed: false, reason: "hints", standing: null, lulusNow: false });
  });

  it("the counter text, capped at 5", () => {
    expect(finalExamCounterText(en, 0)).toBe("0/5 passes in a row");
    expect(finalExamCounterText(en, 3)).toBe("3/5 passes in a row");
    expect(finalExamCounterText(en, 5)).toBe("5/5 passes in a row");
    expect(finalExamCounterText(en, 8)).toBe("5/5 passes in a row");
  });

  it("the verdict line: Lulus, a pass, or why not with the reset (and the Lulus that stays)", () => {
    const view = (patch: Partial<ReturnType<typeof finalExamResults>>) => ({ passed: false, reason: null, standing: null, lulusNow: false, ...patch });
    expect(finalExamVerdictText(en, view({ passed: true, lulusNow: true, standing: standing(5, true) }))).toBe(en.finalExam.lulusNow);
    expect(finalExamVerdictText(en, view({ passed: true, standing: standing(2) }))).toBe(en.finalExam.passed);
    expect(finalExamVerdictText(en, view({ passed: true, standing: standing(6, true) }))).toBe(en.finalExam.passed);
    expect(finalExamVerdictText(en, view({ reason: "score", standing: standing(0) }))).toBe("Not passed — it needs a score of 90. The counter starts again from 0.");
    expect(finalExamVerdictText(en, view({ reason: "hints" }))).toBe("Not passed — the Final Exam allows no hints. The counter starts again from 0.");
    expect(finalExamVerdictText(en, view({ reason: "time", standing: standing(0, true) }))).toBe(
      "Not passed — the file arrived after time was up. The counter starts again from 0. You stay graduated.",
    );
  });

  it("the Fire Effect plays for a final exam pass in live mode only", () => {
    expect(resultsMotion({ variant: "pass", kind: null, mode: "live", finalExam: true })).toEqual({ turn: true, scene: true, fire: true });
    expect(resultsMotion({ variant: "calm", kind: null, mode: "live", finalExam: true })).toEqual({ turn: false, scene: false, fire: false });
    expect(resultsMotion({ variant: "pass", kind: null, mode: "static", finalExam: true })).toEqual({ turn: false, scene: false, fire: false });
  });
});
