import { describe, expect, it } from "vitest";
import { en } from "@/messages/en";
import { POLL_MS, TICK_MS, isEnded, isFinalPollFailure, resultPath, statusLine } from "./exam-status";

describe("Exam Status Line", () => {
  it("says Excel is open while the attempt is open", () => {
    expect(statusLine(en, "open", "Practice 1")).toBe("Excel is open — Practice 1");
  });

  it("says the file arrived once it is received", () => {
    expect(statusLine(en, "received", "Practice 1")).toBe("File received — grading…");
  });

  it("says grading failed once it did", () => {
    expect(statusLine(en, "grading_failed", "Practice 1")).toBe("File received — grading failed.");
  });

  it("polls every 2 s (AD-11) and steps the time every second", () => {
    expect(POLL_MS).toBe(2000);
    expect(TICK_MS).toBe(1000);
  });

  it("stops polling on 401 and 404, and keeps polling through other failures", () => {
    expect(isFinalPollFailure(401)).toBe(true);
    expect(isFinalPollFailure(404)).toBe(true);
    for (const code of [200, 500, 502, 503]) expect(isFinalPollFailure(code)).toBe(false);
  });

  it("says a graded attempt without a valid Result (graded by SQL) was graded without detailed results", () => {
    expect(statusLine(en, "graded", "Practice 1")).toBe("This attempt was graded without detailed results.");
  });

  it("says an abandoned attempt was abandoned, and any other end is closed", () => {
    expect(statusLine(en, "abandoned", "Practice 1")).toBe("This attempt was abandoned.");
    expect(statusLine(en, "closed", "Practice 1")).toBe("This attempt is closed.");
  });

  it("offers the way back to Dashboard only once the attempt ended (abandoned, closed, or graded without a Result)", () => {
    for (const status of ["abandoned", "closed", "graded"] as const) expect(isEnded(status)).toBe(true);
    for (const status of ["open", "received", "grading_failed"] as const) expect(isEnded(status)).toBe(false);
  });

  it("moves to Results only on a graded answer with a resultId (AD-11)", () => {
    const ID = "0b9e0d6c-3f1a-4c2e-9d55-8a7b6c5d4e3f";
    expect(resultPath({ ok: true, data: { status: "graded", elapsedSeconds: 9, resultId: ID } })).toBe(`/results/${ID}`);
    expect(resultPath({ ok: true, data: { status: "graded", resultId: "a/b" } })).toBe("/results/a%2Fb");
    for (const body of [
      { ok: true, data: { status: "graded", resultId: null } },
      { ok: true, data: { status: "graded", resultId: "" } },
      { ok: true, data: { status: "received", resultId: ID } },
      { ok: false, data: { status: "graded", resultId: ID } },
      { ok: false, code: "NOT_FOUND" },
      null,
      "graded",
    ]) {
      expect(resultPath(body)).toBeNull();
    }
  });
});
