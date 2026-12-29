// @vitest-environment jsdom
import "@/test/dom";
import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./start-actions", () => ({ startAttempt: vi.fn(async () => ({ status: "idle" as const })) }));

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import { bestScores, levelProgress, records, type GradedAttempt } from "@/core/progress";
import { en } from "@/messages/en";
import { INLINE_CLASS, POP_TO_PANEL_MS, SHEET_CLASS, SWAP_OUT_MS, PANEL_OUT_MS } from "./level-map-client";
import { LevelMapView, SIDE_TRACK_NAME } from "./level-map";

let n = 0;
const at = (itemId: string, score = 90, seconds = 600): GradedAttempt => {
  n += 1;
  const start = Date.parse("2026-11-02T01:00:00Z") + n * 3_600_000;
  return { id: `a${n}`, itemId, score, startedAt: new Date(start).toISOString(), receivedAt: new Date(start + seconds * 1000).toISOString() };
};
const practices = (level: number, count = 5) => Array.from({ length: count }, (_, i) => at(`L0${level}-P${i + 1}`));
const passLevel = (level: number) => [...practices(level), at(`L0${level}-T`, 90)];

function show(attempts: GradedAttempt[]) {
  return render(
    <LevelMapView
      progress={levelProgress(attempts, FIXTURE_LEVELS)}
      modules={FIXTURE_LEVELS}
      records={records(attempts)}
      bestScores={bestScores(attempts)}
    />,
  );
}
const path = () => screen.getByRole("navigation", { name: "Level path" });
// The level, Final Exam and side-track nodes (the Test nodes after each level have their own tests).
const allButtons = () => within(path()).getAllByRole("button");
const nodeButtons = () => allButtons().filter((button) => button.getAttribute("data-kind") !== "test");
const testButtons = () => allButtons().filter((button) => button.getAttribute("data-kind") === "test");
const hexOf = (button: HTMLElement) => button.querySelector<HTMLElement>(".hx")!;
const states = () => nodeButtons().map((button) => button.getAttribute("data-state"));
const openSheet = () => [...document.querySelectorAll<HTMLElement>("[data-inline]")].filter((sheet) => !sheet.hidden);

/**
 * `window.matchMedia` for a window `width` px wide: min/max-width, a coarse
 * pointer (a phone or tablet) and reduced motion. Every suite starts on a
 * 1280 px laptop with reduced motion (no pop → panel delay, no slides), so
 * the behavior tests need no timers; the motion suite turns it on.
 */
