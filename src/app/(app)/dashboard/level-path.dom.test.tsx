// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getSessionUser: vi.fn(), listProgressAttempts: vi.fn(), listFinalExamAttempts: vi.fn() }));
vi.mock("next/navigation", () => ({ unstable_rethrow: () => {} }));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: mocks.getSessionUser }));
vi.mock("@/adapters/supabase/server", () => ({ createClient: async () => ({ session: true }) }));
vi.mock("@/adapters/supabase/attempts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/adapters/supabase/attempts")>()),
  listProgressAttempts: mocks.listProgressAttempts,
  listFinalExamAttempts: mocks.listFinalExamAttempts,
}));

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import type { LevelModule } from "@/core/content/level-module";
import { PRACTICE_85, SCORE_79, TEST_72, TEST_88 } from "@/core/grading/__fixtures__/results";
import { levelProgress, toGradedAttempts } from "@/core/progress";
import { shellMessages } from "@/messages/id";
import { comingSoonLine } from "../levels/level-panel";

const V1_END_LINE = comingSoonLine(4);
import { BLOCKED_MESSAGE } from "../levels/start-lock";
import { LevelPath, LevelPathSkeleton, LevelPathView } from "./level-path";

const row = (id: string, itemId: string, result: unknown) => ({
  id,
  itemId,
  result,
  startedAt: "2026-11-02T01:00:00+00:00",
  receivedAt: "2026-11-02T01:10:00+00:00",
});

async function show() {
  return render((await LevelPath()) as ReactElement);
}
const nodes = () => within(screen.getByRole("navigation", { name: "Level path" })).getAllByRole("listitem");
const states = () => nodes().map((li) => li.getAttribute("data-state"));
const logged = () => vi.mocked(console.error).mock.calls.map((c) => JSON.parse(c[0] as string));

beforeEach(() => {
  mocks.getSessionUser.mockResolvedValue({ id: "user-1", email: null });
  mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [] });
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  mocks.getSessionUser.mockReset();
  mocks.listProgressAttempts.mockReset();
  mocks.listFinalExamAttempts.mockReset();
});

