import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findItem: vi.fn(),
  realFindItem: (() => null) as (itemId: string) => unknown,
  getSessionUser: vi.fn(),
  readResult: vi.fn(),
  listItemDurations: vi.fn(),
  listFinalExamAttempts: vi.fn(),
  notFound: vi.fn(() => {
    throw Object.assign(new Error("NEXT_HTTP_ERROR_FALLBACK;404"), { notFound: true });
  }),
  redirect: vi.fn((url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  }),
}));
const SUPABASE = { session: true };
vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
  redirect: mocks.redirect,
  unstable_rethrow: (error: unknown) => {
    if ((error as { url?: string })?.url || (error as { notFound?: boolean })?.notFound) throw error;
  },
}));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: mocks.getSessionUser }));
vi.mock("@/adapters/supabase/server", () => ({ createClient: async () => SUPABASE }));
vi.mock("@/adapters/supabase/attempts", () => ({
  readResult: mocks.readResult,
  listItemDurations: mocks.listItemDurations,
  listFinalExamAttempts: mocks.listFinalExamAttempts,
}));
vi.mock("@/content/levels", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/content/levels")>();
  mocks.realFindItem = actual.findItem;
  return { ...actual, findItem: (itemId: string) => mocks.findItem(itemId) };
});

import { buildResult, PRACTICE_64, PRACTICE_85, SCORE_80, TEST_72, TEST_88 } from "@/core/grading/__fixtures__/results";
import { shellMessages } from "@/messages/id";
import ResultsPage, { generateMetadata } from "./page";

const ID = "0b9e0d6c-3f1a-4c2e-9d55-8a7b6c5d4e3f";
const RESULT = {
  version: 1,
  contentVersion: 1,
  scenarioId: "baut-sinar-presisi",
  hintsUsed: 0,
  hintPenalty: 0,
  pointsEarned: 75,
  score: 75,
  correctCount: 3,
  questionCount: 4,
  questions: [
    { number: 1, points: 20, pointsAwarded: 20, correct: true, reasonText: null, tip: null },
    { number: 2, points: 25, pointsAwarded: 0, correct: false, reasonText: "Sel I3 berisi nilai yang diketik, bukan rumus.", tip: null },
    { number: 3, points: 25, pointsAwarded: 25, correct: true, reasonText: null, tip: null },
    { number: 4, points: 30, pointsAwarded: 30, correct: true, reasonText: null, tip: null },
  ],
};

/** Renders the page's streamed part (the async component inside Suspense) to HTML. */
async function render(): Promise<string> {
  const page = ResultsPage({ params: Promise.resolve({ attemptId: ID }) }) as ReactElement<{ children: ReactElement }>;
  const suspense = page.props.children as ReactElement<{ children: ReactElement }>;
  const results = suspense.props.children as ReactElement<object>;
  const Component = results.type as (props: object) => Promise<ReactElement>;
  return renderToStaticMarkup(await Component(results.props));
}

const STARTED = "2026-11-02T01:00:00+00:00";
const RECEIVED = "2026-11-02T01:06:48+00:00";
const stored = (result: unknown, itemId = "L01-P1", receivedAt: string | null = RECEIVED) => ({
  ok: true,
  value: { itemId, result, startedAt: STARTED, receivedAt },
});
const title = async () => (await generateMetadata({ params: Promise.resolve({ attemptId: ID }) })).title;

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  mocks.getSessionUser.mockResolvedValue({ id: "user-1", email: null });
  mocks.findItem.mockImplementation(mocks.realFindItem);
  mocks.listItemDurations.mockResolvedValue({ ok: true, value: [] });
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  mocks.getSessionUser.mockReset();
  mocks.readResult.mockReset();
  mocks.listItemDurations.mockReset();
  mocks.listFinalExamAttempts.mockReset();
  mocks.notFound.mockClear();
  mocks.redirect.mockClear();
});

