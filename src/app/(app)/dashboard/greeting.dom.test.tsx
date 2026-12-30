// @vitest-environment jsdom
import "@/test/dom";
import { act, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "@/components/shell/user-name";
import { LangProvider } from "@/messages/client";
import { en } from "@/messages/en";
import { id } from "@/messages/id";
import { ClockCard, Greeting, StatusLine } from "./greeting";

const JAKARTA = "Asia/Jakarta";
const NOW = Date.parse("2026-12-31T12:42:20Z"); // Thursday 19:42:20 in Jakarta
const time = () => document.querySelector("time")!.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("greeting and clock", () => {
  it.each([
    [0, "Still up", "pagi ini"],
    [3, "Still up", "pagi ini"],
    [4, "Good morning", "pagi ini"],
    [10, "Good morning", "pagi ini"],
    [11, "Good afternoon", "siang ini"],
    [15, "Good afternoon", "sore ini"],
    [17, "Good afternoon", "sore ini"],
    [18, "Good evening", "malam ini"],
    [23, "Good evening", "malam ini"],
  ])("hour %i: %s, %s", (hour, greeting, part) => {
    expect(en.dashboard.greeting(hour)).toBe(greeting);
    expect(id.dashboard.dayPart(hour)).toBe(part);
  });

  it("the profile's zone, not the device's: greeting, time, date, zone; in both languages", () => {
    const all = (
      <AccountProvider account={{ name: "El Zavier", method: "google", owner: false }}>
        <Greeting zone={JAKARTA} serverNow={NOW} />
        <ClockCard zone={JAKARTA} serverNow={NOW} zoneLabel="WIB · Jakarta" />
        <StatusLine line={{ kind: "keep", days: 12 }} zone={JAKARTA} serverNow={NOW} />
      </AccountProvider>
    );
    const { unmount } = render(all);
    expect(screen.getByText("Good evening, El Zavier")).toBeTruthy();
    expect(time()).toBe("19:42");
    expect(screen.getByText("Thursday, 31 December 2026")).toBeTruthy();
    expect(screen.getByText("WIB · Jakarta")).toBeTruthy();
    expect(screen.getByText("One practice tonight keeps your 12-day streak going.")).toBeTruthy();
    unmount();
    render(<LangProvider lang="id">{all}</LangProvider>);
    expect(screen.getByText("Selamat malam, El Zavier")).toBeTruthy();
    expect(screen.getByText("Kamis, 31 Desember 2026")).toBeTruthy();
    expect(screen.getByText("Satu latihan malam ini cukup buat jaga 12 hari beruntunmu.")).toBeTruthy();
  });

  it("ticks on the minute, follows a returning tab, and stops when unmounted", async () => {
    const { unmount } = render(<ClockCard zone={JAKARTA} serverNow={NOW} zoneLabel={null} />);
    await act(async () => void (await vi.advanceTimersByTimeAsync(39_000)));
    expect(time()).toBe("19:42");
    await act(async () => void (await vi.advanceTimersByTimeAsync(1_000)));
    expect(time()).toBe("19:43");
    await act(async () => void (await vi.advanceTimersByTimeAsync(60_000)));
    expect(time()).toBe("19:44");
    vi.setSystemTime(NOW + 3 * 3_600_000);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(time()).toBe("22:42");
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("hydrates without a mismatch when the browser's minute (or clock) differs from the server's", async () => {
    const node = <ClockCard zone={JAKARTA} serverNow={NOW} zoneLabel="WIB · Jakarta" />;
    const container = document.createElement("div");
    container.innerHTML = renderToString(node);
    document.body.append(container);
    expect(time()).toBe("19:42");
    vi.setSystemTime(NOW + 5 * 60_000);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    const root = await act(async () => hydrateRoot(container, node, { onRecoverableError: recoverable }));
    expect(time()).toBe("19:47");
    expect(recoverable).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it("without a zone the server shows no time; the browser then shows the device's", () => {
    const node = <ClockCard zone={null} serverNow={null} zoneLabel={null} />;
    expect(renderToString(node)).toContain("--:--");
    render(node);
    expect(time()).toMatch(/^\d\d:42$/);
    expect(document.querySelector(".db-tag")).toBeNull();
  });
});
