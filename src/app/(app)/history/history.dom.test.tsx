// @vitest-environment jsdom
import "@/test/dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  loadHistory: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  }),
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("../progress", () => ({ loadHistory: mocks.loadHistory }));
vi.mock("@/lib/request-now", () => ({ requestNow: () => new Date("2026-12-29T03:00:00Z") }));

import type { HistoryAttempt } from "@/core/progress";
import { historyMessages, shellMessages } from "@/messages/id";
import { HistoryList, HistorySkeleton } from "./history-list";

/** An attempt of 10 minutes received `hours` before 10:00 on 29 Dec in Jakarta. */
const attempt = (hours: number, extra: Partial<HistoryAttempt> = {}): HistoryAttempt => {
  const received = Date.parse("2026-12-29T03:00:00Z") - hours * 3_600_000;
  return {
    id: `a${hours}`,
    itemId: "L01-P1",
    status: "graded",
    score: 100,
    hintsUsed: 0,
    startedAt: new Date(received - 600_000).toISOString(),
    receivedAt: new Date(received).toISOString(),
    deadlineAt: null,
    ...extra,
  };
};

async function show(attempts: HistoryAttempt[]) {
  mocks.loadHistory.mockResolvedValue({ attempts, timeZone: "Asia/Jakarta" });
  return render((await HistoryList()) as ReactElement);
}
const rows = () => Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-slot="history-row"]'));
/** A filter chip by its text and count ("Test 1"). */
const chip = (text: string) =>
  within(screen.getByRole("group", { name: "Filter attempts" }))
    .getAllByRole("button")
    .find((button) => Array.from(button.childNodes, (node) => node.textContent).join(" ") === text)!;
const count = () => document.querySelector('[data-slot="history-count"]')!.textContent;

beforeEach(() => mocks.loadHistory.mockReset());
afterEach(() => mocks.redirect.mockClear());

describe("History", () => {
  it("shows the numbers, the chart and the rows by day", async () => {
    const { container } = await show([
      attempt(1, { itemId: "L01-T", score: 88 }),
      attempt(2, { score: 72, hintsUsed: 2 }),
      attempt(12, { score: 100, itemId: "L01-P2" }),
      attempt(80, { score: 0 }),
    ]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("History");
    expect(container.querySelector('[data-slot="history-stats"]')!.textContent).toBe("4 Graded attempts65 Average score1 Score of 10040m Time practised");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Last 4 attempts", "Today", "Yesterday", "Sabtu, 26 Des 2026"]);

    const chart = screen.getByRole("img", { name: "Scores of the last 4 attempts, between 0 and 100" });
    // Oldest on the left.
    expect(Array.from(chart.querySelectorAll("i")).map((bar) => bar.style.height)).toEqual(["0%", "100%", "72%", "88%"]);
    expect(chart.querySelectorAll("i[data-pass]")).toHaveLength(2);
    expect(chart.querySelectorAll('i[data-kind="test"]')).toHaveLength(1);
    expect(chart.querySelector(".hy-line")!.textContent).toBe("80");

    expect(rows().map((a) => a.getAttribute("href"))).toEqual(["/history/a1", "/history/a2", "/history/a12", "/history/a80"]);
    expect(rows().map((a) => a.querySelector(".hy-score")!.getAttribute("data-band"))).toEqual(["hi", "mid", "hi", "lo"]);
    expect(within(rows()[0]).getByText("Passed")).toBeTruthy();
    expect(within(rows()[1]).getByText("2 hints")).toBeTruthy();
    expect(rows()[2].querySelector(".hy-pills")).toBeNull();
    expect(screen.getByRole("link", { name: "Level 1 · Practice 1, Fondasi, Today 08:00, score 72/100, time 10:00, 2 hints" })).toBe(rows()[1]);
  });

  it("the chart takes the newest 14 and names an Ujian Akhir in it", async () => {
    await show([...Array.from({ length: 15 }, (_, i) => attempt(i + 2)), attempt(1, { itemId: "UA", score: 40 })]);
    const chart = screen.getByRole("img", { name: "Scores of the last 14 attempts, between 40 and 100" });
    expect(chart.querySelectorAll("i")).toHaveLength(14);
    expect(screen.getByText("Test and Ujian Akhir")).toBeTruthy();
  });

  it.each([
    [1, "Scores of the last attempt, 100"],
    [3, "Scores of the last 3 attempts, all 100"],
  ])("%i equal scores in words", async (n, name) => {
    await show(Array.from({ length: n }, (_, i) => attempt(i)));
    expect(screen.getByRole("img", { name })).toBeTruthy();
  });

  it("filters by kind with counts; an empty filter offers all of them again", async () => {
    await show([attempt(1, { itemId: "L01-T" }), attempt(2), attempt(3)]);
    expect(chip("All 3").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(chip("Test 1"));
    expect(rows().map((a) => a.getAttribute("href"))).toEqual(["/history/a1"]);
    expect(count()).toBe("Showing 1 of 1");
    fireEvent.click(chip("Ujian Akhir 0"));
    expect(rows()).toHaveLength(0);
    expect(screen.getByText(historyMessages.noneInFilter)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show all attempts" }));
    expect(rows()).toHaveLength(3);
  });

  it("shows 20 at a time, moves the focus to the first new row, and starts over with another filter", async () => {
    await show(Array.from({ length: 45 }, (_, i) => attempt(i)));
    expect(rows()).toHaveLength(20);
    expect(count()).toBe("Showing 20 of 45");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(rows()).toHaveLength(40);
    expect(document.activeElement).toBe(rows()[20]);
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(count()).toBe("Showing 45 of 45");
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
    fireEvent.click(chip("Practice 45"));
    expect(rows()).toHaveLength(20);
  });

  it("empty: one line and the Dashboard link", async () => {
    await show([]);
    expect(screen.getByText(shellMessages.historyEmpty)).toBeTruthy();
    expect(screen.getByRole("link").getAttribute("href")).toBe("/dashboard");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("failed: the first-load alert with Try again, under the title", async () => {
    mocks.loadHistory.mockResolvedValue("failed");
    render((await HistoryList()) as ReactElement);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("History");
    expect(screen.getByRole("alert").textContent).toBe(shellMessages.firstLoadFailed);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/history");
  });

  it("redirects to login with next=/history without a session", async () => {
    mocks.loadHistory.mockResolvedValue(null);
    await expect(HistoryList()).rejects.toMatchObject({ url: "/login?next=%2Fhistory" });
  });

  it("the Skeleton keeps the title and hides its shapes", () => {
    const { container } = render(<HistorySkeleton />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("History");
    expect(container.querySelector('[data-slot="history-skeleton"]')!.getAttribute("aria-hidden")).toBe("true");
  });
});
