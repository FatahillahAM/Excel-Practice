// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  listProgressAttempts: vi.fn(),
  listFinalExamAttempts: vi.fn(),
  loadOpenAttempt: vi.fn(),
}));
vi.mock("next/navigation", () => ({ unstable_rethrow: () => {}, useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("../levels/start-actions", () => ({ startAttempt: vi.fn() }));
vi.mock("./abandon-actions", () => ({ abandonAttempt: vi.fn() }));
vi.mock("../open-attempt", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../open-attempt")>()),
  loadOpenAttempt: mocks.loadOpenAttempt,
}));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: mocks.getSessionUser }));
vi.mock("@/adapters/supabase/server", () => ({ createClient: async () => ({ session: true }) }));
vi.mock("@/adapters/supabase/attempts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/adapters/supabase/attempts")>()),
  listProgressAttempts: mocks.listProgressAttempts,
  listFinalExamAttempts: mocks.listFinalExamAttempts,
}));

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import type { LevelModule } from "@/core/content/level-module";
import { PRACTICE_85, RESULT_TIPS, SCORE_79, TEST_72, TEST_88 } from "@/core/grading/__fixtures__/results";
import { levelProgress, practiceStats, practiceTimeLabel, streakOverview, toGradedAttempts, type StatAttempt } from "@/core/progress";
import { dashboardMessages, finalExamMessages, shellMessages } from "@/messages/id";
import { comingSoonLine } from "../levels/level-panel";
import { BLOCKED_MESSAGE } from "../levels/start-lock";
import { ContinueCardView } from "./continue-card";
import { continueView, dashboardLine, type ContinueView } from "./dashboard-view";
import { FinalExamCard, FinalExamCardView } from "./final-exam-card";
import { LevelProgressCard, LevelProgressView } from "./level-progress-card";
import { StatsTilesView } from "./stats-tiles";
import { TipOfTheDay } from "./tip-of-the-day";

const row = (id: string, itemId: string, result: unknown) => ({
  id,
  itemId,
  result,
  startedAt: "2026-11-02T01:00:00+00:00",
  receivedAt: "2026-11-02T01:10:00+00:00",
});
const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
const practices = (level: number, count = 5) => Array.from({ length: count }, (_, i) => row(`p${level}${i}`, `L0${level}-P${i + 1}`, PRACTICE_85));
const passed = (...levels: number[]) => levels.flatMap((n) => [...practices(n), row(`t${n}`, `L0${n}-T`, TEST_88)]);
const upTo = (level: number) => passed(...Array.from({ length: level }, (_, i) => i + 1));
const progressOf = (rows: ReturnType<typeof row>[], modules: readonly LevelModule[] = NINE) => levelProgress(toGradedAttempts(rows), modules);
/** The Start buttons that would really post (the phone look-alike is outside the form). */
const starts = (name: string | RegExp) => screen.queryAllByRole("button", { name }).filter((button) => button.closest("form"));
const logged = () => vi.mocked(console.error).mock.calls.map((c) => JSON.parse(c[0] as string));
const NOW = new Date("2026-11-19T13:00:00Z"); // Thursday 20:00 in Jakarta
const zone = "Asia/Jakarta";

beforeEach(() => {
  mocks.getSessionUser.mockResolvedValue({ id: "user-1", email: null });
  mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [] });
  mocks.loadOpenAttempt.mockResolvedValue(null);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  for (const mock of Object.values(mocks)) mock.mockReset();
});

