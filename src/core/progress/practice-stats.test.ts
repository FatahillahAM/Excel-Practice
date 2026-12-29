import { describe, expect, it } from "vitest";
import { averageScore, practicesDone, practiceStats, practiceTime, type StatAttempt } from "./practice-stats";

const JAKARTA = "Asia/Jakarta"; // UTC+7, no DST
const NEW_YORK = "America/New_York"; // DST

let n = 0;
/** An attempt received at `receivedAt` after `minutes` of work. */
const at = (receivedAt: string | null, over: Partial<StatAttempt> & { minutes?: number } = {}): StatAttempt => {
  const { minutes = 10, ...rest } = over;
  n += 1;
  return {
    id: `a${String(n).padStart(4, "0")}`,
    itemId: "L01-P1",
    score: 80,
    startedAt: receivedAt === null || Number.isNaN(Date.parse(receivedAt)) ? "2026-11-19T00:00:00Z" : new Date(Date.parse(receivedAt) - minutes * 60_000).toISOString(),
    receivedAt,
    ...rest,
  };
};
const jkt = (date: string, time = "12:00:00") => `${date}T${time}+07:00`;
const scored = (scores: unknown[]) => scores.map((score, i) => at(new Date(Date.UTC(2026, 10, 1, i)).toISOString(), { score }));

describe("averageScore", () => {
  it("no attempts: no average, no delta", () => {
    expect(averageScore([])).toEqual({ average: null, scores: [], delta: null });
  });

  it("fewer than 10: the average of what there is, rounded, without a delta", () => {
    expect(averageScore(scored([80, 85, 91]))).toEqual({ average: 85, scores: [80, 85, 91], delta: null });
  });

  it("leaves out missing and invalid scores; 0 and 100 are valid", () => {
    expect(averageScore(scored([null, undefined, "90", 90.5, -1, 101, 0, 100]))).toEqual({ average: 50, scores: [0, 100], delta: null });
    expect(averageScore(scored([null, null])).average).toBeNull();
  });

  it("only the last 10 count; the delta needs the full 10 before them", () => {
    expect(averageScore(scored([...Array(9).fill(0), ...Array(10).fill(90)]))).toMatchObject({ average: 90, delta: null });
    expect(averageScore(scored([0, ...Array(10).fill(85), ...Array(10).fill(88)]))).toMatchObject({ average: 88, delta: 3 });
    expect(averageScore(scored([...Array(10).fill(90), ...Array(10).fill(80)])).delta).toBe(-10);
    expect(averageScore(scored(Array(20).fill(90))).delta).toBe(0);
  });

  it("orders by received_at, then id, whatever the order given", () => {
    const attempts = scored([10, 20, 30]);
    expect(averageScore([attempts[2], attempts[0], attempts[1]]).scores).toEqual([10, 20, 30]);
  });

  it("an attempt without a readable received_at is left out", () => {
    expect(averageScore([at(null, { score: 100 }), at("not a date", { score: 100 }), ...scored([60])]).scores).toEqual([60]);
  });
});

describe("practicesDone", () => {
  it("no attempts: all zero", () => {
    expect(practicesDone([], "2026-11-19", JAKARTA)).toEqual({ total: 0, practices: 0, tests: 0, finalExams: 0, last7Days: 0 });
  });

  it("counts every graded attempt by kind, also without a score", () => {
    const day = jkt("2026-11-01");
    const attempts = [at(day), at(day, { score: null }), at(day, { itemId: "L01-T" }), at(day, { itemId: "UA" })];
    expect(practicesDone(attempts, "2026-11-19", JAKARTA)).toEqual({ total: 4, practices: 2, tests: 1, finalExams: 1, last7Days: 0 });
  });

  it("the last 7 days: today and the 6 before, split at local midnight", () => {
    const attempts = [
      at(jkt("2026-11-12", "23:59:59")), // 7 days back: out
      at(jkt("2026-11-13", "00:00:00")), // first day in
      at(jkt("2026-11-19", "23:59:59")), // today
    ];
    expect(practicesDone(attempts, "2026-11-19", JAKARTA).last7Days).toBe(2);
    // The same instants in UTC: 12 Nov 16:59, 12 Nov 17:00 and 19 Nov 16:59.
    expect(practicesDone(attempts, "2026-11-19", "UTC").last7Days).toBe(1);
  });
});

