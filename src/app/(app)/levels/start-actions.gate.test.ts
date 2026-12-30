import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The Start gate (CAP-9) on fixture Levels 1–4 (the registry has no Test
 * content until epic 5): refused items create nothing; done items start again
 * as Practice again through the same path.
 */
const mocks = vi.hoisted(() => ({
  createAttempt: vi.fn(),
  listProgressAttempts: vi.fn(),
  nthLatestStart: vi.fn(async () => ({ ok: true, value: null })),
  generateExamWorkbook: vi.fn(),
  writeSnapshot: vi.fn(),
  registry: null as null | import("@/core/content/level-module").LevelModule[],
}));
const SUPABASE = { session: true };
const ID = "0b9e0d6c-3f1a-4c2e-9d55-8a7b6c5d4e3f";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ origin: "https://example.test" }) }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  },
}));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: async () => ({ id: "user-1", email: null }) }));
vi.mock("@/adapters/supabase/server", () => ({ createClient: async () => SUPABASE }));
vi.mock("@/adapters/supabase/profiles", () => ({
  readTimeZone: async () => ({ ok: true, timeZone: "Asia/Jakarta" }),
  ensureProfile: async () => "exists",
}));
vi.mock("@/adapters/supabase/attempts", () => ({
  createAttempt: mocks.createAttempt,
  deleteOpenAttempt: async () => true,
  findOpenAttempt: async () => ({ ok: true, value: null }),
  listProgressAttempts: mocks.listProgressAttempts,
  nthLatestStart: mocks.nthLatestStart,
  uploadGeneratedFile: async () => true,
  writeSnapshot: mocks.writeSnapshot,
}));
vi.mock("@/adapters/supabase/service", () => ({ createServiceClient: () => ({ service: true }) }));
vi.mock("@/adapters/workbook/generate", () => ({ generateExamWorkbook: mocks.generateExamWorkbook }));
vi.mock("@/content/levels", async () => {
  const { FIXTURE_LEVELS } = await import("@/core/content/__fixtures__/levels");
  mocks.registry = [...FIXTURE_LEVELS];
  return {
    // Mutated in place per test (`setRegistry`), so the action reads the current list.
    levels: mocks.registry,
    findItem: (itemId: string) => {
      for (const level of mocks.registry!) {
        const item = level.items.find((candidate) => candidate.id === itemId);
        if (item) return { level, item };
      }
      return null;
    },
  };
});

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import type { LevelModule } from "@/core/content/level-module";
import { SCORE_79, SCORE_80 } from "@/core/grading/__fixtures__/results";
import { startAttempt } from "./start-actions";

const graded = (itemId: string, result: unknown, i = 0) => ({
  id: `a-${itemId}-${i}`,
  itemId,
  result,
  startedAt: "2026-11-02T01:00:00Z",
  receivedAt: "2026-11-02T01:10:00Z",
});
const fivePractices = (level = 1) => [1, 2, 3, 4, 5].map((n) => graded(`L0${level}-P${n}`, SCORE_79));

async function start(itemId: string) {
  const data = new FormData();
  data.set("itemId", itemId);
  data.set("timeZone", "Asia/Jakarta");
  try {
    return await startAttempt({ status: "idle" }, data);
  } catch (error) {
    return { redirected: (error as { url?: string }).url };
  }
}

function setRegistry(modules: readonly LevelModule[]) {
  mocks.registry!.splice(0, mocks.registry!.length, ...modules);
}

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  setRegistry(FIXTURE_LEVELS);
  mocks.createAttempt.mockResolvedValue({ ok: true, id: ID });
  mocks.generateExamWorkbook.mockResolvedValue({ bytes: new Uint8Array([1]), templateVersion: 1 });
  mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [] });
  mocks.writeSnapshot.mockResolvedValue(true);
  vi.spyOn(console, "log").mockImplementation(() => {});
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  mocks.createAttempt.mockReset();
  mocks.generateExamWorkbook.mockReset();
  mocks.listProgressAttempts.mockReset();
  mocks.writeSnapshot.mockReset();
});