describe("Continue card", () => {
  const show = (rows: ReturnType<typeof row>[], modules: readonly LevelModule[] = NINE, over: Partial<Parameters<typeof continueView>[0]> = {}) =>
    render(<ContinueCardView view={continueView({ progress: progressOf(rows, modules), modules, finalExamUnderConstruction: false, ...over })} />);
  const card = () => screen.getByRole("region");

  it("a new account: Level 1, five practices ahead, Start Practice 1 with its Materi", () => {
    show([]);
    expect(card().getAttribute("aria-labelledby")).toBe("continue-title");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Level 1 · Level Fixture 1".replace("Level Fixture 1", NINE[0].name));
    expect(card().textContent).toContain(dashboardMessages.practicesAhead(5, 1));
    expect(card().textContent).toContain("0/5 practices done");
    expect(starts("Start Practice 1")).toHaveLength(1);
    expect(within(card()).getByRole("button", { name: /Materi/ })).toBeTruthy();
    expect(within(card()).getByRole("link", { name: "Open Level Map" }).getAttribute("href")).toBe("/levels");
  });

  it("mid-level: what is left, the pips, the next practice", () => {
    show([...upTo(5), ...practices(6, 3)]);
    expect(card().textContent).toContain("Tinggal 2 latihan lagi, lalu Test Level 6 terbuka.");
    expect([...card().querySelectorAll("[data-pip]")].map((pip) => pip.getAttribute("data-pip"))).toEqual(["done", "done", "done", "next", "pending"]);
    expect(starts("Start Practice 4")).toHaveLength(1);
  });

  it("practices done: Start Test, no Materi; a failed Test: Try the Test again", () => {
    const { unmount } = show(practices(1));
    expect(card().textContent).toContain(dashboardMessages.testReady(1, "Level 2"));
    expect(starts("Start Test")).toHaveLength(1);
    expect(within(card()).queryByRole("button", { name: /Materi/ })).toBeNull();
    unmount();
    show([...practices(1), row("t", "L01-T", SCORE_79)]);
    expect(card().textContent).toContain(dashboardMessages.testFailed(1, 80));
    expect(starts("Try the Test again")).toHaveLength(1);
  });

  it("the last level's Test opens the Ujian Akhir", () => {
    show([...upTo(8), ...practices(9)]);
    expect(card().textContent).toContain("untuk buka Ujian Akhir.");
  });

  it("every level passed: the Ujian Akhir with its rule and passes in a row; without a readable counter, neither", () => {
    const { unmount } = show(upTo(9), NINE, { standing: { streak: 2, lulus: false, lulusAttemptId: null } });
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Ujian Akhir");
    expect(card().textContent).toContain("Lolos = skor 90 ke atas, tanpa hint, dalam 60 menit. Sudah 2 kali lolos berturut-turut.");
    expect(card().textContent).toContain("2/5 passes in a row");
    expect(starts("Start Ujian Akhir")).toHaveLength(1);
    unmount();
    show(upTo(9), NINE, { standing: null });
    expect(card().textContent).not.toContain("Sudah");
    expect(card().textContent).not.toContain("passes in a row");
    expect(starts("Start Ujian Akhir")).toHaveLength(1);
  });

  it("Lulus: says so, with the tag, and Start stays", () => {
    show(upTo(9), NINE, { standing: { streak: 0, lulus: true, lulusAttemptId: "x" } });
    expect(card().textContent).toContain(finalExamMessages.lulusPanel);
    expect(card().querySelector('[data-slot="lulus-tag"]')).toBeTruthy();
    expect(starts("Start Ujian Akhir")).toHaveLength(1);
  });

  it("every available level passed while the next is not out: the coming-soon line and Practice again", () => {
    show(upTo(4), FIXTURE_LEVELS);
    expect(card().textContent).toContain(comingSoonLine(4));
    expect(screen.getByRole("link", { name: "Practice again" }).getAttribute("href")).toBe("/levels");
    expect(starts(/^Start/)).toHaveLength(0);
  });
});