describe("Level Path", () => {
  it("empty: Level 1 → Ujian Akhir, Level 1 active with 0/5, Levels 2–9 locked, Ujian Akhir locked", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [] });
    await show();
    expect(mocks.listProgressAttempts).toHaveBeenCalledWith({ session: true }, "user-1");
    const items = nodes();
    expect(items).toHaveLength(10);
    expect(items[0].textContent).toContain("Level 1");
    expect(items[0].textContent).toContain("Fondasi");
    expect(items[9].textContent).toContain("Ujian Akhir");
    expect(states()).toEqual(["active", "locked", "locked", "locked", "locked", "locked", "locked", "locked", "locked", "locked"]);
    expect(items[0].getAttribute("aria-current")).toBe("step");
    expect(items.filter((li) => li.hasAttribute("aria-current"))).toHaveLength(1);
    expect(items[0].textContent).toContain("0/5 practices done");
    expect(items[0].querySelectorAll("[data-pip]")).toHaveLength(5);
    expect(items[2].textContent).toContain("Locked");
    expect(items[3].textContent).toContain("Locked");
    expect(items[4].textContent).toContain("Locked");
    expect(items[5].textContent).toContain("Locked");
    expect(items[6].textContent).toContain("Locked");
    expect(items[7].textContent).toContain("Locked");
    expect(items[8].textContent).toContain("Locked");
    expect(items[9].textContent).toContain("Locked");
    expect(within(items[9]).queryByRole("button", { name: /Start/ })).toBeNull();
  });

  it("one practice graded (repeated): 1/5 with one done pip; the Test failing (72) keeps Level 1 active", async () => {
    mocks.listProgressAttempts.mockResolvedValue({
      ok: true,
      value: [row("a", "L01-P1", PRACTICE_85), row("b", "L01-P1", PRACTICE_85), row("t", "L01-T", TEST_72)],
    });
    await show();
    expect(nodes()[0].textContent).toContain("1/5 practices done");
    expect(nodes()[0].querySelectorAll('[data-pip="done"]')).toHaveLength(1);
    expect(states()[0]).toBe("active");
  });

  it("an invalid Result is not counted, the rest shows, and it is logged", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [row("bad", "L01-P1", { version: 9 })] });
    await show();
    expect(nodes()[0].textContent).toContain("0/5 practices done");
    expect(logged()).toEqual([{ event: "progress.result_invalid", attemptId: "bad" }]);
  });

  it("passed / active / locked: a passed Test opens the next level", () => {
    const l2 = { id: "02-x", number: 2, name: "Logika", phase: "v1", items: [{ id: "L02-P1", kind: "practice", number: 1 }, { id: "L02-T", kind: "test", number: 6 }] };
    const l1 = { ...l2, id: "01-x", number: 1, name: "Fondasi", items: [{ id: "L01-P1", kind: "practice", number: 1 }, { id: "L01-T", kind: "test", number: 6 }] };
    const l3 = { ...l2, id: "03-x", number: 3, name: "Hitung bersyarat", items: [{ id: "L03-T", kind: "test", number: 6 }] };
    const modules = [l1, l2, l3] as unknown as LevelModule[];
    render(<LevelPathView progress={levelProgress(toGradedAttempts([row("t", "L01-T", TEST_88)]), modules)} modules={modules} />);
    expect(states().slice(0, 4)).toEqual(["passed", "active", "locked", "under_construction"]);
    expect(nodes()[0].textContent).toContain("Passed");
    expect(nodes()[0].textContent).not.toContain("practices done");
    expect(nodes()[1].getAttribute("aria-current")).toBe("step");
    expect(nodes()[1].textContent).toContain("0/5 practices done");
    expect(nodes()[2].textContent).toContain("Locked");
  });

  it("a failed read: the first-load message with Try again instead of the path", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: false });
    await show();
    expect(screen.getByRole("alert").textContent).toContain(shellMessages.firstLoadFailed);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/dashboard");
    expect(screen.queryByRole("navigation", { name: "Level path" })).toBeNull();
  });

  it("a throw is a failed read too, logged", async () => {
    mocks.getSessionUser.mockRejectedValue(new TypeError("net"));
    await show();
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(logged()).toEqual([{ event: "progress.load_failed", name: "TypeError" }]);
  });

  it("the skeleton is hidden and shaped like the path", () => {
    const { container } = render(<LevelPathSkeleton />);
    const skeleton = container.querySelector('[data-slot="level-path-skeleton"]')!;
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    expect(skeleton.children).toHaveLength(10);
  });
});

describe("Level Callout (fixture Levels 1–4)", () => {
  const practices = (level: number, count = 5) =>
    Array.from({ length: count }, (_, i) => row(`p${level}${i}`, `L0${level}-P${i + 1}`, PRACTICE_85));
  const view = (rows: ReturnType<typeof row>[], startLock?: { reason: string }) =>
    render(<LevelPathView progress={levelProgress(toGradedAttempts(rows), FIXTURE_LEVELS)} modules={FIXTURE_LEVELS} startLock={startLock} />);
  const real = (name: string) => within(nodes()[0]).queryAllByRole("button", { name }).filter((b) => b.closest("form"));

  it("Primary Button follows the gate: Start Practice N, Start Test, Try the Test again", () => {
    const { unmount } = view(practices(1, 2));
    expect(real("Start Practice 3")).toHaveLength(1);
    unmount();
    const second = view(practices(1));
    expect(real("Start Test")).toHaveLength(1);
    second.unmount();
    view([...practices(1), row("t", "L01-T", SCORE_79)]);
    expect(real("Try the Test again")).toHaveLength(1);
  });

  it("an attempt in progress disables the callout's Start with its reason", () => {
    view(practices(1, 2), { reason: BLOCKED_MESSAGE });
    expect(real("Start Practice 3")[0].getAttribute("aria-disabled")).toBe("true");
    expect(nodes()[0].textContent).toContain(BLOCKED_MESSAGE);
  });

  it("all four Tests passed: Level 4 complete — Level 5 is coming soon, nothing new unlocks", () => {
    view([1, 2, 3, 4].flatMap((n) => [...practices(n), row(`t${n}`, `L0${n}-T`, TEST_88)]));
    expect(states()).toEqual(["passed", "passed", "passed", "passed", ...Array(5).fill("under_construction"), "locked"]);
    expect(nodes().some((li) => li.hasAttribute("aria-current"))).toBe(false);
    expect(nodes()[3].textContent).toContain(V1_END_LINE);
    expect(within(nodes()[3]).getByRole("link", { name: "Practice again" }).getAttribute("href")).toBe("/levels");
    expect(screen.getAllByText(V1_END_LINE)).toHaveLength(1);
  });
});