describe("startAttempt gate", () => {
  it("refuses a locked Test (4 practices) with a typed reason and creates nothing", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: fivePractices().slice(0, 4) });
    expect(await start("L01-T")).toEqual({ status: "refused", reason: "test_locked", toGo: 1 });
    expect(mocks.generateExamWorkbook).not.toHaveBeenCalled();
    expect(mocks.createAttempt).not.toHaveBeenCalled();
    expect(errors.mock.calls.map((c: unknown[]) => JSON.parse(String(c[0])))).toEqual([
      { event: "attempt.start_refused", itemId: "L01-T", reason: "test_locked" },
    ]);
  });

  it("starts the Test after 5 practices", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: fivePractices() });
    expect(await start("L01-T")).toEqual({ redirected: `/exam/${ID}?download=1` });
    expect(mocks.createAttempt).toHaveBeenCalledWith(SUPABASE, expect.objectContaining({ itemId: "L01-T" }));
  });

  it("refuses a practice of a locked level", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [...fivePractices(), graded("L01-T", SCORE_79)] });
    expect(await start("L02-P1")).toEqual({ status: "refused", reason: "level_locked" });
    expect(mocks.createAttempt).not.toHaveBeenCalled();
  });

  it("opens Level 2 once Test 1 scores 80", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [...fivePractices(), graded("L01-T", SCORE_80)] });
    expect(await start("L02-P1")).toEqual({ redirected: `/exam/${ID}?download=1` });
  });

  it("retakes a failed Test at once", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [...fivePractices(), graded("L01-T", SCORE_79)] });
    expect(await start("L01-T")).toEqual({ redirected: `/exam/${ID}?download=1` });
  });

  it("L1 passed with a registry lacking L2: L02-P1 refused as Under Construction", async () => {
    setRegistry([FIXTURE_LEVELS[0]]);
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [...fivePractices(), graded("L01-T", SCORE_80)] });
    expect(await start("L02-P1")).toEqual({ status: "refused", reason: "under_construction" });
    expect(mocks.createAttempt).not.toHaveBeenCalled();
  });

  it("L4 passed: L05-P1 refused without a Level 5 module, started with one (6.2)", async () => {
    const value = [1, 2, 3, 4].flatMap((n) => [...fivePractices(n), graded(`L0${n}-T`, SCORE_80)]);
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value });
    expect(await start("L05-P1")).toEqual({ status: "refused", reason: "under_construction" });
    expect(mocks.createAttempt).not.toHaveBeenCalled();
    setRegistry([...FIXTURE_LEVELS, fixtureLevel(5)]);
    expect(await start("L05-P1")).toEqual({ redirected: `/exam/${ID}?download=1` });
  });

  it("a crafted L01-P5 on a new account is refused (practice order)", async () => {
    expect(await start("L01-P5")).toEqual({ status: "refused", reason: "practice_locked" });
    expect(mocks.generateExamWorkbook).not.toHaveBeenCalled();
    expect(mocks.createAttempt).not.toHaveBeenCalled();
  });

  it("starts a done practice again (Practice again) through the same path", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [graded("L01-P1", SCORE_80)] });
    expect(await start("L01-P1")).toEqual({ redirected: `/exam/${ID}?download=1` });
    expect(mocks.createAttempt).toHaveBeenCalledWith(SUPABASE, expect.objectContaining({ itemId: "L01-P1" }));
  });
});

// The real Level 1 (P1 + L01-T, 5.1): the registry has only P1, so the Test stays locked.
describe("startAttempt gate on the real L01-T", () => {
  beforeEach(async () => {
    const { fondasi } = await vi.importActual<typeof import("@/content/levels/01-fondasi")>("@/content/levels/01-fondasi");
    setRegistry([fondasi]);
  });

  it("new account: L01-T refused, 5 to go; after P1, still refused with 4 to go", async () => {
    expect(await start("L01-T")).toEqual({ status: "refused", reason: "test_locked", toGo: 5 });
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [graded("L01-P1", SCORE_80)] });
    expect(await start("L01-T")).toEqual({ status: "refused", reason: "test_locked", toGo: 4 });
    expect(mocks.createAttempt).not.toHaveBeenCalled();
  });

  it("P1 played again many times still counts once: 4 to go", async () => {
    const value = [0, 1, 2, 3, 4].map((i) => graded("L01-P1", SCORE_79, i));
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value });
    expect(await start("L01-T")).toEqual({ status: "refused", reason: "test_locked", toGo: 4 });
  });
});

