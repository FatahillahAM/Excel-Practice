import { describe, expect, it } from "vitest";
import type { GradedAttempt } from "./level-progress";
import { bestScores, fastestRecord, newestRecord, newRecordIds, records } from "./records";

const isNewRecord = (attempts: GradedAttempt[], id: string) => newRecordIds(attempts).has(id);

const START = Date.parse("2026-11-02T01:00:00Z");
let seq = 0;
/** An attempt of `seconds`, received `day` days after 2 Nov. */
function at(itemId: string, seconds: number | null, day: number, score = 85, id = `a${++seq}`): GradedAttempt {
  const started = START + day * 86_400_000;
  return {
    id,
    itemId,
    score,
    startedAt: new Date(started).toISOString(),
    receivedAt: seconds === null ? null : new Date(started + seconds * 1000).toISOString(),
  };
}

describe("records", () => {
  it("first attempt: the record, no badge", () => {
    const first = at("L01-P1", 300, 0);
    expect(records([first]).get("L01-P1")).toMatchObject({ attemptId: first.id, seconds: 300, score: 85, receivedAt: first.receivedAt });
    expect(isNewRecord([first], first.id)).toBe(false);
  });

  it("faster: new record with the badge; Practice again counts", () => {
    const a = at("L01-P1", 300, 0);
    const b = at("L01-P1", 250, 1, 70);
    const c = at("L01-P1", 200, 2, 90);
    expect(records([a, b]).get("L01-P1")).toMatchObject({ attemptId: b.id, seconds: 250, score: 70 });
    // The time counts, the badge waits for a passing score (9.6).
    expect(isNewRecord([a, b], b.id)).toBe(false);
    expect(records([a, b, c]).get("L01-P1")?.seconds).toBe(200);
    expect(isNewRecord([a, b, c], c.id)).toBe(true);
  });

  it.each([
    ["tie", 250],
    ["slower", 280],
  ])("%s: record stays, no badge", (_name, seconds) => {
    const a = at("L01-P1", 300, 0);
    const b = at("L01-P1", 250, 1);
    const c = at("L01-P1", seconds, 2);
    expect(records([a, b, c]).get("L01-P1")?.attemptId).toBe(b.id);
    expect(isNewRecord([a, b, c], c.id)).toBe(false);
  });

  it("needs a score of 80, and beats earlier attempts of any score", () => {
    const failed = at("L01-P1", 100, 0, 20);
    const slower = at("L01-P1", 150, 1, 100);
    const at79 = at("L01-P1", 90, 2, 79);
    const at80 = at("L01-P1", 80, 3, 80);
    expect([...newRecordIds([at80, failed, at79, slower])]).toEqual([at80.id]);
  });

  it("must beat every earlier attempt, not only the previous one", () => {
    const a = at("L01-P1", 200, 0);
    const b = at("L01-P1", 300, 1);
    const c = at("L01-P1", 250, 2);
    expect(isNewRecord([a, b, c], c.id)).toBe(false);
  });

  it("practice and Test are separate; a failed Test counts", () => {
    const p = at("L01-P1", 300, 0);
    const t = at("L01-T", 180, 1, 60);
    const map = records([p, t]);
    expect(map.size).toBe(2);
    expect(map.get("L01-T")).toMatchObject({ seconds: 180, score: 60 });
    expect(isNewRecord([p, t], t.id)).toBe(false);
  });

  it("an old Results shows the badge as it was then (input order does not matter)", () => {
    const a = at("L01-P1", 300, 0);
    const b = at("L01-P1", 250, 1);
    expect(isNewRecord([b, a], a.id)).toBe(false);
    expect(isNewRecord([b, a], b.id)).toBe(true);
  });

  it("same received_at: id breaks the tie", () => {
    const a = at("L01-P1", 300, 0, 85, "x1");
    const b = { ...at("L01-P1", 250, 0, 85, "x2"), receivedAt: a.receivedAt, startedAt: new Date(Date.parse(a.receivedAt!) - 250_000).toISOString() };
    expect(isNewRecord([b, a], "x2")).toBe(true);
    expect(isNewRecord([b, a], "x1")).toBe(false);
  });

  it("ignores attempts without a time; unknown ids are no record", () => {
    const open = at("L01-P1", null, 0);
    const bad = { ...at("L01-P2", 100, 0), startedAt: "nope" };
    expect(records([open, bad]).size).toBe(0);
    expect(isNewRecord([open], open.id)).toBe(false);
    expect(isNewRecord([], "missing")).toBe(false);
  });

  it("empty: no records", () => {
    expect(records([]).size).toBe(0);
  });
});

describe("newestRecord", () => {
  const newest = (attempts: GradedAttempt[]) => newestRecord(records(attempts), attempts);

  it("the record set last, with the best time of that item before it", () => {
    const list = [at("L01-P1", 300, 0), at("L01-P1", 280, 1), at("L01-P2", 100, 2), at("L01-P1", 250, 3), at("L01-P2", 120, 4)];
    expect(newest(list)).toMatchObject({ record: { itemId: "L01-P1", seconds: 250 }, previousSeconds: 280 });
    expect(newest([...list].reverse())).toMatchObject({ record: { itemId: "L01-P1", seconds: 250 }, previousSeconds: 280 });
  });

  it("a first attempt has nothing before it; none without records", () => {
    expect(newest([at("L01-P1", 300, 0), at("L01-P2", 400, 1)])).toMatchObject({ record: { itemId: "L01-P2" }, previousSeconds: null });
    expect(newest([])).toBeNull();
  });
});

describe("fastestRecord", () => {
  it("the shortest time of any score; the earlier attempt on a tie; null for none", () => {
    const list = [at("L01-P2", 200, 2, 90), at("L01-P1", 200, 1, 40), at("L01-P3", 300, 0)];
    expect(fastestRecord([...records(list).values()])).toMatchObject({ itemId: "L01-P1" });
    expect(fastestRecord([...records([...list].reverse()).values()])).toMatchObject({ itemId: "L01-P1" });
    expect(fastestRecord([])).toBeNull();
  });
});

describe("bestScores", () => {
  it("keeps the highest score per item, timed or not", () => {
    const a = (id: string, itemId: string, score: number, receivedAt: string | null): GradedAttempt => ({
      id,
      itemId,
      score,
      startedAt: "2026-11-02T01:00:00Z",
      receivedAt,
    });
    const best = bestScores([a("1", "L01-P1", 70, "2026-11-02T01:10:00Z"), a("2", "L01-P1", 95, null), a("3", "L01-T", 40, null)]);
    expect([...best]).toEqual([
      ["L01-P1", 95],
      ["L01-T", 40],
    ]);
  });
});

describe("records: the Ujian Akhir (R6, 7.5)", () => {
  it("UA attempts hold their own record, failed ones too, and get New record like any item", () => {
    const pass = at("UA", 3000, 0, 95);
    const failFaster = at("UA", 2400, 1, 60);
    const slower = at("UA", 3300, 2, 100);
    const practice = at("L01-P1", 100, 0);
    const all = [pass, failFaster, slower, practice];
    expect(records(all).get("UA")).toMatchObject({ attemptId: failFaster.id, seconds: 2400, score: 60 });
    expect(records(all).get("L01-P1")).toMatchObject({ attemptId: practice.id });
    expect(isNewRecord(all, failFaster.id)).toBe(false);
    expect(isNewRecord(all, slower.id)).toBe(false);
    expect(bestScores(all).get("UA")).toBe(100);
  });
});