describe("Results page", () => {
  it("shows the outcome heading, the level label, the deduction, x of y correct and the time", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
    const html = await render();
    expect(html).toMatch(/<h1[^>]*id="results-heading"[^>]*tabindex="-1"[^>]*>Practice 1 — 85\/100<\/h1>/);
    expect(html).toContain('Level 1 — <span lang="id">Fondasi</span>');
    expect(html).toMatch(/Hint ×3<\/span> <span[^>]*>−15<\/span>/);
    expect(html).toMatch(/>4<\/span> <span[^>]*>of 4 correct<\/span>/);
    expect(html).toMatch(/>06:48<\/span> <span[^>]*>time<\/span>/);
    expect(html).toContain('data-variant="pass"');
    expect(html).toContain('data-mode="live"');
    expect(html).toContain(">Semua benar!</p>");
    expect(html.match(/data-slot="tips-card"/g)).toHaveLength(4);
    expect(html).toContain("Tip 1 of 4");
    expect(html).toMatch(/<a [^>]*href="\/dashboard"[^>]*>Back to Dashboard<\/a>/);
    expect(mocks.readResult).toHaveBeenCalledWith(SUPABASE, ID);
  });

  it("shows New record when this attempt beats every earlier one of the item with a passing score (9.6)", async () => {
    const earlier = { id: "older", score: 100, startedAt: "2026-11-01T01:00:00+00:00", receivedAt: "2026-11-01T01:10:00+00:00" };
    const self = (score: number) => ({ id: ID, score, startedAt: STARTED, receivedAt: RECEIVED });
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
    mocks.listItemDurations.mockResolvedValue({ ok: true, value: [earlier, self(85)] });
    expect(await render()).toMatch(/data-slot="new-record"[^>]*>New record<\/span>/);
    expect(mocks.listItemDurations).toHaveBeenCalledWith(SUPABASE, "user-1", "L01-P1");
    mocks.readResult.mockResolvedValue(stored(PRACTICE_64));
    mocks.listItemDurations.mockResolvedValue({ ok: true, value: [earlier, self(64)] });
    expect(await render()).not.toContain("New record");
  });

  it("no New record for the first attempt, and none (Results still render) when the progress read fails", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
    mocks.listItemDurations.mockResolvedValue({ ok: true, value: [{ id: ID, score: 85, startedAt: STARTED, receivedAt: RECEIVED }] });
    expect(await render()).not.toContain("New record");
    mocks.listItemDurations.mockResolvedValue({ ok: false });
    const html = await render();
    expect(html).not.toContain("New record");
    expect(html).toContain("Practice 1 — 85/100");
  });

  it("reads the item's times only after the Result loaded (not for a 404)", async () => {
    mocks.readResult.mockResolvedValue({ ok: true, value: null });
    await expect(render()).rejects.toThrow();
    expect(mocks.listItemDurations).not.toHaveBeenCalled();
  });

  it("lists the wrong answers with their reasons and a See tip anchor", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_64));
    const html = await render();
    expect(html).toMatch(/<h1[^>]*>Practice 1 — 64\/100<\/h1>/);
    expect(html).toContain('data-variant="calm"');
    expect(html.match(/data-slot="wrong-answer-row"/g)).toHaveLength(2);
    expect(html).toContain('Sel <code lang="en" class="rounded-[4px] bg-muted px-1 py-px font-mono text-[0.9em] [overflow-wrap:anywhere]">I3</code> berisi nilai yang diketik, bukan rumus.');
    expect(html).toMatch(/<a [^>]*href="#tip-2"[^>]*>See tip<\/a>/);
    expect(html).toContain('id="tip-2"');
    expect(html).not.toContain("Semua benar!");
    expect(html).toContain("No hints");
  });

  it("renders a legacy Result without Tips, and hides the time without received_at", async () => {
    mocks.readResult.mockResolvedValue(stored(RESULT, "L01-P1", null));
    const html = await render();
    expect(html).toMatch(/<h1[^>]*>Practice 1 — 75\/100<\/h1>/);
    expect(html).toMatch(/>3<\/span> <span[^>]*>of 4 correct<\/span>/);
    expect(html).not.toContain('data-slot="time"');
    expect(html).not.toContain("See tip");
    expect(html).not.toContain('aria-roledescription="carousel"');
  });

  it("shows a Test with the Test heading, label and document title (the real L01-T)", async () => {
    mocks.readResult.mockResolvedValue(stored(TEST_88, "L01-T"));
    const passed = await render();
    expect(passed).toMatch(/<h1[^>]*>Test passed — 88\/100<\/h1>/);
    expect(passed).toContain('Test · Level 1 — <span lang="id">Fondasi</span>');
    expect(passed).toContain('data-kind="test"');
    expect(await title()).toBe("Test passed — 88/100 · WORKING HARD with EXCEL");

    mocks.readResult.mockResolvedValue(stored(TEST_72, "L01-T"));
    expect(await render()).toMatch(/<h1[^>]*>Test not passed — 72\/100, needs 80<\/h1>/);
    expect(await title()).toBe("Test not passed — 72/100, needs 80 · WORKING HARD with EXCEL");
  });

  it("keeps the Test heading for a Test id the registry does not have (L03-T)", async () => {
    mocks.readResult.mockResolvedValue(stored(TEST_88, "L03-T"));
    const passed = await render();
    expect(passed).toMatch(/<h1[^>]*>Test passed — 88\/100<\/h1>/);
    expect(passed).toContain('Test · Level 3 — <span lang="id">Hitung bersyarat</span>');
    mocks.readResult.mockResolvedValue(stored(TEST_72, "L03-T"));
    expect(await render()).toMatch(/<h1[^>]*>Test not passed — 72\/100, needs 80<\/h1>/);
  });

  it("server-renders the static frame for a ≥ 80 Result: no motion trigger and no fire", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
    const practice = await render();
    expect(practice).toContain('data-glow="true"');
    expect(practice).not.toContain("data-animate");
    expect(practice).not.toContain("data-scene");
    expect(practice).not.toContain("fire-effect");

    mocks.readResult.mockResolvedValue(stored(TEST_88, "L01-T"));
    const test = await render();
    expect(test).not.toContain("data-animate");
    expect(test).not.toContain("data-scene");
    expect(test).not.toContain("fire-effect");
    expect(test).not.toContain("fire-tint");
    expect(test).not.toContain("score-badge-back");
  });

  it("labels an item the registry does not know by its id", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85, "L09-P9"));
    const html = await render();
    expect(html).toMatch(/<h1[^>]*>L09-P9 — 85\/100<\/h1>/);
    expect(html).toMatch(/data-slot="level-label"[^>]*>L09-P9<\/p>/);
  });

  it("is notFound without a stored Result (another user's attempt, not graded, or graded by SQL)", async () => {
    mocks.readResult.mockResolvedValue({ ok: true, value: null });
    await expect(render()).rejects.toMatchObject({ notFound: true });
  });

  it("shows the first-load alert and logs results.load_failed for a Result that fails resultSchema", async () => {
    mocks.readResult.mockResolvedValue(stored({ ...RESULT, score: 100 }));
    const html = await render();
    expect(html).toContain('role="alert"');
    expect(html).toMatch(/<h1[^>]*id="results-heading"[^>]*tabindex="-1"[^>]*>Results<\/h1>/);
    expect(html).toContain(shellMessages.firstLoadFailed);
    expect(html).toContain(`href="/results/${ID}"`);
    expect(html).not.toContain("/100");
    expect(errors).toHaveBeenCalledWith(JSON.stringify({ event: "results.load_failed", attemptId: ID, code: "result_invalid" }));
  });

  it("shows the first-load alert when the read fails", async () => {
    mocks.readResult.mockResolvedValue({ ok: false });
    expect(await render()).toContain(shellMessages.firstLoadFailed);
    expect(mocks.notFound).not.toHaveBeenCalled();
  });

  it("sends a visitor without a session to Login, back to these Results", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    await expect(render()).rejects.toMatchObject({ url: `/login?next=${encodeURIComponent(`/results/${ID}`)}` });
    expect(mocks.readResult).not.toHaveBeenCalled();
  });

  describe("document title", () => {
    it("carries the outcome once the Result is read", async () => {
      mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
      expect(await title()).toBe("Practice 1 — 85/100 · WORKING HARD with EXCEL");
      mocks.readResult.mockResolvedValue(stored(PRACTICE_85, "L09-P9"));
      expect(await title()).toBe("L09-P9 — 85/100 · WORKING HARD with EXCEL");
    });

    it("is Results, not indexed, for a failed read, an invalid Result and no Result", async () => {
      mocks.readResult.mockResolvedValue({ ok: false });
      expect(await generateMetadata({ params: Promise.resolve({ attemptId: ID }) })).toEqual({
        title: "Results · WORKING HARD with EXCEL",
        robots: { index: false },
      });
      mocks.readResult.mockResolvedValue(stored({ ...RESULT, score: 100 }));
      expect(await title()).toBe("Results · WORKING HARD with EXCEL");
      mocks.readResult.mockResolvedValue({ ok: true, value: null });
      expect(await title()).toBe("Results · WORKING HARD with EXCEL");
      expect(mocks.notFound).not.toHaveBeenCalled();
    });

    it("is Results without a session, and never redirects", async () => {
      mocks.getSessionUser.mockResolvedValue(null);
      expect(await title()).toBe("Results · WORKING HARD with EXCEL");
      expect(mocks.redirect).not.toHaveBeenCalled();
      expect(mocks.readResult).not.toHaveBeenCalled();
    });
  });
});

