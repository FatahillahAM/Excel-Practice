// @vitest-environment jsdom
import "@/test/dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  listResultsForTips: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  unstable_rethrow: (error: unknown) => {
    if ((error as { url?: string })?.url) throw error;
  },
}));
vi.mock("@/adapters/supabase/auth", () => ({ getSessionUser: mocks.getSessionUser }));
vi.mock("@/adapters/supabase/server", () => ({ createClient: async () => ({ session: true }) }));
vi.mock("@/adapters/supabase/attempts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/adapters/supabase/attempts")>()),
  listResultsForTips: mocks.listResultsForTips,
}));
vi.mock("../progress", () => ({ loadToday: async () => "2026-11-19" }));

import { PARTIAL_TIPS, PRACTICE_85, V1_NO_TIPS } from "@/core/grading/__fixtures__/results";
import { dailyTips } from "@/core/progress";
import { shellMessages, tipsMessages } from "@/messages/id";
import { loadTips } from "./load-tips";
import { TipsList, TipsSkeleton } from "./tips-list";

const row = (id: string, result: unknown, extra: object = {}) => ({ id, itemId: "L01-P1", result, startedAt: "2026-11-02T01:00:00+00:00", ...extra });
const CHANGED = {
  ...PRACTICE_85,
  questions: PRACTICE_85.questions.map((q, i) => (i === 0 && q.tip ? { ...q, tip: { ...q.tip, id: "l99-lain", title: "Jumlahkan dengan SUM" } } : q)),
};

async function show() {
  return render((await TipsList()) as ReactElement);
}
/** `count` Results rows of one item, each question with a Tip of its own; every third Tip has the shortcut F2. */
const many = (count: number, itemId = "L01-P1") =>
  Array.from({ length: count }, (_, r) =>
    row(`${itemId}-${r}`, {
      ...PRACTICE_85,
      questions: PRACTICE_85.questions.map((q, i) => {
        const n = r * PRACTICE_85.questions.length + i;
        return { ...q, tip: { id: `${itemId.toLowerCase()}-t${n}`, title: `Tip ${n}`, body: `Isi ${n}.`, shortcuts: n % 3 === 0 ? ["F2"] : ["Ctrl+Shift+L"] } };
      }),
    }, { itemId }),
  );
const cards = () => screen.queryAllByRole("article");
const titles = () => cards().map((card) => within(card).getByRole("heading", { level: 3 }).textContent);
const chips = (group: string) => within(screen.getByRole("group", { name: group })).getAllByRole("button");
const chip = (name: string | RegExp) => screen.getByRole("button", { name });
const count = () => document.querySelector('[data-slot="tips-count"]')!;

