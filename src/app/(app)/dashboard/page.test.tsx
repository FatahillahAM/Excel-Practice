import { renderToStaticMarkup } from "react-dom/server";
import { prerender } from "react-dom/static";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  loadOpenAttempt: vi.fn(),
  loadProgress: vi.fn(),
  loadStreak: vi.fn(),
  loadStats: vi.fn(),
  loadTimeZone: vi.fn(),
  loadFinalExamStanding: vi.fn(),
  loadTips: vi.fn(),
}));
vi.mock("./abandon-actions", () => ({ abandonAttempt: vi.fn() }));
vi.mock("./freeze-actions", () => ({ freezeToday: vi.fn() }));
vi.mock("../levels/start-actions", () => ({ startAttempt: vi.fn() }));
vi.mock("next/navigation", () => ({ unstable_rethrow: () => {}, useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("../open-attempt", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../open-attempt")>();
  return { ...actual, loadOpenAttempt: mocks.loadOpenAttempt };
});
vi.mock("../progress", () => ({
  loadProgress: mocks.loadProgress,
  loadStreak: mocks.loadStreak,
  loadStats: mocks.loadStats,
  loadTimeZone: mocks.loadTimeZone,
  loadFinalExamStanding: mocks.loadFinalExamStanding,
  RECORDS_FALLBACK_ZONE: "Asia/Jakarta",
}));
vi.mock("../tips/load-tips", () => ({ loadTips: mocks.loadTips }));
// `open-attempt` imports the session adapters; never reached with `loadOpenAttempt` mocked.
vi.mock("@/adapters/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: vi.fn() }));

import { PRACTICE_85, RESULT_TIPS, TEST_88 } from "@/core/grading/__fixtures__/results";
import { levelProgress, practiceStats, streakOverview, toGradedAttempts } from "@/core/progress";
import { shellMessages, streakMessages } from "@/messages/id";
import { levels } from "@/content/levels";
import DashboardPage from "./page";

const ID = "0b9e0d6c-3f1a-4c2e-9d55-8a7b6c5d4e3f";
const attempt = (status: string) => ({
  id: ID,
  itemId: "L01-P1",
  status,
  templateVersion: 1,
  startedAt: "2026-11-02T01:00:00+00:00",
  receivedAt: status === "open" ? null : "2026-11-02T01:10:00+00:00",
});
const row = (itemId: string, result: unknown) => ({
  id: itemId,
  itemId,
  result,
  startedAt: "2026-11-02T01:00:00+00:00",
  receivedAt: "2026-11-02T01:10:00+00:00",
});
const progress = (rows: ReturnType<typeof row>[]) => levelProgress(toGradedAttempts(rows), levels);
const zone = "Asia/Jakarta";
const now = new Date("2026-11-19T12:00:00Z");

/** Every Suspense boundary resolved; without React's separators between text nodes. */
async function render(): Promise<string> {
  const { prelude } = await prerender(<DashboardPage />);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
}
const alerts = (html: string) => html.match(new RegExp(`<p role="alert" lang="id">${shellMessages.firstLoadFailed}</p>`, "g"))?.length ?? 0;

beforeEach(() => {
  mocks.loadOpenAttempt.mockResolvedValue(null);
  mocks.loadProgress.mockResolvedValue(progress([row("L01-P1", PRACTICE_85), row("L01-P2", PRACTICE_85)]));
  mocks.loadStreak.mockResolvedValue(streakOverview({ gradedDays: ["2026-11-17", "2026-11-18"], freezes: [], now, zone }));
  mocks.loadStats.mockResolvedValue({ ...practiceStats({ attempts: [], now, zone }), frozenDays: [] });
  mocks.loadTimeZone.mockResolvedValue(zone);
  mocks.loadFinalExamStanding.mockResolvedValue({ streak: 2, lulus: false, lulusAttemptId: null });
  mocks.loadTips.mockResolvedValue({ status: "loaded", tips: [{ tip: RESULT_TIPS[0], itemId: "L01-P2", levelNumber: 1 }] });
});
afterEach(() => {
  vi.clearAllMocks();
});

describe("Dashboard", () => {
  it("nothing waits: the title and every section's skeleton are there before any read answers", () => {
    const never = new Promise(() => {});
    for (const load of Object.values(mocks)) load.mockReturnValue(never);
    const html = renderToStaticMarkup(<DashboardPage />);
    expect(html).toMatch(/<h1 id="dashboard-title" tabindex="-1"[^>]*>Dashboard<\/h1>/);
    for (const slot of ["continue", "stats", "levels", "streak-card", "final-exam", "tip"]) expect(html).toContain(`data-slot="${slot}-skeleton"`);
  });

  it("mid-progress: Continue with the next practice, streak, stats, levels, Ujian Akhir and the Tip; no alert", async () => {
    const html = await render();
    expect(html).toMatch(/<h1 id="dashboard-title" tabindex="-1"[^>]*>Dashboard<\/h1>/);
    expect(html).not.toContain("Attempt in progress");
    expect(html).toContain("Start Practice 3");
    expect(html).toContain("2/5 practices done");
    expect(html).toMatch(/data-slot="streak-numeral"[^>]*>2<\/span>/);
    expect(html).toContain("jaga streak 2 hari.");
    expect(html).toContain("Practice time");
    expect(html).toContain("Pass Test Level 9 to unlock.");
    expect(html).toContain("From Level 1 · Practice 2");
    expect(html).toContain("WIB · Jakarta");
    expect(alerts(html)).toBe(0);
    // A locked Ujian Akhir has no attempts: its counter is not read.
    expect(mocks.loadFinalExamStanding).not.toHaveBeenCalled();
  });

  it("open: the Attempt Card with name, time since Start, Resume and Abandon takes Continue's place", async () => {
    mocks.loadOpenAttempt.mockResolvedValue({ attempt: attempt("open"), elapsed: 754 });
    const html = await render();
    expect(html).toContain("Attempt in progress");
    expect(html).toContain("Practice 1 · Level 1");
    expect(html).toMatch(/>12:34<\/span><span[^>]*>since Start<\/span>/);
    expect(html).toMatch(new RegExp(`<a [^>]*href="/exam/${ID}"[^>]*>[\\s\\S]*?Resume</a>`));
    expect(html).not.toContain("?download=1");
    expect(html).toMatch(/<button type="button"[^>]*aria-haspopup="dialog"[^>]*>Abandon<\/button>/);
    expect(html).not.toContain("Abandon this attempt?"); // rendered only when opened
    const headingId = html.match(/<section aria-labelledby="([^"]+)"[^>]*>(?:(?!<\/section>)[\s\S])*Attempt in progress/)![1];
    expect(html).toContain(`<h2 id="${headingId}"`);
    expect(html).not.toContain('data-slot="continue-card"');
    expect(html).not.toContain("Start Practice");
  });

  it.each([
    ["received", "File received — grading…"],
    ["grading_failed", "File received — grading failed."],
  ])("%s: '%s' instead of the time", async (status, caption) => {
    mocks.loadOpenAttempt.mockResolvedValue({ attempt: attempt(status), elapsed: 754 });
    const html = await render();
    expect(html).toContain(caption);
    expect(html).not.toContain("since Start");
    expect(html).toContain(`href="/exam/${ID}"`);
    expect(html).toContain(">Abandon</button>");
  });

  it("a failed read of the open attempt: the first-load message with Try again, Continue still below it, unlocked", async () => {
    mocks.loadOpenAttempt.mockResolvedValue("failed");
    const html = await render();
    expect(alerts(html)).toBe(1);
    expect(html).toContain('href="/dashboard"');
    expect(html).not.toContain("Attempt in progress");
    expect(html).toContain("Start Practice 3");
    expect(html).not.toContain('aria-disabled="true"');
  });

  it("a failed progress read with an attempt in progress keeps the Attempt Card; levels and Ujian Akhir show the message", async () => {
    mocks.loadOpenAttempt.mockResolvedValue({ attempt: attempt("open"), elapsed: 754 });
    mocks.loadProgress.mockResolvedValue("failed");
    const html = await render();
    expect(html).toContain("Attempt in progress");
    expect(alerts(html)).toBe(2);
    expect(html).not.toContain("levels passed");
  });

  it.each([
    ["streak", "loadStreak", "failed", ["streak-numeral", "day streak", "jaga streak"]],
    ["stats", "loadStats", "failed", ["Average score", "Practices done", "Practice time"]],
    ["tip", "loadTips", { status: "failed" }, ["Tip of the day"]],
  ] as const)("a failed %s read fails alone: one message, no numbers of its own", async (_name, loader, value, absent) => {
    mocks[loader].mockResolvedValue(value);
    const html = await render();
    expect(alerts(html)).toBe(1);
    for (const text of absent) expect(html).not.toContain(text);
    expect(html).toContain("Start Practice 3");
    expect(html).toContain("levels passed");
  });

  it("without a time zone: no zone chip, no server-side guess of the time", async () => {
    mocks.loadTimeZone.mockResolvedValue(null);
    const html = await render();
    expect(html).toContain("--:--");
    expect(html).not.toContain("Jakarta");
    expect(html).not.toContain("El Zavier");
  });

  it("every level passed: the open Ujian Akhir with its counter in both cards, element ids unique", async () => {
    mocks.loadProgress.mockResolvedValue(
      progress(levels.flatMap((mod) => mod.items.map((item) => row(item.id, item.kind === "test" ? TEST_88 : PRACTICE_85)))),
    );
    mocks.loadStreak.mockResolvedValue(streakOverview({ gradedDays: ["2026-11-19"], freezes: [], now, zone }));
    const html = await render();
    expect(html).toContain("9 of 9 levels passed · Ujian Akhir open");
    expect(html).toContain("Semua level sudah lulus. Tinggal kejar 5 kali lolos Ujian Akhir berturut-turut.");
    expect(html.match(/2\/5 passes in a row/g)).toHaveLength(2);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]).filter((id) => !/^[BSP]:/.test(id));
    expect(ids).toHaveLength(new Set(ids).size);
  });

  it("no streak: how to start one", async () => {
    mocks.loadProgress.mockResolvedValue(progress([]));
    mocks.loadStreak.mockResolvedValue(streakOverview({ gradedDays: [], freezes: [], now, zone }));
    mocks.loadTips.mockResolvedValue({ status: "loaded", tips: [] });
    const html = await render();
    expect(html).toContain("Selamat datang!");
    expect(html).toContain(streakMessages.noStreak);
    expect(html).toContain("Belum ada Tips.");
    expect(html).not.toContain("Another tip");
    expect(html).toContain("No graded attempts yet");
  });
});