// The final exam (7.4): UA opens once Test L09 is passed (fixture Levels 1–9 here).
describe("startAttempt gate on the final exam (UA)", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const pad = (n: number) => String(n).padStart(2, "0");
  const passedUpTo = (last: number, testScore = SCORE_80) =>
    NINE.filter((n) => n <= last).flatMap((n) => [
      ...[1, 2, 3, 4, 5].map((p) => graded(`L${pad(n)}-P${p}`, SCORE_79)),
      graded(`L${pad(n)}-T`, n === last ? testScore : SCORE_80),
    ]);
  beforeEach(() => setRegistry(NINE.map((n) => fixtureLevel(n))));

  it("refuses UA before Test L09 is passed (new account, Level 9 open but not passed, L09-T at 79) and creates nothing", async () => {
    expect(await start("UA")).toEqual({ status: "refused", reason: "level_locked" });
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: passedUpTo(8) });
    expect(await start("UA")).toEqual({ status: "refused", reason: "level_locked" });
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: passedUpTo(9, SCORE_79) });
    expect(await start("UA")).toEqual({ status: "refused", reason: "level_locked" });
    expect(mocks.generateExamWorkbook).not.toHaveBeenCalled();
    expect(mocks.createAttempt).not.toHaveBeenCalled();
    expect(errors.mock.calls.map((c: unknown[]) => JSON.parse(String(c[0])))).toEqual(
      Array.from({ length: 3 }, () => ({ event: "attempt.start_refused", itemId: "UA", reason: "level_locked" })),
    );
  });

  it("starts UA once Test L09 is passed: its data sheets added, hint quota 0 and 60 minutes in the snapshot, WHE_DeadlineUtc from the database", async () => {
    const deadline = "2026-12-24T17:00:00+00:00";
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: passedUpTo(9) });
    mocks.createAttempt.mockResolvedValue({ ok: true, id: ID, deadlineAt: deadline });
    mocks.generateExamWorkbook.mockResolvedValue({ bytes: new Uint8Array([1]), templateVersion: 2 });
    expect(await start("UA")).toEqual({ redirected: `/exam/${ID}?download=1` });
    expect(mocks.createAttempt).toHaveBeenCalledWith(SUPABASE, expect.objectContaining({ itemId: "UA", templateVersion: 2 }));
    const calls = mocks.generateExamWorkbook.mock.calls.map((call: unknown[]) => call[0] as Record<string, unknown>);
    expect(calls).toHaveLength(2);
    for (const call of calls) expect(call.addSheets).toEqual(["Produksi", "Downtime", "Master Mesin"]);
    expect(calls[0].deadlineUtc).toBeUndefined();
    expect(calls[1].deadlineUtc).toBe(deadline);
    const cells = calls[1].cells as Record<string, Record<string, unknown>>;
    expect(Object.keys(cells)).toEqual(["Instructions", "Data", "Produksi", "Downtime", "Master Mesin"]);
    const snapshot = mocks.writeSnapshot.mock.calls[0].at(-1) as { hintQuota: number; timeLimitS: number; contentVersion: number; questions: { hints: string[]; points: number }[] };
    expect(snapshot).toMatchObject({ hintQuota: 0, timeLimitS: 3600, contentVersion: 1 });
    expect(snapshot.questions.map((q) => q.points)).toEqual([15, 10, 15, 20, 10, 10, 10, 5, 5]);
    expect(snapshot.questions.every((q) => q.hints.length === 0)).toBe(true);
  });
});
