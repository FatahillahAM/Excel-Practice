import { describe, expect, it } from "vitest";
import { FINAL_EXAM_GRACE_S, isPastDeadline, remainingSeconds } from "./deadline";

const DEADLINE = "2026-12-08T10:00:00.000Z";
const at = (offsetS: number) => Date.parse(DEADLINE) + offsetS * 1000;

describe("isPastDeadline", () => {
  it("uses a 30 s grace", () => {
    expect(FINAL_EXAM_GRACE_S).toBe(30);
  });

  it.each([
    [-60, false],
    [0, false],
    [30, false],
    [31, true],
  ])("at deadline %+d s: %s", (offset, past) => {
    expect(isPastDeadline({ deadlineAt: DEADLINE }, at(offset))).toBe(past);
  });

  it("is false without a deadline or with one that does not parse", () => {
    expect(isPastDeadline({ deadlineAt: null }, at(3600))).toBe(false);
    expect(isPastDeadline({ deadlineAt: "nope" }, at(3600))).toBe(false);
  });
});

describe("remainingSeconds", () => {
  it("counts down to the deadline, without the grace, never negative", () => {
    expect(remainingSeconds(DEADLINE, at(-3600))).toBe(3600);
    expect(remainingSeconds(DEADLINE, at(-0.5))).toBe(1);
    expect(remainingSeconds(DEADLINE, at(0))).toBe(0);
    expect(remainingSeconds(DEADLINE, at(20))).toBe(0);
  });

  it("is null without a deadline", () => {
    expect(remainingSeconds(null, at(0))).toBeNull();
  });
});