const originalMatchMedia = window.matchMedia;
function mockMedia({ width, coarse = false, reduce = true }: { width: number; coarse?: boolean; reduce?: boolean }) {
  const matches = (query: string) =>
    query.split(/\s+and\s+/).every((part) => {
      const bound = part.match(/\((min|max)-width:\s*(\d+)px\)/);
      if (bound) return bound[1] === "min" ? width >= Number(bound[2]) : width <= Number(bound[2]);
      if (/pointer:\s*coarse/.test(part)) return coarse;
      if (/prefers-reduced-motion:\s*reduce/.test(part)) return reduce;
      return false;
    });
  window.matchMedia = ((query: string) => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}
beforeEach(() => mockMedia({ width: 1280 }));
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("Level Map node states (fixture progress)", () => {
  it("new account: L1 active, L2–4 locked, L5–9 Under Construction, Final Exam locked (Test L09 not passed), the side track Under construction", () => {
    show([]);
    expect(states()).toEqual([
      "active",
      "locked",
      "locked",
      "locked",
      ...Array(5).fill("under_construction"),
      "locked",
      "under_construction",
    ]);
    const buttons = nodeButtons();
    expect(buttons.filter((button) => button.hasAttribute("aria-current"))).toHaveLength(1);
    expect(buttons[0].getAttribute("aria-current")).toBe("step");
    expect(buttons[9].textContent).toContain("Final Exam");
    // The side track comes last in tab order.
    expect(buttons[10].textContent).toContain(SIDE_TRACK_NAME);
    expect(allButtons().at(-1)).toBe(buttons[10]);
    expect(buttons[10].closest('[data-slot="side-track"]')).not.toBeNull();
  });

  it("names nodes from their visible spans and describes a locked node by its reason", () => {
    show([]);
    expect(screen.getByRole("button", { name: "Level 1 Fixture 1 Active 0/5 practices done" })).toBeTruthy();
    const l3 = nodeButtons()[2];
    expect(document.getElementById(l3.getAttribute("aria-describedby")!)?.textContent).toBe("Pass the Level 2 Test to unlock.");
    expect(l3.getAttribute("aria-current")).toBeNull();
  });

  it("Test L1 passed: L1 passed, L2 active with aria-current", () => {
    show(passLevel(1));
    expect(states().slice(0, 4)).toEqual(["passed", "active", "locked", "locked"]);
    expect(nodeButtons()[1].getAttribute("aria-current")).toBe("step");
    expect(nodeButtons().filter((button) => button.hasAttribute("aria-current"))).toHaveLength(1);
  });

  it("V1 complete: L1–4 passed, no aria-current, Level 4's panel open with the V1 end line", () => {
    show([1, 2, 3, 4].flatMap(passLevel));
    expect(states().slice(0, 4)).toEqual(["passed", "passed", "passed", "passed"]);
    expect(nodeButtons().some((button) => button.hasAttribute("aria-current"))).toBe(false);
    expect(openSheet()).toHaveLength(1);
    expect(within(openSheet()[0]).getByText("Level 4 complete — Level 5 is coming soon")).toBeTruthy();
  });
});

describe("Level Map panel", () => {
  it("opens on the active level by default, with Start one click away and focus left alone", () => {
    show(practices(1, 2));
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("1");
    expect(within(sheet).getByText(/Level 1 · Active/)).toBeTruthy();
    expect(within(sheet).getAllByRole("button", { name: "Start Practice 3" }).length).toBeGreaterThan(0);
    expect(document.activeElement).toBe(document.body);
    expect(nodeButtons()[0].getAttribute("aria-expanded")).toBe("true");
  });

  it("5 practices done: Start Test, eyebrow Active", () => {
    show(practices(1));
    const [sheet] = openSheet();
    expect(within(sheet).getAllByRole("button", { name: "Start Test" }).length).toBeGreaterThan(0);
    expect(sheet.querySelector('[data-slot="panel-eyebrow"]')?.textContent).toBe("Level 1 · Active");
  });

  it("a locked node opens a read-only panel with the reason and no Start; focus goes to its heading", async () => {
    const user = userEvent.setup();
    show([]);
    await user.click(nodeButtons()[2]);
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("3");
    expect(sheet.querySelector('[data-slot="panel-eyebrow"]')?.textContent).toBe("Level 3 · Locked");
    expect(within(sheet).getByText(en.levels.locked(2))).toBeTruthy();
    expect(en.levels.locked(2)).toBe("Pass the Level 2 Test to unlock.");
    expect(within(sheet).queryByRole("button", { name: /Start|Practice again/ })).toBeNull();
    expect(document.activeElement).toBe(within(sheet).getByRole("heading", { level: 2 }));
  });

  it("an Under Construction node (L5, side track) shows the Tag and no Start", async () => {
    const user = userEvent.setup();
    show([]);
    for (const index of [4, 10]) {
      await user.click(nodeButtons()[index]);
      const [sheet] = openSheet();
      expect(sheet.querySelector('[data-slot="under-construction-tag"]')?.textContent).toBe("Under construction");
      expect(within(sheet).queryByRole("button", { name: /Start|Practice again/ })).toBeNull();
    }
  });

  it("Enter on a node opens it; Close and Escape return focus to the node", async () => {
    const user = userEvent.setup();
    show([]);
    const l2 = nodeButtons()[1];
    l2.focus();
    await user.keyboard("{Enter}");
    expect(openSheet()[0].getAttribute("data-inline")).toBe("2");
    expect(document.activeElement?.tagName).toBe("H2");
    await user.click(within(openSheet()[0]).getByRole("button", { name: "Close panel" }));
    expect(openSheet()).toHaveLength(0);
    expect(document.activeElement).toBe(l2);
    expect(l2.getAttribute("aria-expanded")).toBe("false");

    const l5 = nodeButtons()[4];
    await user.click(l5);
    await user.keyboard("{Escape}");
    expect(openSheet()).toHaveLength(0);
    expect(document.activeElement).toBe(l5);
  });

  it("shows best score and record time per row", () => {
    const attempts = [at("L01-P1", 70, 754), at("L01-P1", 95, 900), at("L01-P2", 80, 65)];
    show(attempts);
    const [sheet] = openSheet();
    const rows = within(within(sheet).getByRole("list", { name: "Practices" })).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    const cells = (row: HTMLElement) => [...row.querySelectorAll("dd")].map((dd) => dd.textContent);
    expect(cells(rows[0])).toEqual(["95", "12:34"]);
    expect(cells(rows[1])).toEqual(["80", "01:05"]);
    expect(cells(rows[2])).toEqual(["—", "—"]);
    expect(cells(rows[5])).toEqual(["—", "—"]);
  });

  it("Escape closes the inline panel even when focus is outside it, back to the node", async () => {
    const user = userEvent.setup();
    show([]);
    const l3 = nodeButtons()[2];
    await user.click(l3);
    (document.activeElement as HTMLElement).blur();
    expect(document.activeElement).toBe(document.body);
    await user.keyboard("{Escape}");
    expect(openSheet()).toHaveLength(0);
    expect(document.activeElement).toBe(l3);
  });

  it("the inline panel column is hidden below 1024 px (the sheets take over)", () => {
    show([]);
    expect(openSheet()[0].parentElement!.className).toBe(INLINE_CLASS);
    expect(INLINE_CLASS).toContain("max-lg:hidden");
  });

  it("the side track is the last node in the DOM, placed right of Level 8 with a dashed spur", () => {
    show([]);
    const items = within(path()).getAllByRole("listitem");
    const last = items.at(-1)!;
    const l8 = items.find((item) => item.querySelector('[data-node="8"]'))!;
    expect(last.getAttribute("data-slot")).toBe("side-track");
    expect(Number(last.style.getPropertyValue("--x"))).toBeGreaterThan(Number(l8.style.getPropertyValue("--x")));
    expect(Number(last.style.getPropertyValue("--y"))).toBe(Number(l8.style.getPropertyValue("--y")) - 10);
    expect(path().querySelector(".lm-spur")).not.toBeNull();
  });
});

// 9.2: 3D hex nodes, Test nodes on the path, the current node, the road, press/pop/shake.
describe("Level Map hex nodes (9.2)", () => {
  const hexStates = () => allButtons().map((button) => `${button.getAttribute("data-node")}:${hexOf(button).getAttribute("data-hex")}`);
  const current = () => allButtons().filter((button) => hexOf(button).hasAttribute("data-current"));
  const callout = (button: HTMLElement) => button.querySelector(".lm-callout")?.textContent;

  it("every node has a hex face for its state, the Test of each level right after it", () => {
    show([...passLevel(1), ...practices(2, 2)]);
    expect(hexStates()).toEqual([
      "1:passed",
      "test-1:passed",
      "2:active",
      "test-2:locked",
      "3:locked",
      "test-3:locked",
      "4:locked",
      "test-4:locked",
      ...[5, 6, 7, 8, 9].flatMap((n) => [`${n}:uc`, `test-${n}:uc`]),
      "final:locked",
      "side:uc",
    ]);
    expect(hexOf(nodeButtons()[9]).hasAttribute("data-final")).toBe(true);
    // The hex is decoration: the button is named by its label.
    for (const button of allButtons()) expect(hexOf(button).getAttribute("aria-hidden")).toBe("true");
  });

  it("names a Test node from its label, with its status line and, while locked, the reason", () => {
    show([...passLevel(1), ...practices(2, 2)]);
    const [t1, t2, t3] = testButtons();
    expect(t1).toBe(screen.getByRole("button", { name: "Test Level 1 Passed · 90" }));
    expect(t2).toBe(screen.getByRole("button", { name: "Test Level 2 3 to go" }));
    expect(document.getElementById(t2.getAttribute("aria-describedby")!)?.textContent).toBe(en.levels.testLocked(5, 3));
    expect(t3).toBe(screen.getByRole("button", { name: "Test Level 3 Locked" }));
    expect(document.getElementById(t3.getAttribute("aria-describedby")!)?.textContent).toBe(en.levels.locked(2));
    expect(testButtons().every((button) => !button.hasAttribute("aria-current"))).toBe(true);
  });

  it("the next thing to do is the one current node: the active level with 'Next · Practice n'", () => {
    show(practices(1, 2));
    expect(current()).toEqual([nodeButtons()[0]]);
    expect(callout(nodeButtons()[0])).toBe("Next · Practice 3");
    expect(nodeButtons()[0].querySelector(".lm-callout")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("five practices done: the Test node is current and open (Ready, 'Start Test'), the level is not", () => {
    show(practices(1));
    const t1 = testButtons()[0];
    expect(current()).toEqual([t1]);
    expect(hexOf(t1).getAttribute("data-hex")).toBe("open");
    expect(t1).toBe(screen.getByRole("button", { name: "Test Level 1 Ready" }));
    expect(callout(t1)).toBe("Start Test");
    expect(callout(nodeButtons()[0])).toBeUndefined();
  });

  it("a failed Test stays current with 'Try the Test again'", () => {
    show([...practices(1), at("L01-T", 40)]);
    expect(callout(testButtons()[0])).toBe("Try the Test again");
  });

  it("a Test node opens its level's panel, focus on the heading; Escape returns focus to the Test node", async () => {
    const user = userEvent.setup();
    show([...passLevel(1), ...practices(2, 2)]);
    const t1 = testButtons()[0];
    await user.click(t1);
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("1");
    expect(t1.getAttribute("aria-controls")).toBe(sheet.id);
    expect(t1.getAttribute("aria-expanded")).toBe("true");
    expect(nodeButtons()[0].getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(within(sheet).getByRole("heading", { level: 2 }));
    await user.keyboard("{Escape}");
    expect(openSheet()).toHaveLength(0);
    expect(document.activeElement).toBe(t1);
  });

  it("the road: the done part runs through the passed and current nodes only", () => {
    show([]);
    expect(path().querySelectorAll('[data-road="done"]')).toHaveLength(0);
    expect(path().querySelector(".lm-road-top")?.getAttribute("d")).toMatch(/^M25 70 C/);
    cleanup();
    show([...passLevel(1), ...practices(2, 2)]);
    const done = path().querySelector(".lm-done")!;
    // L1 → Test L1 → L2: three points, two curve segments.
    expect(done.getAttribute("d")!.match(/C/g)).toHaveLength(2);
    expect(done.getAttribute("pathLength")).toBeNull();
  });

  it("a click pops a reachable node and shakes a locked or Under Construction one; the panel opens either way", async () => {
    const user = userEvent.setup();
    show([]);
    await user.click(nodeButtons()[0]);
    expect(hexOf(nodeButtons()[0]).getAttribute("data-fx")).toBe("pop");
    await user.click(nodeButtons()[2]);
    expect(hexOf(nodeButtons()[2]).getAttribute("data-fx")).toBe("shake");
    expect(openSheet()[0].getAttribute("data-inline")).toBe("3");
    await user.click(nodeButtons()[10]);
    expect(hexOf(nodeButtons()[10]).getAttribute("data-fx")).toBe("shake");
  });

  it("the effect clears itself, and pointer down sinks the top face until release", async () => {
    vi.useFakeTimers();
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTimeAsync });
      show([]);
      const l1 = nodeButtons()[0];
      await user.pointer({ keys: "[MouseLeft>]", target: l1 });
      expect(hexOf(l1).hasAttribute("data-press")).toBe(true);
      await user.pointer({ keys: "[/MouseLeft]", target: l1 });
      expect(hexOf(l1).hasAttribute("data-press")).toBe(false);
      expect(hexOf(l1).getAttribute("data-fx")).toBe("pop");
      await act(() => vi.advanceTimersByTimeAsync(600));
      expect(hexOf(l1).hasAttribute("data-fx")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Level Map on a phone (360 px, coarse pointer)", () => {
  beforeEach(() => mockMedia({ width: 360, coarse: true }));
  const dialog = () => screen.queryByRole("dialog");

  it("nothing opens on arrival: no dialog, the node not expanded", () => {
    show(practices(1, 2));
    expect(dialog()).toBeNull();
    expect(nodeButtons()[0].getAttribute("aria-expanded")).toBe("false");
  });

  it("a tapped node opens its panel in a bottom-sheet dialog, focus on its heading; Escape closes back to the node", async () => {
    const user = userEvent.setup();
    show(practices(1, 2));
    const l1 = nodeButtons()[0];
    await user.click(l1);
    const sheet = dialog()!;
    expect(sheet).not.toBeNull();
    expect(sheet.getAttribute("data-slot")).toBe("level-sheet");
    expect(sheet.className).toBe(SHEET_CLASS.bottom);
    expect(sheet.getAttribute("data-side")).toBe("bottom");
    expect(sheet.querySelector(".lp-grab")?.getAttribute("aria-hidden")).toBe("true");
    expect(document.activeElement).toBe(document.getElementById("level-01-fixture-heading"));
    expect(sheet.contains(document.activeElement)).toBe(true);
    // Only one copy of the panel while the sheet shows it.
    expect(document.querySelectorAll('[id="level-01-fixture-heading"]')).toHaveLength(1);
    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(l1);
  });

  it("the sheet shows the phone message in place of Start", async () => {
    const user = userEvent.setup();
    show(practices(1, 2));
    await user.click(nodeButtons()[0]);
    const note = dialog()!.querySelector('[data-slot="phone-start"]')!;
    expect(note.textContent).toBe(en.start.phone);
    expect(within(dialog()!).getByRole("button", { name: "Start Practice 3" }).closest("form")!.contains(note)).toBe(false);
  });

  describe("dragging the sheet (9.8)", () => {
    const pointer = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", target: Element, y: number, time: number) => {
      const event = createEvent[type](target, { pointerId: 1, button: 0, clientY: y });
      Object.defineProperties(event, { timeStamp: { value: time }, clientY: { value: y }, pointerId: { value: 1 }, button: { value: 0 } });
      fireEvent(target, event);
    };
    const drag = (target: Element, path: [y: number, time: number][], end: "pointerUp" | "pointerCancel" = "pointerUp") => {
      const [[y0, t0], ...moves] = path;
      pointer("pointerDown", target, y0, t0);
      for (const [y, time] of moves) pointer("pointerMove", target, y, time);
      const [y, time] = path.at(-1)!;
      pointer(end, target, y, time);
    };
    const opened = async () => {
      show([]);
      await userEvent.setup().click(nodeButtons()[0]);
      return dialog()!;
    };

    it.each([
      ["far", [[300, 0], [360, 200], [430, 600]]],
      ["a short flick", [[300, 0], [320, 20], [345, 40]]],
    ] as [string, [number, number][]][])("%s: closes, focus back on the node", async (_, path) => {
      const sheet = await opened();
      drag(sheet.querySelector(".lp-head")!, path);
      expect(dialog()).toBeNull();
      await waitFor(() => expect(document.activeElement).toBe(nodeButtons()[0]));
    });

    it("the sheet follows the finger, never up", async () => {
      const sheet = await opened();
      const grab = sheet.querySelector(".lp-grab")!;
      pointer("pointerDown", grab, 300, 0);
      pointer("pointerMove", grab, 340, 200);
      expect(sheet.style.transform).toBe("translateY(40px)");
      expect(sheet.dataset.dragged).toBe("");
      pointer("pointerMove", grab, 250, 400);
      expect(sheet.style.transform).toBe("translateY(0px)");
    });

    it.each([
      ["short and slow", "pointerUp", [[300, 0], [340, 400]]],
      ["cancelled", "pointerCancel", [[300, 0], [500, 400]]],
    ] as ["short and slow" | "cancelled", "pointerUp" | "pointerCancel", [number, number][]][])("%s: goes back and stays open", async (_, end, path) => {
      const sheet = await opened();
      drag(sheet.querySelector(".lp-head")!, path, end);
      expect(dialog()).toBe(sheet);
      expect(sheet.style.transform).toBe("");
    });

    it("the body scrolls instead, and Close stays a button", async () => {
      const sheet = await opened();
      for (const selector of [".lp-body", ".lp-x"]) {
        drag(sheet.querySelector(selector)!, [[300, 0], [500, 400]]);
        expect(dialog()).toBe(sheet);
        expect(sheet.style.transform).toBe("");
      }
    });
  });

  it("Close in the sheet returns focus to the node", async () => {
    const user = userEvent.setup();
    show([]);
    const l3 = nodeButtons()[2];
    await user.click(l3);
    await user.click(within(dialog()!).getByRole("button", { name: "Close panel" }));
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(l3);
  });
});

// The Final Exam node (7.4): locked until Test L09 is passed, then active with "Start Final Exam".
describe("Level Map: the Final Exam node", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const pass = (level: number) => [...Array.from({ length: 5 }, (_, i) => at(`L0${level}-P${i + 1}`)), at(`L0${level}-T`, 90)];
  const showNine = (attempts: GradedAttempt[], finalExamUnderConstruction = false) =>
    render(<LevelMapView progress={levelProgress(attempts, NINE)} modules={NINE} finalExamUnderConstruction={finalExamUnderConstruction} />);
  const finalNode = () => nodeButtons()[9];

  it("locked before Test L09: the reason on the node and in its read-only panel, no Start", async () => {
    const user = userEvent.setup();
    showNine([1, 2, 3, 4, 5, 6, 7, 8].flatMap(pass));
    expect(finalNode().getAttribute("data-state")).toBe("locked");
    expect(document.getElementById(finalNode().getAttribute("aria-describedby")!)?.textContent).toBe("Pass the Level 9 Test to unlock.");
    await user.click(finalNode());
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("final");
    expect(sheet.querySelector('[data-slot="panel-eyebrow"]')?.textContent).toBe("Locked");
    expect(within(sheet).getByText("Pass the Level 9 Test to unlock.")).toBeTruthy();
    expect(within(sheet).queryByRole("button", { name: /Start/ })).toBeNull();
  });

  it("Test L09 passed: active, its panel open on arrival with Start Final Exam and what to expect", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass));
    expect(finalNode().getAttribute("data-state")).toBe("active");
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("final");
    expect(within(sheet).getAllByRole("button", { name: "Start Final Exam" }).length).toBeGreaterThan(0);
    expect(sheet.textContent).toContain("60 minutes");
    expect(sheet.textContent).toContain("No hints. 100 points.");
  });

  it("Under Construction while its content is not out, even after Test L09", async () => {
    const user = userEvent.setup();
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), true);
    expect(finalNode().getAttribute("data-state")).toBe("under_construction");
    await user.click(finalNode());
    const [sheet] = openSheet();
    expect(sheet.querySelector('[data-slot="under-construction-tag"]')?.textContent).toBe("Under construction");
    expect(within(sheet).queryByRole("button", { name: /Start/ })).toBeNull();
  });
});

