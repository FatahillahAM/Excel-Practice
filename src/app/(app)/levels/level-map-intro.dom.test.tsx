// @vitest-environment jsdom
import "@/test/dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INTRO_MS, LevelMapIntro } from "./level-map-intro";

const REDUCE = "(prefers-reduced-motion: reduce)";
const original = window.matchMedia;
function osReduce(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: matches && query === REDUCE,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

const intro = () => document.querySelector<HTMLElement>('[data-slot="level-map-intro"]')!;
const replay = () => screen.queryByRole("button", { name: "Replay intro" });
const show = (onClick?: () => void) =>
  render(
    <LevelMapIntro scene={<div data-testid="scene" />}>
      <button type="button" onClick={onClick}>
        Level 1
      </button>
    </LevelMapIntro>,
  );

describe("LevelMapIntro (9.2 opener)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    osReduce(false);
  });
  afterEach(() => {
    vi.useRealTimers();
    window.matchMedia = original;
    delete document.documentElement.dataset.motion;
  });

  it("plays from the start and ends by itself after the opener", async () => {
    show();
    expect(intro().dataset.intro).toBe("play");
    expect(screen.getByTestId("scene")).toBeTruthy();
    await act(() => vi.advanceTimersByTimeAsync(INTRO_MS - 100));
    expect(intro().dataset.intro).toBe("play");
    await act(() => vi.advanceTimersByTimeAsync(100));
    expect(intro().dataset.intro).toBe("done");
  });

  it.each([
    ["a key", () => fireEvent.keyDown(window, { key: "a" })],
    ["a click", () => fireEvent.click(screen.getByRole("button", { name: "Level 1" }))],
    ["the wheel", () => fireEvent.wheel(window)],
    ["a touch scroll", () => fireEvent.touchMove(window)],
  ])("%s skips to the end frame", (_name, input) => {
    show();
    act(() => input());
    expect(intro().dataset.intro).toBe("done");
  });

  it("a press alone does not skip (the end frame would move things under the pointer before the click lands)", () => {
    show();
    act(() => {
      fireEvent.pointerDown(screen.getByRole("button", { name: "Level 1" }));
      fireEvent.touchStart(window);
    });
    expect(intro().dataset.intro).toBe("play");
  });

  it("the click that skips still reaches what was clicked, once", () => {
    const onClick = vi.fn();
    show(onClick);
    act(() => fireEvent.click(screen.getByRole("button", { name: "Level 1" })));
    expect(intro().dataset.intro).toBe("done");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Replay intro plays it again (after one painted end frame)", async () => {
    show();
    act(() => fireEvent.keyDown(window, { key: "Escape" }));
    expect(intro().dataset.intro).toBe("done");
    const button = replay()!;
    expect(button.textContent).toBe("Replay intro");
    act(() => button.click());
    await act(() => vi.advanceTimersByTimeAsync(40));
    expect(intro().dataset.intro).toBe("play");
    await act(() => vi.advanceTimersByTimeAsync(INTRO_MS));
    expect(intro().dataset.intro).toBe("done");
  });

  it("OS reduced motion: no opener and no Replay intro", () => {
    osReduce(true);
    show();
    expect(intro().dataset.intro).toBe("done");
    expect(replay()).toBeNull();
  });

  it("the Settings switch (data-motion=\"reduce\"): no opener and no Replay intro", () => {
    document.documentElement.dataset.motion = "reduce";
    show();
    expect(intro().dataset.intro).toBe("done");
    expect(replay()).toBeNull();
  });

  it("turning Reduce motion on hides Replay intro", async () => {
    show();
    expect(replay()).not.toBeNull();
    document.documentElement.dataset.motion = "reduce";
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(replay()).toBeNull();
  });
});