describe("dashboardLine", () => {
  const streak = (gradedDays: string[], freezes: string[] = []) => streakOverview({ gradedDays, freezes, now: NOW, zone });
  const next = (rows: ReturnType<typeof row>[]): ContinueView => continueView({ progress: progressOf(rows), modules: NINE, finalExamUnderConstruction: false });
  const line = (over: Partial<Parameters<typeof dashboardLine>[0]>) =>
    dashboardLine({ streak: streak([]), progress: progressOf([]), next: null, lulus: false, ...over });
  const today = streak(["2026-11-19"]);

  it("nothing without a streak read", () => {
    expect(line({ streak: "failed" })).toBeNull();
    expect(line({ streak: null })).toBeNull();
  });

  it("not practised today: keep, start again, or welcome for a known new account only", () => {
    expect(line({ streak: streak(["2026-11-17", "2026-11-18"]) })).toEqual({ kind: "keep", days: 2 });
    expect(line({})).toEqual({ kind: "welcome" });
    expect(line({ progress: "failed" })).toEqual({ kind: "startAgain" });
    expect(line({ streak: streak(["2026-11-01"]), progress: progressOf(practices(1, 1)) })).toEqual({ kind: "startAgain" });
  });

  it("frozen today", () => {
    expect(line({ streak: streak(["2026-11-18"], ["2026-11-19"]) })).toEqual({ kind: "frozen" });
  });

  it("done today: the next practice, the Test, or nothing to name; the Ujian Akhir until Lulus", () => {
    expect(line({ streak: today, next: next(practices(1, 3)) })).toEqual({ kind: "done", next: "Practice 4" });
    expect(line({ streak: today, next: next(practices(1)) })).toEqual({ kind: "done", next: "Test" });
    expect(line({ streak: today, next: null })).toEqual({ kind: "done", next: null });
    expect(line({ streak: today, next: next(upTo(9)) })).toEqual({ kind: "finalExam" });
    expect(line({ streak: today, next: next(upTo(9)), lulus: true })).toEqual({ kind: "done", next: null });
  });
});

describe("Progress per level", () => {
  const list = () => within(screen.getByRole("list", { name: "Levels" })).getAllByRole("link");

  it("nine rows named with their state, each a link to the Level Map; ring and note", () => {
    render(<LevelProgressView progress={progressOf([...upTo(5), ...practices(6, 3)])} />);
    expect(list()).toHaveLength(9);
    expect(list().every((link) => link.getAttribute("href") === "/levels")).toBe(true);
    const names = list().map((link) => link.getAttribute("aria-label"));
    expect(names[0]).toBe(`Level 1 ${NINE[0].name}: passed`);
    expect(names[5]).toBe(`Level 6 ${NINE[5].name}: 3 of 5 practices done`);
    expect(names[6]).toBe(`Level 7 ${NINE[6].name}: locked`);
    expect(screen.getByText("5 of 9 levels passed · Level 6 in progress")).toBeTruthy();
    expect(list()[0].querySelectorAll("[data-on]")).toHaveLength(6);
    expect(list()[5].querySelectorAll("[data-on]")).toHaveLength(3);
    expect(list().filter((link) => link.hasAttribute("aria-current"))).toEqual([list()[5]]);
    expect(list()[6].querySelectorAll("[data-on]")).toHaveLength(0);
  });

  it("Under Construction levels are named so; every level passed: Ujian Akhir open", () => {
    const { unmount } = render(<LevelProgressView progress={progressOf([], FIXTURE_LEVELS)} />);
    expect(list()[4].getAttribute("aria-label")).toMatch(/: (under construction|locked)$/);
    unmount();
    render(<LevelProgressView progress={progressOf(upTo(9))} finalExamUnderConstruction={false} />);
    expect(screen.getByText("9 of 9 levels passed · Ujian Akhir open")).toBeTruthy();
  });

  it("server part: repeated practices count once, a failed Test keeps the level active, an invalid Result is left out and logged", async () => {
    mocks.listProgressAttempts.mockResolvedValue({
      ok: true,
      value: [row("a", "L01-P1", PRACTICE_85), row("b", "L01-P1", PRACTICE_85), row("t", "L01-T", TEST_72), row("bad", "L01-P2", { version: 9 })],
    });
    render((await LevelProgressCard()) as ReactElement);
    expect(mocks.listProgressAttempts).toHaveBeenCalledWith({ session: true }, "user-1");
    expect(list()[0].getAttribute("aria-label")).toBe("Level 1 Fondasi: 1 of 5 practices done");
    expect(logged()).toEqual([{ event: "progress.result_invalid", attemptId: "bad" }]);
  });

  it("a failed read, or a throw: the first-load message with Try again, no numbers", async () => {
    mocks.listProgressAttempts.mockResolvedValue({ ok: false });
    const { unmount } = render((await LevelProgressCard()) as ReactElement);
    expect(screen.getByRole("alert").textContent).toBe(shellMessages.firstLoadFailed);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/dashboard");
    expect(screen.queryByRole("list")).toBeNull();
    unmount();
    mocks.getSessionUser.mockRejectedValue(new TypeError("net"));
    render((await LevelProgressCard()) as ReactElement);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(logged()).toEqual([{ event: "progress.load_failed", name: "TypeError" }]);
  });
});

