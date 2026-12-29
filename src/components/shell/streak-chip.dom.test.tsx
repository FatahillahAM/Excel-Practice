// @vitest-environment jsdom
import "@/test/dom";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ loadStreak: vi.fn(), router: { refresh: vi.fn() } }));
vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("@/app/(app)/progress", () => ({ loadStreak: mocks.loadStreak }));

import { HeaderStreak } from "@/app/(app)/header-streak";
import { streakOverview } from "@/core/progress";
import { streakMessages } from "@/messages/id";
import { StreakChip } from "./streak-chip";

const at = (now: string, gradedDays: string[], freezes: string[] = []) => streakOverview({ gradedDays, freezes, now: new Date(now), zone: "Asia/Jakarta" });
const days = (count: number, last: number) => Array.from({ length: count }, (_, i) => `2026-11-${String(last - i).padStart(2, "0")}`);
const RISK = at("2026-11-19T13:00:00Z", days(12, 18));
const DONE = at("2026-11-19T13:00:00Z", days(13, 19));
const chip = () => screen.getByRole("button", { name: /^Streak:/ });

afterEach(() => {
  vi.useRealTimers();
  mocks.router.refresh.mockReset();
});

describe("Streak Chip", () => {
  it("is named by its count and today's state, with the dot only while today is not covered", () => {
    const { unmount } = render(<StreakChip view={RISK} />);
    expect(chip().getAttribute("aria-label")).toBe("Streak: 12 days, not yet today. Open streak details");
    expect(chip().getAttribute("aria-expanded")).toBe("false");
    expect(chip().querySelector(".st-chip-dot")).toBeTruthy();
    unmount();
    render(<StreakChip view={DONE} />);
    expect(chip().getAttribute("aria-label")).toBe("Streak: 13 days, done today. Open streak details");
    expect(chip().querySelector(".st-chip-dot")).toBeNull();
  });

  it("opens the popover with focus on Close; Esc closes it and returns focus to the chip", async () => {
    render(<StreakChip view={RISK} />);
    const user = userEvent.setup();
    await user.click(chip());
    expect(chip().getAttribute("aria-expanded")).toBe("true");
    const popover = screen.getByRole("dialog", { name: "12 day streak" });
    expect(document.activeElement).toBe(within(popover).getByRole("button", { name: "Close streak details" }));
    expect(popover.textContent).toMatch(/Not yet today · (4h 0m|3h 59m) left/);
    expect(popover.textContent).toContain("Next milestone · 14 days2 to go");
    expect(popover.textContent).toContain("Dua hari lagi tembus 14 hari. Jangan putus, ya!");
    expect(popover.textContent).toContain("2 of 2 freezes left");
    expect(within(popover).getByRole("link", { name: "Open Dashboard" }).getAttribute("href")).toBe("/dashboard");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(chip().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(chip());
  });

  it("Close closes it too", async () => {
    render(<StreakChip view={RISK} />);
    const user = userEvent.setup();
    await user.click(chip());
    await user.click(screen.getByRole("button", { name: "Close streak details" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(chip());
  });

  it("no streak: how to start one instead of the milestone cheer", async () => {
    render(<StreakChip view={at("2026-11-19T13:00:00Z", [])} />);
    await userEvent.setup().click(chip());
    expect(screen.getByRole("dialog").textContent).toContain(streakMessages.noStreak);
    expect(screen.getByRole("dialog").textContent).not.toContain("Jangan putus");
  });

  it("the time left goes on from when the page loaded; at local midnight the page refreshes once", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-11-19T13:00:00Z") });
    render(<StreakChip view={RISK} />);
    await act(async () => void (await vi.advanceTimersByTimeAsync(3_600_000)));
    act(() => chip().click());
    expect(screen.getByRole("dialog").textContent).toContain("3h 0m left");
    act(() => chip().click());
    expect(mocks.router.refresh).not.toHaveBeenCalled();
    await act(async () => void (await vi.advanceTimersByTimeAsync(3 * 3_600_000)));
    expect(mocks.router.refresh).toHaveBeenCalledTimes(1);
  });

  it("a laptop that slept over midnight: the returning tab refreshes once, not before midnight", () => {
    vi.useFakeTimers({ now: Date.parse("2026-11-19T13:00:00Z") });
    render(<StreakChip view={RISK} />);
    const back = () => act(() => void document.dispatchEvent(new Event("visibilitychange")));
    vi.setSystemTime(Date.parse("2026-11-19T16:00:00Z")); // 23:00; the timer did not run
    back();
    expect(mocks.router.refresh).not.toHaveBeenCalled();
    vi.setSystemTime(Date.parse("2026-11-19T23:00:00Z"));
    back();
    back();
    expect(mocks.router.refresh).toHaveBeenCalledTimes(1);
  });

  it("open over midnight: the refreshed day brings its own time left", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-11-19T16:30:00Z") });
    const { rerender } = render(<StreakChip view={at("2026-11-19T16:30:00Z", days(13, 19))} />);
    act(() => chip().click());
    expect(screen.getByRole("dialog").textContent).toContain("Done today");
    await act(async () => void (await vi.advanceTimersByTimeAsync(30 * 60_000)));
    rerender(<StreakChip view={at("2026-11-19T17:00:00Z", days(13, 19))} />);
    expect(screen.getByRole("dialog").textContent).toContain("Not yet today · 24h 0m left");
  });
});

describe("HeaderStreak", () => {
  it("the chip from the shared read; no chip without a session or when the read failed", async () => {
    mocks.loadStreak.mockResolvedValue(RISK);
    render((await HeaderStreak()) as ReactElement);
    expect(chip().textContent).toBe("12");
    mocks.loadStreak.mockResolvedValue("failed");
    expect(await HeaderStreak()).toBeNull();
    mocks.loadStreak.mockResolvedValue(null);
    expect(await HeaderStreak()).toBeNull();
  });
});
