import { describe, expect, it } from "vitest";
import type { HistoryAttempt } from "@/core/progress";
import type { Messages } from "@/messages";
import { en } from "@/messages/en";
import { id } from "@/messages/id";
import { toHistoryRows } from "./history-rows";

const attempt = (id: string, extra: Partial<HistoryAttempt> = {}): HistoryAttempt => ({
  id,
  itemId: "L01-P1",
  status: "graded",
  score: 85,
  hintsUsed: 0,
  startedAt: "2026-12-29T01:00:00Z",
  receivedAt: "2026-12-29T01:06:48Z",
  deadlineAt: null,
  ...extra,
});
const NOW = new Date("2026-12-29T03:00:00Z"); // 10:00 in Jakarta
const rowsOf = (attempts: HistoryAttempt[], timeZone = "Asia/Jakarta", t: Messages = en) => toHistoryRows(t, attempts, { now: NOW, timeZone });

describe("toHistoryRows", () => {
  it("formats every field", () => {
    expect(rowsOf([attempt("a", { hintsUsed: 1 })])).toEqual([
      {
        id: "a",
        href: "/history/a",
        kind: "practice",
        day: "2026-12-29",
        dayLabel: "Today",
        label: "Level 1 · Practice 1",
        levelName: "Foundations",
        clock: "08:06",
        score: 85,
        time: "06:48",
        newRecord: false,
        passed: false,
        hints: 1,
        accessibleName: "Level 1 · Practice 1, Foundations, Today 08:06, score 85/100, time 06:48, 1 hint",
      },
    ]);
  });

  it("sorts and groups by the local day of received_at, not of started_at", () => {
    const rows = rowsOf([
      // Received 00:05 on 29 Dec in Jakarta, started the evening before.
      attempt("late", { startedAt: "2026-12-28T16:40:00Z", receivedAt: "2026-12-28T17:05:00Z" }),
      attempt("eve", { startedAt: "2026-12-28T16:50:00Z", receivedAt: "2026-12-28T16:55:00Z" }),
      attempt("old", { startedAt: "2026-12-26T14:00:00Z", receivedAt: "2026-12-26T14:12:00Z" }),
    ]);
    expect(rows.map((r) => [r.id, r.day, r.dayLabel, r.clock])).toEqual([
      ["late", "2026-12-29", "Today", "00:05"],
      ["eve", "2026-12-28", "Yesterday", "23:55"],
      ["old", "2026-12-26", "Saturday, 26 Dec 2026", "21:12"],
    ]);
  });

  it("in Indonesian", () => {
    const [today, , old] = rowsOf([attempt("a", { hintsUsed: 1 }), attempt("eve", { receivedAt: "2026-12-28T16:55:00Z" }), attempt("old", { receivedAt: "2026-12-26T14:12:00Z" })], "Asia/Jakarta", id);
    expect(today).toMatchObject({ label: "Level 1 · Latihan 1", levelName: "Fondasi", dayLabel: "Hari ini" });
    expect(today.accessibleName).toBe("Level 1 · Latihan 1, Fondasi, Hari ini 08:06, skor 85/100, waktu 06:48, 1 petunjuk");
    expect(old.dayLabel).toBe("Sabtu, 26 Des 2026");
  });

  it("follows the profile's zone; an unknown one falls back to Jakarta", () => {
    const at = [attempt("a", { receivedAt: "2026-12-28T16:30:00Z", startedAt: "2026-12-28T16:20:00Z" })];
    expect(rowsOf(at, "Asia/Makassar")[0]).toMatchObject({ day: "2026-12-29", clock: "00:30" });
    expect(rowsOf(at, "Mars/Base")[0]).toMatchObject({ day: "2026-12-28", clock: "23:30" });
  });

  it("without received_at: the start, and — for the time; an item outside the registry keeps its id and kind", () => {
    const [row] = rowsOf([attempt("a", { itemId: "L99-T", status: "closed", receivedAt: null })]);
    expect(row).toMatchObject({ label: "L99-T", levelName: null, kind: "test", clock: "08:00", time: "—", passed: false });
    expect(row.accessibleName).toBe("L99-T, Today 08:00, score 85/100, time —");
  });

  it("marks a passed Test and a passed Final Exam", () => {
    const rows = rowsOf([
      attempt("ua", { itemId: "UA", score: 95, receivedAt: "2026-12-29T01:20:00Z" }),
      attempt("t80", { itemId: "L01-T", score: 80, receivedAt: "2026-12-29T01:15:00Z" }),
      attempt("t79", { itemId: "L02-T", score: 79, receivedAt: "2026-12-29T01:10:00Z" }),
    ]);
    expect(rows.map((r) => [r.label, r.kind, r.passed])).toEqual([
      ["Final Exam", "final", true],
      ["Level 1 · Test", "test", true],
      ["Level 2 · Test", "test", false],
    ]);
    expect(rows[1].accessibleName).toContain(", passed");
  });

  it("marks a new record from 80, against every earlier attempt", () => {
    const rows = rowsOf([
      attempt("first", { score: 0, startedAt: "2026-12-20T01:00:00Z", receivedAt: "2026-12-20T01:02:50Z" }),
      attempt("fastFail", { score: 45, startedAt: "2026-12-21T01:00:00Z", receivedAt: "2026-12-21T01:01:30Z" }),
      attempt("record", { score: 100, startedAt: "2026-12-22T01:00:00Z", receivedAt: "2026-12-22T01:01:08Z" }),
    ]);
    expect(rows.map((r) => [r.id, r.newRecord])).toEqual([
      ["record", true],
      ["fastFail", false],
      ["first", false],
    ]);
  });

  it("leaves out other statuses", () => {
    expect(rowsOf([attempt("r", { status: "received" }), attempt("ok")]).map((r) => r.id)).toEqual(["ok"]);
  });
});