describe("Ujian Akhir card", () => {
  const card = () => screen.getByRole("region", { name: "Ujian Akhir" });
  const dots = () => card().querySelectorAll(".db-dots [data-on]").length;

  it("locked: why, 0/5, no Start", () => {
    render(<FinalExamCardView state="locked" standing={{ streak: 0, lulus: false, lulusAttemptId: null }} />);
    expect(card().textContent).toContain("Pass Test Level 9 to unlock.");
    expect(card().textContent).toContain("0/5 passes in a row");
    expect(card().textContent).toContain(dashboardMessages.finalExamGoal);
    expect(starts(/Start/)).toHaveLength(0);
  });

  it("Under Construction: says so, no Start", () => {
    render(<FinalExamCardView state="under_construction" standing={{ streak: 0, lulus: false, lulusAttemptId: null }} />);
    expect(card().textContent).toContain("Under Construction");
    expect(starts(/Start/)).toHaveLength(0);
  });

  it("open: dots and counter, what is left, Start; the lock reason of an attempt in progress", () => {
    render(<FinalExamCardView state="active" standing={{ streak: 2, lulus: false, lulusAttemptId: null }} startLock={{ reason: BLOCKED_MESSAGE }} />);
    expect(dots()).toBe(2);
    expect(card().textContent).toContain("2/5 passes in a row");
    expect(card().textContent).toContain("3 kali lolos lagi berturut-turut untuk Lulus.");
    expect(starts("Start Ujian Akhir")[0].getAttribute("aria-disabled")).toBe("true");
    expect(card().textContent).toContain(BLOCKED_MESSAGE);
  });

  it("Lulus: the tag and the Lulus text; the counter goes on and Start stays", () => {
    render(<FinalExamCardView state="active" standing={{ streak: 0, lulus: true, lulusAttemptId: "x" }} />);
    expect(card().querySelector('[data-slot="lulus-tag"]')).toBeTruthy();
    expect(card().textContent).toContain(finalExamMessages.lulusPanel);
    expect(card().textContent).toContain("0/5 passes in a row");
    expect(starts("Start Ujian Akhir")).toHaveLength(1);
  });

  it("server part: reads the counter only once open; a failed counter read hides only the counter", async () => {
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
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: [] });
    const first = render((await FinalExamCard()) as ReactElement);
    expect(mocks.listFinalExamAttempts).not.toHaveBeenCalled();
    expect(card().getAttribute("data-state")).toBe("locked");
    first.unmount();
    mocks.listProgressAttempts.mockResolvedValue({ ok: true, value: upTo(9) });
    const second = render((await FinalExamCard()) as ReactElement);
    expect(card().getAttribute("data-state")).toBe("active");
    expect(card().textContent).toContain("2/5 passes in a row");
    second.unmount();
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: false });
    render((await FinalExamCard()) as ReactElement);
    expect(card().textContent).not.toContain("passes in a row");
    expect(dots()).toBe(0);
    expect(starts("Start Ujian Akhir")).toHaveLength(1);
  });
});