beforeEach(() => {
  mocks.getSessionUser.mockResolvedValue({ id: "user-1", email: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  mocks.getSessionUser.mockReset();
  mocks.listResultsForTips.mockReset();
  mocks.redirect.mockClear();
});

describe("Tips & Tricks", () => {
  it("renders each Tip once from overlapping Results, with its level and no Soal line", async () => {
    mocks.listResultsForTips.mockResolvedValue({
      ok: true,
      value: [row("b", PRACTICE_85, { startedAt: "2026-11-03T01:00:00+00:00" }), row("a", PARTIAL_TIPS), row("v1", V1_NO_TIPS)],
    });
    await show();
    expect(titles()).toHaveLength(4);
    expect(new Set(titles()).size).toBe(4);
    expect(count().textContent).toBe("4 tips");
    expect(count().getAttribute("aria-live")).toBe("polite");
    expect(screen.getByText("4 tips · 1 level")).toBeTruthy();
    expect(within(cards()[0]).getByText("Level 1")).toBeTruthy();
    expect(screen.queryByText(/Soal/)).toBeNull();
    expect(chips("Filter by level").map((b) => b.textContent)).toEqual(["All levels", "Level 14"]);
    expect(chip("All levels").getAttribute("aria-pressed")).toBe("true");
  });

  it("drops an invalid Result and logs it; an unknown item has no level tag", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("bad", { version: 9 }), row("x", PRACTICE_85, { itemId: "L77-P1" })] });
    await show();
    expect(titles()).toHaveLength(4);
    expect(screen.queryByText("Level 1")).toBeNull();
    expect(vi.mocked(console.error).mock.calls.map((c) => JSON.parse(c[0] as string))).toEqual([{ event: "tips.result_invalid", attemptId: "bad" }]);
  });

  it("narrows by level and search (case-insensitive), and Clear filters restores", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("b", PRACTICE_85), row("c", CHANGED, { itemId: "L77-P1", startedAt: "2026-11-01T00:00:00Z" })] });
    await show();
    expect(titles()).toHaveLength(5);
    fireEvent.click(chip(/^Level 1/));
    expect(chip(/^Level 1/).getAttribute("aria-pressed")).toBe("true");
    expect(chip("All levels").getAttribute("aria-pressed")).toBe("false");
    expect(titles()).toHaveLength(4);
    fireEvent.change(screen.getByLabelText("Search tips"), { target: { value: "  CTRL+D " } });
    expect(titles()).toEqual(["Isi rumus ke bawah sekaligus"]);
    fireEvent.change(screen.getByLabelText("Search tips"), { target: { value: "sum" } });
    expect(titles()).toEqual([]);
    expect(screen.getByText(tipsMessages.noMatch("Level 1", null, "sum"))).toBeTruthy();
    expect(count().textContent).toBe("0 tips");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(titles()).toHaveLength(5);
    expect((screen.getByLabelText("Search tips") as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(screen.getByLabelText("Search tips"));
  });

  it("uses the newer row's content when two rows share a Tip id", async () => {
    const tipOf = (title: string) => ({
      ...PRACTICE_85,
      questions: PRACTICE_85.questions.map((q, i) => ({ ...q, tip: i === 0 && q.tip ? { ...q.tip, id: "kunci-sel", title } : null })),
    });
    mocks.listResultsForTips.mockResolvedValue({
      ok: true,
      value: [row("new", tipOf("Isi B"), { startedAt: "2026-11-03T01:00:00+00:00" }), row("old", tipOf("Isi A"))],
    });
    await show();
    expect(titles()).toEqual(["Isi B"]);
  });

  it("offers only All levels when every card's item is unknown, and still shows the cards", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("x", PRACTICE_85, { itemId: "L77-P1" })] });
    await show();
    expect(chips("Filter by level").map((b) => b.textContent)).toEqual(["All levels"]);
    expect(titles()).toHaveLength(4);
  });

  it("shows the search-only no-match line", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("b", PRACTICE_85)] });
    await show();
    fireEvent.change(screen.getByLabelText("Search tips"), { target: { value: "xyz" } });
    expect(screen.getByText(tipsMessages.noMatch(null, null, "xyz"))).toBeTruthy();
  });

  it("filters by one shortcut at a time, together with the level; a second click takes it off", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [...many(2), ...many(1, "L02-P1")] });
    await show();
    expect(chips("Filter by shortcut").map((b) => b.textContent)).toEqual(["Ctrl+Shift+L", "F2"]);
    fireEvent.click(chip("F2"));
    expect(chip("F2").getAttribute("aria-pressed")).toBe("true");
    const all = titles().length;
    fireEvent.click(chip(/^Level 2/));
    expect(titles().length).toBeLessThan(all);
    for (const card of cards()) {
      expect(card.querySelector('[data-shortcut="F2"]')).toBeTruthy();
      expect(within(card).getByText("Level 2")).toBeTruthy();
    }
    fireEvent.click(chip("Ctrl+Shift+L"));
    expect(chip("F2").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(chip("Ctrl+Shift+L"));
    expect(titles()).toHaveLength(PRACTICE_85.questions.length);
  });

  it("has an Ujian Akhir chip when its Results have Tips", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [...many(1, "UA"), ...many(1)] });
    await show();
    const [, , exam] = chips("Filter by level");
    expect(exam.textContent).toBe(`Ujian Akhir${PRACTICE_85.questions.length}`);
    fireEvent.click(exam);
    expect(titles()).toHaveLength(PRACTICE_85.questions.length);
    expect(within(cards()[0]).getByText("Ujian Akhir")).toBeTruthy();
  });

  it("shows 24 at a time: Show more tips moves the focus to the first new card, another filter starts over", async () => {
    const rows = many(8);
    const total = 8 * PRACTICE_85.questions.length;
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: rows });
    await show();
    expect(titles()).toHaveLength(24);
    expect(count().textContent).toBe(`${total} tips`);
    fireEvent.click(chip("Show more tips"));
    expect(titles()).toHaveLength(Math.min(48, total));
    expect(document.activeElement).toBe(within(cards()[24]).getByRole("heading"));
    expect(screen.queryByRole("button", { name: "Show more tips" }) === null).toBe(total <= 48);
    fireEvent.click(chip(/^Level 1/));
    expect(titles()).toHaveLength(24);
  });

  it("features the Dashboard's Tip of the day, whatever the filters", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: many(4) });
    const loaded = await loadTips();
    if (loaded.status !== "loaded") throw new Error(loaded.status);
    await show();
    const featured = () => screen.getByRole("region", { name: "Tip of the day · Level 1" });
    const [pick] = dailyTips(loaded.tips, "2026-11-19", 1);
    expect(within(featured()).getByRole("heading", { level: 3 }).textContent).toBe(pick.tip.title);
    fireEvent.change(screen.getByLabelText("Search tips"), { target: { value: "xyz" } });
    expect(featured()).toBeTruthy();
  });

  it("offers Show more only on a body that does not fit", async () => {
    let measure = () => {};
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { measure = callback; }
      observe() {}
      disconnect() {}
    });
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("one", { ...PRACTICE_85, questions: PRACTICE_85.questions.map((q, i) => (i === 0 ? q : { ...q, tip: null })) })] });
    await show();
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
    const body = cards()[0].querySelector("p")!;
    vi.spyOn(body, "scrollHeight", "get").mockReturnValue(120);
    vi.spyOn(body, "clientHeight", "get").mockReturnValue(80);
    act(() => measure());
    fireEvent.click(chip("Show more"));
    expect(body.dataset.open).toBe("");
    fireEvent.click(chip("Show less"));
    expect(body.dataset.open).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it("measures again when the web font is in: the box keeps its size, so no resize tells", async () => {
    vi.stubGlobal("ResizeObserver", class {
      observe() {}
      disconnect() {}
    });
    const { promise, resolve } = Promise.withResolvers<void>();
    Object.defineProperty(document, "fonts", { configurable: true, value: { ready: promise } });
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: many(1).slice(0, 1) });
    await show();
    const body = cards()[0].querySelector("p")!;
    vi.spyOn(body, "scrollHeight", "get").mockReturnValue(120);
    vi.spyOn(body, "clientHeight", "get").mockReturnValue(80);
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
    await act(async () => resolve());
    expect(chip("Show more")).toBeTruthy();
    Reflect.deleteProperty(document, "fonts");
    vi.unstubAllGlobals();
  });

  it("shows the empty line when there are no rows at all", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [] });
    await show();
    expect(screen.getByText(shellMessages.tipsEmpty)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to Dashboard" }).getAttribute("href")).toBe("/dashboard");
  });

  it("shows the empty line with a Dashboard link and no filter controls", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: true, value: [row("v1", V1_NO_TIPS)] });
    await show();
    expect(screen.getByText(shellMessages.tipsEmpty)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to Dashboard" }).getAttribute("href")).toBe("/dashboard");
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByLabelText("Search tips")).toBeNull();
  });

  it("shows the first-load alert with Try again when the read fails", async () => {
    mocks.listResultsForTips.mockResolvedValue({ ok: false });
    await show();
    expect(screen.getByRole("alert").textContent).toBe(shellMessages.firstLoadFailed);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/tips");
  });

  it("sends a visitor without a session to login with next=/tips", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    await expect(TipsList()).rejects.toMatchObject({ url: expect.stringContaining("next=%2Ftips") });
  });

  it("renders a card-grid skeleton hidden from assistive tech", () => {
    const { container } = render(<TipsSkeleton />);
    expect(container.querySelector('[data-slot="tips-skeleton"]')!.getAttribute("aria-hidden")).toBe("true");
  });
});