describe("Results page — Ujian Akhir (7.5)", () => {
  const HOUR = 3_600_000;
  /** A graded UA attempt started `hour` hours after STARTED, received after 40 minutes. */
  const ua = (id: string, hour: number, score = 95, hintsUsed = 0) => {
    const started = Date.parse(STARTED) + hour * HOUR;
    return {
      id,
      status: "graded",
      startedAt: new Date(started).toISOString(),
      receivedAt: new Date(started + 40 * 60_000).toISOString(),
      deadlineAt: new Date(started + HOUR).toISOString(),
      score,
      hintsUsed,
    };
  };
  const SCORE_95 = buildResult({ points: [5, 25, 25, 45], wrong: [1] });

  it("the 5th pass in a row: the pass variant, the Lulus message, 5/5 and the Lulus tag", async () => {
    expect(SCORE_95.score).toBe(95);
    mocks.readResult.mockResolvedValue(stored(SCORE_95, "UA"));
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [ua("a", -4), ua("b", -3), ua("c", -2), ua("d", -1), ua(ID, 0)] });
    const html = await render();
    expect(mocks.listFinalExamAttempts).toHaveBeenCalledWith(SUPABASE, "user-1");
    expect(html).toMatch(/<h1[^>]*>Ujian Akhir — 95\/100<\/h1>/);
    expect(html).toContain('data-variant="pass"');
    expect(html).toMatch(/data-slot="final-exam-verdict"[^>]*>Selamat, kamu Lulus Ujian Akhir! 5 kali lolos berturut-turut.<\/p>/);
    expect(html).toContain(">5/5 passes in a row</span>");
    expect(html).toContain('data-slot="lulus-tag"');
  });

  it("80 is not a pass for the final exam: calm, why, the counter back to 0, and Lulus kept once reached", async () => {
    mocks.readResult.mockResolvedValue(stored(SCORE_80, "UA"));
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [ua("a", -5), ua("b", -4), ua("c", -3), ua("d", -2), ua("e", -1), ua(ID, 0, 80)] });
    const html = await render();
    expect(html).toContain('data-variant="calm"');
    expect(html).toContain("Belum lolos — butuh skor 90. Penghitung mulai lagi dari 0. Status Lulus-mu tetap.");
    expect(html).toContain(">0/5 passes in a row</span>");
    expect(html).toContain('data-slot="lulus-tag"');
  });

  it("a pass before Lulus: Lolos and n/5, no Lulus tag", async () => {
    mocks.readResult.mockResolvedValue(stored(buildResult(), "UA"));
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: true, value: [ua("a", -2, 70), ua("b", -1), ua(ID, 0, 100)] });
    const html = await render();
    expect(html).toContain('data-variant="pass"');
    expect(html).toContain("Lolos! Skor 90 ke atas, tanpa hint, tepat waktu.");
    expect(html).toContain(">2/5 passes in a row</span>");
    expect(html).not.toContain('data-slot="lulus-tag"');
  });

  it("a failed counter read: the verdict from the Result alone, no counter, Results still render", async () => {
    mocks.readResult.mockResolvedValue(stored(SCORE_95, "UA"));
    mocks.listFinalExamAttempts.mockResolvedValue({ ok: false });
    const html = await render();
    expect(html).toContain('data-variant="pass"');
    expect(html).toContain("Lolos! Skor 90 ke atas, tanpa hint, tepat waktu.");
    expect(html).not.toContain('data-slot="final-exam-counter"');
  });

  it("another item never reads the final exam attempts", async () => {
    mocks.readResult.mockResolvedValue(stored(PRACTICE_85));
    const html = await render();
    expect(mocks.listFinalExamAttempts).not.toHaveBeenCalled();
    expect(html).not.toContain('data-slot="final-exam-standing"');
  });
});