describe("Stat tiles", () => {
  let n = 0;
  const attempt = (itemId: string, score: unknown, receivedAt: string, minutes = 10): StatAttempt => ({
    id: `a${String(n++).padStart(3, "0")}`,
    itemId,
    score,
    startedAt: new Date(Date.parse(receivedAt) - minutes * 60_000).toISOString(),
    receivedAt,
  });
  const show = (attempts: StatAttempt[], frozenDays: string[] = []) =>
    render(<StatsTilesView stats={{ ...practiceStats({ attempts, now: NOW, zone }), frozenDays }} />);
  const tile = (name: string) => screen.getByRole("region", { name });

  it("no attempts: a dash, 0 and 0m; no delta, no line, no last-7-days tag", () => {
    show([]);
    expect(tile("Average score").textContent).toBe("Average score—No graded attempts yet");
    expect(tile("Practices done").textContent).toBe("Practices done0All time · 0 practices · 0 Tests");
    expect(tile("Practice time").textContent).toMatch(/^Practice time0m.*Last 7 days$/);
    expect(document.querySelector('[data-slot="sparkline"], [data-slot="score-delta"], [data-slot="done-last-7"]')).toBeNull();
  });

  it("the average with its delta, the mix, the time per day ending today", () => {
    const old = Array.from({ length: 10 }, (_, i) => attempt("L01-P1", 85, `2026-10-0${(i % 9) + 1}T01:00:00Z`));
    const recent = Array.from({ length: 9 }, (_, i) => attempt("L01-P2", 88, `2026-11-0${i + 1}T01:00:00Z`));
    show([...old, ...recent, attempt("L01-T", 88, "2026-11-19T03:00:00Z", 112), attempt("L01-P3", null, "2026-11-18T03:00:00Z", 12)], ["2026-11-17"]);
    expect(tile("Average score").textContent).toContain("88/100+3 compared with the 10 attempts before");
    expect(tile("Average score").textContent).toContain("Last 10 graded attempts");
    expect(tile("Practices done").textContent).toBe("Practices done21+2 last 7 daysAll time · 20 practices · 1 Test");
    expect(tile("Practice time").textContent).toMatch(/^Practice time1h 12m.*Last 7 days$/);
    const days = within(tile("Practice time")).getAllByRole("listitem");
    expect(days.map((day) => day.getAttribute("data-state"))).toEqual(["none", "none", "none", "none", "frozen", "some", "peak"]);
    expect(days.at(-1)!.textContent).toBe("TToday: 1h 0m");
    expect(days.at(-3)!.textContent).toBe("TTuesday: frozen");
  });

  it("practiceTimeLabel: whole minutes, never 0m for a short practice", () => {
    expect([0, 20, 60, 2400, 3600, 4320].map(practiceTimeLabel)).toEqual(["0m", "1m", "1m", "40m", "1h 0m", "1h 12m"]);
  });
});

describe("Tip of the day", () => {
  const tips = RESULT_TIPS.slice(0, 2).map((tip, i) => ({ tip, source: `From Level 1 · Practice ${i + 1}` }));
  const shown = () => screen.getByRole("heading", { level: 3 }).textContent;

  it("Another tip goes through the others and starts over, announced politely", async () => {
    render(<TipOfTheDay tips={tips} />);
    const first = shown();
    expect(screen.getByText("From Level 1 · Practice 1")).toBeTruthy();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Another tip" }));
    expect(shown()).not.toBe(first);
    expect(screen.getByText("From Level 1 · Practice 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Another tip" }));
    expect(shown()).toBe(first);
    expect(document.querySelector('[data-slot="daily-tip"]')!.getAttribute("aria-live")).toBe("polite");
    expect(screen.getByRole("link", { name: "All Tips" }).getAttribute("href")).toBe("/tips");
  });

  it("one Tip: no Another tip; none: says so", () => {
    const { unmount } = render(<TipOfTheDay tips={tips.slice(0, 1)} />);
    expect(screen.queryByRole("button")).toBeNull();
    unmount();
    render(<TipOfTheDay tips={[]} />);
    expect(screen.getByText(dashboardMessages.noTips).getAttribute("lang")).toBe("id");
  });
});