// The Final Exam's pass counter and Lulus (7.5).
describe("Level Map: the Final Exam counter, Lulus, best and record", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const pass = (level: number) => [...Array.from({ length: 5 }, (_, i) => at(`L0${level}-P${i + 1}`)), at(`L0${level}-T`, 90)];
  type Standing = { streak: number; lulus: boolean; lulusAttemptId: string | null };
  const showNine = (attempts: GradedAttempt[], finalExamStanding: Standing | null) =>
    render(
      <LevelMapView
        progress={levelProgress(attempts, NINE)}
        modules={NINE}
        records={records(attempts)}
        bestScores={bestScores(attempts)}
        finalExamUnderConstruction={false}
        finalExamStanding={finalExamStanding}
      />,
    );
  const finalNode = () => nodeButtons()[9];
  const finalPanel = () => document.querySelector<HTMLElement>('[data-slot="final-exam-panel"]')!;
  const nameOf = (button: HTMLElement) =>
    button
      .getAttribute("aria-labelledby")!
      .split(" ")
      .map((id) => document.getElementById(id)!.textContent)
      .join(" ");

  it("open: the counter is the node's caption (part of its name) and in the panel with the rule", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), { streak: 2, lulus: false, lulusAttemptId: null });
    expect(nameOf(finalNode())).toBe("Final Exam Active 2/5 passes in a row");
    expect(finalPanel().querySelector('[data-slot="final-exam-count"]')!.textContent).toBe("2/5 passes in a row");
    expect(finalPanel().textContent).toContain("Pass = a score of 90 or more, no hints, within 60 minutes. You graduate after 5 passes in a row.");
    expect(finalPanel().querySelector('[data-slot="lulus-tag"]')).toBeNull();
    expect(finalPanel().querySelector('[data-slot="final-exam-lulus"]')).toBeNull();
  });

  it("Lulus: the node says Lulus, the panel shows the tag and that it can be taken again, Start stays", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), { streak: 1, lulus: true, lulusAttemptId: "x" });
    expect(nameOf(finalNode())).toBe("Final Exam Graduated 1/5 passes in a row");
    expect(finalNode().getAttribute("data-state")).toBe("active");
    expect(finalPanel().querySelector('[data-slot="lulus-tag"]')!.textContent).toBe("Graduated");
    expect(finalPanel().querySelector('[data-slot="final-exam-lulus"]')!.textContent).toBe(
      "You've graduated. You can still retake the Final Exam; every attempt still counts for your streak and records.",
    );
    expect(within(finalPanel()).getAllByRole("button", { name: "Start Final Exam" }).length).toBeGreaterThan(0);
  });

  it("the Final Exam's best score and record time come from its graded attempts (CAP-11)", () => {
    const attempts = [...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), at("UA", 85, 3000), at("UA", 95, 2400), at("UA", 60, 2700)];
    showNine(attempts, { streak: 0, lulus: false, lulusAttemptId: null });
    const best = finalPanel().querySelector('[data-slot="final-exam-best"]')!;
    expect(best.textContent).toBe("Best 95 · Record 40:00");
  });

  it("no counter without a read, or while locked; the dashes without a UA attempt", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), null);
    expect(nameOf(finalNode())).toBe("Final Exam Active");
    expect(finalPanel().querySelector('[data-slot="final-exam-standing"]')).toBeNull();
    expect(finalPanel().querySelector('[data-slot="final-exam-best"]')!.textContent).toBe("Best — · Record —");
  });

  it("open: the Final Exam is the current node with its pass dots; Lulus changes the callout (9.2)", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), { streak: 2, lulus: false, lulusAttemptId: null });
    expect(hexOf(finalNode()).hasAttribute("data-current")).toBe(true);
    expect(finalNode().querySelector(".lm-callout")?.textContent).toBe("Start Final Exam");
    expect(finalNode().querySelectorAll(".lm-counter i[data-on]")).toHaveLength(2);
    cleanup();
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), { streak: 5, lulus: true, lulusAttemptId: "x" });
    expect(finalNode().querySelector(".lm-callout")?.textContent).toBe("Graduated · try again");
  });

  it("while locked the counter is not shown even if given", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8].flatMap(pass), { streak: 3, lulus: true, lulusAttemptId: "x" });
    expect(finalNode().getAttribute("data-state")).toBe("locked");
    expect(nameOf(finalNode())).toBe("Final Exam Locked");
  });
});