// The Ujian Akhir row (7.4): locked until Test L09 is passed, then the current step with "Start Ujian Akhir".
describe("Level Path: the Ujian Akhir row (fixture Levels 1–9)", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const passed = (levels: number[]) =>
    levels.flatMap((n) => [...Array.from({ length: 5 }, (_, i) => row(`p${n}${i}`, `L0${n}-P${i + 1}`, PRACTICE_85)), row(`t${n}`, `L0${n}-T`, TEST_88)]);
  const view = (rows: ReturnType<typeof row>[], finalExamUnderConstruction = false) =>
    render(<LevelPathView progress={levelProgress(toGradedAttempts(rows), NINE)} modules={NINE} finalExamUnderConstruction={finalExamUnderConstruction} />);
  const startUa = () => within(nodes()[9]).queryAllByRole("button", { name: "Start Ujian Akhir" }).filter((b) => b.closest("form"));

  it("Level 9 active: the Ujian Akhir row is locked, without Start", () => {
    view(passed([1, 2, 3, 4, 5, 6, 7, 8]));
    expect(states()).toEqual([...Array(8).fill("passed"), "active", "locked"]);
    expect(startUa()).toHaveLength(0);
    expect(nodes()[9].hasAttribute("aria-current")).toBe(false);
  });

  it("Test L09 passed: the Ujian Akhir row is active, the current step, with Start Ujian Akhir; Level 9 says it is open", () => {
    view(passed([1, 2, 3, 4, 5, 6, 7, 8, 9]));
    expect(states()).toEqual([...Array(9).fill("passed"), "active"]);
    expect(nodes()[9].getAttribute("aria-current")).toBe("step");
    expect(nodes().filter((li) => li.hasAttribute("aria-current"))).toHaveLength(1);
    expect(startUa()).toHaveLength(1);
    expect(nodes()[8].textContent).toContain("Level 9 complete — Ujian Akhir is open");
  });

  it("an attempt in progress disables Start Ujian Akhir", () => {
    render(
      <LevelPathView progress={levelProgress(toGradedAttempts(passed([1, 2, 3, 4, 5, 6, 7, 8, 9])), NINE)} modules={NINE} finalExamUnderConstruction={false} startLock={{ reason: BLOCKED_MESSAGE }} />,
    );
    expect(startUa()[0].getAttribute("aria-disabled")).toBe("true");
  });

  it("Under Construction while its content is not out: no Start, Level 9 says it is coming soon", () => {
    view(passed([1, 2, 3, 4, 5, 6, 7, 8, 9]), true);
    expect(states()[9]).toBe("under_construction");
    expect(startUa()).toHaveLength(0);
    expect(nodes()[8].textContent).toContain("Level 9 complete — Ujian Akhir is coming soon");
  });
});