describe("practiceTime", () => {
  it("no attempts: seven empty days ending today", () => {
    const time = practiceTime([], "2026-11-19", JAKARTA);
    expect(time.seconds).toBe(0);
    expect(time.days.map((day) => day.date)).toEqual(["2026-11-13", "2026-11-14", "2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"]);
    expect(time.days.every((day) => day.seconds === 0)).toBe(true);
  });

  it("each attempt counts at most 60 minutes, a day can hold more", () => {
    const attempts = [at(jkt("2026-11-19"), { minutes: 112 }), at(jkt("2026-11-19", "15:00:00"), { minutes: 60 }), at(jkt("2026-11-18"), { minutes: 18 })];
    const time = practiceTime(attempts, "2026-11-19", JAKARTA);
    expect(time.days.at(-1)).toEqual({ date: "2026-11-19", seconds: 120 * 60 });
    expect(time.days.at(-2)).toEqual({ date: "2026-11-18", seconds: 18 * 60 });
    expect(time.seconds).toBe(138 * 60);
  });

  it("an attempt over midnight belongs to the day its file was received; a missing score still counts", () => {
    const time = practiceTime([at(jkt("2026-11-19", "00:05:00"), { minutes: 30, score: null })], "2026-11-19", JAKARTA);
    expect(time.days.at(-1)!.seconds).toBe(30 * 60);
    expect(time.days.at(-2)!.seconds).toBe(0);
  });

  it("ignores attempts without a usable time and those outside the 7 days", () => {
    const attempts = [at(null), at(jkt("2026-11-19"), { startedAt: jkt("2026-11-20") }), at(jkt("2026-11-12")), at(jkt("2026-11-20"))];
    expect(practiceTime(attempts, "2026-11-19", JAKARTA).seconds).toBe(0);
  });

  it("DST: the 23- and 25-hour days in New York keep their own dates", () => {
    // 8 March 2026: 02:00 EST → 03:00 EDT. 1 November 2026: 02:00 EDT → 01:00 EST.
    const spring = practiceTime([at("2026-03-08T04:59:00Z"), at("2026-03-08T05:00:00Z"), at("2026-03-09T03:59:00Z"), at("2026-03-09T04:00:00Z")], "2026-03-09", NEW_YORK);
    expect(spring.days.slice(-3)).toEqual([
      { date: "2026-03-07", seconds: 600 },
      { date: "2026-03-08", seconds: 1200 },
      { date: "2026-03-09", seconds: 600 },
    ]);
    const autumn = practiceTime([at("2026-11-01T04:00:00Z"), at("2026-11-02T04:59:00Z"), at("2026-11-02T05:00:00Z")], "2026-11-02", NEW_YORK);
    expect(autumn.days.slice(-2)).toEqual([
      { date: "2026-11-01", seconds: 1200 },
      { date: "2026-11-02", seconds: 600 },
    ]);
  });
});

describe("practiceStats", () => {
  it("takes today from now in the zone", () => {
    const attempts = [at("2026-11-18T18:00:00Z")]; // 19 Nov 01:00 in Jakarta
    const now = new Date("2026-11-18T19:00:00Z");
    expect(practiceStats({ attempts, now, zone: JAKARTA }).time.days.at(-1)).toEqual({ date: "2026-11-19", seconds: 600 });
    expect(practiceStats({ attempts, now, zone: "UTC" }).time.days.at(-1)).toEqual({ date: "2026-11-18", seconds: 600 });
    expect(() => practiceStats({ attempts, now, zone: "Mars/Olympus" })).toThrow(RangeError);
  });
});