// 9.3: where the panel shows by width, the empty state, the Test row, and the motion.
describe("Level Detail Panel placement and motion (9.3)", () => {
  const dialog = () => screen.queryByRole("dialog");
  const empty = () => document.querySelector<HTMLElement>('[data-slot="panel-empty"]')!;
  const frame = (key: string) => document.querySelector<HTMLElement>(`[data-inline="${key}"]`)!;

  afterEach(() => {
    delete document.documentElement.dataset.motion;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("from 1024 px: the column, no dialog; closing shows the empty state with its hint", async () => {
    const user = userEvent.setup();
    mockMedia({ width: 1024 });
    show(practices(1, 2));
    expect(openSheet()).toHaveLength(1);
    expect(empty().hidden).toBe(true);
    await user.click(within(openSheet()[0]).getByRole("button", { name: "Close panel" }));
    expect(dialog()).toBeNull();
    expect(openSheet()).toHaveLength(0);
    expect(empty().hidden).toBe(false);
    expect(empty().textContent).toBe("No level selectedPick a level on the map to see its practices, best scores and record times.");
    expect(document.activeElement).toBe(nodeButtons()[0]);
  });

  it("640–1023 px: a sheet from the right (no grab handle), named by the level; Escape returns focus to the node", async () => {
    const user = userEvent.setup();
    mockMedia({ width: 800 });
    show(practices(1, 2));
    // Nothing open on arrival below 1024 px.
    expect(dialog()).toBeNull();
    expect(nodeButtons()[0].getAttribute("aria-expanded")).toBe("false");
    const l2 = nodeButtons()[1];
    await user.click(l2);
    const sheet = screen.getByRole("dialog", { name: "Fixture 2" });
    expect(sheet.getAttribute("data-side")).toBe("right");
    expect(sheet.className).toBe(SHEET_CLASS.right);
    expect(sheet.querySelector(".lp-grab")).toBeNull();
    expect(l2.getAttribute("aria-expanded")).toBe("true");
    expect(l2.getAttribute("aria-controls")).toBe(sheet.id);
    expect(document.querySelectorAll(`[id="${sheet.id}"]`)).toHaveLength(1);
    expect(document.activeElement).toBe(document.getElementById("level-02-fixture-heading"));
    expect(sheet.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(l2);
    expect(l2.getAttribute("aria-expanded")).toBe("false");
  });

  it("below 640 px: the bottom sheet locks the page scroll, and a tap on the scrim closes it back to the node", async () => {
    const user = userEvent.setup();
    mockMedia({ width: 360, coarse: true });
    show([]);
    const l3 = nodeButtons()[2];
    await user.click(l3);
    expect(dialog()!.getAttribute("data-side")).toBe("bottom");
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(true);
    await user.click(document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!);
    expect(dialog()).toBeNull();
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
    expect(document.activeElement).toBe(l3);
  });

  it("a Test node highlights its level's Test row and scrolls to it (column and sheet)", async () => {
    const user = userEvent.setup();
    const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");
    show([...passLevel(1), ...practices(2, 2)]);
    await user.click(testButtons()[0]);
    expect(frame("1").getAttribute("data-focus-row")).toBe("test");
    const row = frame("1").querySelector('[data-slot="test-row"]')!;
    await waitFor(() => expect(scrolled.mock.contexts).toContain(row));
    // Its level's own node opens the same panel without the highlight.
    await user.click(nodeButtons()[0]);
    expect(frame("1").hasAttribute("data-focus-row")).toBe(false);
    cleanup();
    scrolled.mockClear();
    mockMedia({ width: 360, coarse: true });
    show([...passLevel(1), ...practices(2, 2)]);
    await user.click(testButtons()[1]);
    const sheet = dialog()!;
    expect(sheet.getAttribute("data-focus-row")).toBe("test");
    await waitFor(() => expect(scrolled.mock.contexts).toContain(sheet.querySelector('[data-slot="test-row"]')));
  });

  it("full motion: the panel opens 170 ms after the pop, swaps the old content out first, and slides out on close", async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTimeAsync });
    mockMedia({ width: 1280, reduce: false });
    show(practices(1, 2));
    const l3 = nodeButtons()[2];
    await user.click(l3);
    // The pop first: the level's panel is still the one showing.
    expect(openSheet().map((panel) => panel.dataset.inline)).toEqual(["1"]);
    await act(() => vi.advanceTimersByTimeAsync(POP_TO_PANEL_MS - 20));
    expect(frame("1").hasAttribute("data-anim")).toBe(false);
    await act(() => vi.advanceTimersByTimeAsync(20));
    expect(frame("1").getAttribute("data-anim")).toBe("swap");
    await act(() => vi.advanceTimersByTimeAsync(SWAP_OUT_MS));
    expect(openSheet().map((panel) => panel.dataset.inline)).toEqual(["3"]);
    expect(frame("3").getAttribute("data-anim")).toBe("items");
    expect(document.activeElement).toBe(within(frame("3")).getByRole("heading", { level: 2 }));
    // Each part has its place in the stagger.
    const parts = [...frame("3").querySelectorAll<HTMLElement>(".lp-anim")].map((part) => part.style.getPropertyValue("--k"));
    expect(parts).toEqual(["0", "1", "2"]);

    await user.keyboard("{Escape}");
    expect(frame("3").getAttribute("data-anim")).toBe("out");
    expect(l3.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(l3);
    expect(empty().hidden).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(PANEL_OUT_MS));
    expect(openSheet()).toHaveLength(0);
    expect(empty().hidden).toBe(false);

    await user.click(nodeButtons()[1]);
    await act(() => vi.advanceTimersByTimeAsync(POP_TO_PANEL_MS));
    expect(frame("2").getAttribute("data-anim")).toBe("in");
    expect(frame("2").hidden).toBe(false);
  });

  it("full motion: the same node again while its panel slides out brings it back with focus on its heading", async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTimeAsync });
    mockMedia({ width: 1280, reduce: false });
    show(practices(1, 2));
    const l1 = nodeButtons()[0];
    await user.keyboard("{Escape}");
    expect(frame("1").getAttribute("data-anim")).toBe("out");
    await user.click(l1);
    await act(() => vi.advanceTimersByTimeAsync(POP_TO_PANEL_MS));
    expect(frame("1").getAttribute("data-anim")).toBe("in");
    expect(document.activeElement).toBe(within(frame("1")).getByRole("heading", { level: 2 }));
    await act(() => vi.advanceTimersByTimeAsync(PANEL_OUT_MS));
    expect(frame("1").hidden).toBe(false);
    expect(l1.getAttribute("aria-expanded")).toBe("true");
  });

  it("the practice rows enter one after another, header first", () => {
    show(practices(1, 2));
    const order = [...frame("1").querySelectorAll<HTMLElement>(".lp-anim")].map((part) => Number(part.style.getPropertyValue("--k")));
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it.each([
    ["the OS setting", () => mockMedia({ width: 1280, reduce: true })],
    [
      "the Settings switch",
      () => {
        mockMedia({ width: 1280, reduce: false });
        document.documentElement.dataset.motion = "reduce";
      },
    ],
  ])("reduced motion (%s): the panel appears at once, without a slide or a swap", async (_, setUp) => {
    setUp();
    const user = userEvent.setup();
    show(practices(1, 2));
    await user.click(nodeButtons()[2]);
    expect(openSheet().map((panel) => panel.dataset.inline)).toEqual(["3"]);
    expect(frame("3").hasAttribute("data-anim")).toBe(false);
    await user.keyboard("{Escape}");
    expect(openSheet()).toHaveLength(0);
    expect(empty().hidden).toBe(false);
  });
});