// The Ujian Akhir's pass counter and Lulus (7.5).
describe("Level Path: the Ujian Akhir counter and Lulus (fixture Levels 1–9)", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const passed = (levels: number[]) =>
    levels.flatMap((n) => [...Array.from({ length: 5 }, (_, i) => row(`p${n}${i}`, `L0${n}-P${i + 1}`, PRACTICE_85)), row(`t${n}`, `L0${n}-T`, TEST_88)]);
  const ALL = levelProgress(toGradedAttempts(passed([1, 2, 3, 4, 5, 6, 7, 8, 9])), NINE);
  const view = (finalExamStanding: { streak: number; lulus: boolean; lulusAttemptId: string | null } | null, progress = ALL) =>
    render(<LevelPathView progress={progress} modules={NINE} finalExamUnderConstruction={false} finalExamStanding={finalExamStanding} />);
  const ua = () => nodes()[9];
  const count = () => ua().querySelector('[data-slot="final-exam-count"]')?.textContent ?? null;

  it("open: n/5 under the row, the state Active, Start Ujian Akhir", () => {
    view({ streak: 3, lulus: false, lulusAttemptId: null });
    expect(count()).toBe("3/5 passes in a row");
    expect(ua().textContent).toContain("Active");
    expect(ua().textContent).not.toContain("Lulus");
    expect(within(ua()).getAllByRole("button", { name: "Start Ujian Akhir" }).length).toBeGreaterThan(0);
  });

  it("Lulus: the state label says Lulus, the counter stays (reset to 0 after a failure) and Start stays", () => {
    view({ streak: 0, lulus: true, lulusAttemptId: "x" });
    expect(count()).toBe("0/5 passes in a row");
    const label = within(ua()).getByText("Lulus");
    expect(label.getAttribute("lang")).toBe("id");
    expect(ua().textContent).not.toContain("Active");
    // One "Lulus" only: the row's label, no second tag.
    expect(ua().querySelector('[data-slot="lulus-tag"]')).toBeNull();
    expect(ua().getAttribute("data-state")).toBe("active");
    expect(within(ua()).getAllByRole("button", { name: "Start Ujian Akhir" }).length).toBeGreaterThan(0);
  });

  it("no counter while the Ujian Akhir is locked, or when the counter could not be read", () => {
    view({ streak: 2, lulus: false, lulusAttemptId: null }, levelProgress(toGradedAttempts(passed([1, 2, 3, 4, 5, 6, 7, 8])), NINE));
    expect(count()).toBeNull();
    view(null);
    expect(document.querySelectorAll('[data-slot="final-exam-count"]')).toHaveLength(0);
  });

  it("the server part reads the user's UA attempts once the Ujian Akhir is open, and derives the counter from them", async () => {
    const at = (id: string, hour: number, score: number) => {
      const started = Date.parse("2026-12-01T01:00:00Z") + hour * 3_600_000;
      return {
        id,
        status: "graded",
        startedAt: new Date(started).toISOString(),
        receivedAt: new Date(started + 600_000).toISOString(),
        deadlineAt: new Date(started + 3_600_000).toISOString(),
        score,
        hintsUsed: 0,
      };
    };
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [at("a", 0, 70), at("b", 1, 95), at("c", 2, 92)] });
    // A new user: the Ujian Akhir is locked, so no read.
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [] });
    const first = await show();
    expect(mocks.listFinalExamAttempts).not.toHaveBeenCalled();
    expect(document.querySelector('[data-slot="final-exam-count"]')).toBeNull();
    first.unmount();
    // Every Test of the registry passed: the Ujian Akhir is open and shows 2/5.
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: passed([1, 2, 3, 4, 5, 6, 7, 8, 9]) });
    const { unmount } = await show();
    expect(mocks.listFinalExamAttempts).toHaveBeenCalledWith({ session: true }, "user-1");
    expect(ua().getAttribute("data-state")).toBe("active");
    expect(count()).toBe("2/5 passes in a row");
    unmount();
    // A failed counter read hides only the counter.
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: false });
    await show();
    expect(ua().getAttribute("data-state")).toBe("active");
    expect(count()).toBeNull();
  });
});
