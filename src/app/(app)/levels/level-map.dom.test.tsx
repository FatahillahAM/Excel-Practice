// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./start-actions", () => ({ startAttempt: vi.fn(async () => ({ status: "idle" as const })) }));

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import { bestScores, levelProgress, records, type GradedAttempt } from "@/core/progress";
import { phoneStartMessage } from "@/messages/id";
import { INLINE_CLASS, SHEET_CLASS } from "./level-map-client";
import { startAttempt } from "./start-actions";
import { PHONE_QUERY } from "./start-control";
import { LevelMapView, SIDE_TRACK_NAME } from "./level-map";
import { lockedReason } from "./level-panel";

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
const nodeButtons = () => within(path()).getAllByRole("button");
const states = () => nodeButtons().map((button) => button.getAttribute("data-state"));
const openSheet = () => [...document.querySelectorAll<HTMLElement>("[data-inline]")].filter((sheet) => !sheet.hidden);

describe("Level Map node states (fixture progress)", () => {
  it("new account: L1 active, L2–4 locked, L5–9 Under Construction, Ujian Akhir locked (Test L09 not passed), the side track Under Construction", () => {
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
    expect(buttons[9].textContent).toContain("Ujian Akhir");
    // The side track comes last in tab order.
    expect(buttons[10].textContent).toContain(SIDE_TRACK_NAME);
    expect(buttons[10].closest('[data-slot="side-track"]')).not.toBeNull();
  });

  it("names nodes from their visible spans and describes a locked node by its reason", () => {
    show([]);
    expect(screen.getByRole("button", { name: "Level 1 Fixture 1 Active 0/5 practices done" })).toBeTruthy();
    const l3 = nodeButtons()[2];
    expect(document.getElementById(l3.getAttribute("aria-describedby")!)?.textContent).toBe("Pass Test Level 2 to unlock.");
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
    expect(within(sheet).getByText(lockedReason(3))).toBeTruthy();
    expect(lockedReason(3)).toBe("Pass Test Level 2 to unlock.");
    expect(within(sheet).queryByRole("button", { name: /Start|Practice again/ })).toBeNull();
    expect(document.activeElement).toBe(within(sheet).getByRole("heading", { level: 2 }));
  });

  it("an Under Construction node (L5, side track) shows the Tag and no Start", async () => {
    const user = userEvent.setup();
    show([]);
    for (const index of [4, 10]) {
      await user.click(nodeButtons()[index]);
      const [sheet] = openSheet();
      expect(sheet.querySelector('[data-slot="under-construction-tag"]')?.textContent).toBe("Under Construction");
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
    await user.click(within(openSheet()[0]).getByRole("button", { name: "Close" }));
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
    const rows = within(sheet).getAllByRole("row").slice(1);
    const cells = (row: HTMLElement) => [...row.querySelectorAll("td")].slice(1).map((td) => td.textContent);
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

  it("the inline panel column is hidden on a phone (the bottom sheet takes over)", () => {
    show([]);
    expect(openSheet()[0].parentElement!.className).toBe(INLINE_CLASS);
    expect(INLINE_CLASS).toContain("[@media(pointer:coarse)_and_(max-width:1023px)]:hidden");
  });

  it("the side track is the last node in the DOM, placed in Level 8's row beside the path", () => {
    show([]);
    const items = within(path()).getAllByRole("listitem");
    const last = items.at(-1)!;
    expect(last.getAttribute("data-slot")).toBe("side-track");
    expect(last.className).toContain("sm:col-start-2");
    expect(last.className).toContain("sm:row-start-8");
  });
});

describe("Level Map on a phone (coarse pointer ≤1023px)", () => {
  const original = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({
      matches: query === PHONE_QUERY,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = original;
  });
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
    expect(sheet.className).toBe(SHEET_CLASS);
    expect(document.activeElement).toBe(document.getElementById("level-01-fixture-heading"));
    expect(sheet.contains(document.activeElement)).toBe(true);
    // Only one copy of the panel while the sheet shows it.
    expect(document.querySelectorAll('[id="level-01-fixture-heading"]')).toHaveLength(1);
    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(l1);
  });

  it("Start inside the sheet shows the phone message and calls no action", async () => {
    const user = userEvent.setup();
    show(practices(1, 2));
    await user.click(nodeButtons()[0]);
    const sheet = dialog()!;
    const phoneStart = within(sheet)
      .getAllByRole("button", { name: "Start Practice 3" })
      .find((button) => button.closest('[data-slot="phone-start"]'))!;
    await user.click(phoneStart);
    expect(within(sheet).getByText(phoneStartMessage)).toBeTruthy();
    expect(startAttempt).not.toHaveBeenCalled();
  });

  it("Close in the sheet returns focus to the node", async () => {
    const user = userEvent.setup();
    show([]);
    const l3 = nodeButtons()[2];
    await user.click(l3);
    await user.click(within(dialog()!).getByRole("button", { name: "Close" }));
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(l3);
  });
});

// The Ujian Akhir node (7.4): locked until Test L09 is passed, then active with "Start Ujian Akhir".
describe("Level Map: the Ujian Akhir node", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const pass = (level: number) => [...Array.from({ length: 5 }, (_, i) => at(`L0${level}-P${i + 1}`)), at(`L0${level}-T`, 90)];
  const showNine = (attempts: GradedAttempt[], finalExamUnderConstruction = false) =>
    render(<LevelMapView progress={levelProgress(attempts, NINE)} modules={NINE} finalExamUnderConstruction={finalExamUnderConstruction} />);
  const finalNode = () => nodeButtons()[9];

  it("locked before Test L09: the reason on the node and in its read-only panel, no Start", async () => {
    const user = userEvent.setup();
    showNine([1, 2, 3, 4, 5, 6, 7, 8].flatMap(pass));
    expect(finalNode().getAttribute("data-state")).toBe("locked");
    expect(document.getElementById(finalNode().getAttribute("aria-describedby")!)?.textContent).toBe("Pass Test Level 9 to unlock.");
    await user.click(finalNode());
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("final");
    expect(sheet.querySelector('[data-slot="panel-eyebrow"]')?.textContent).toBe("Locked");
    expect(within(sheet).getByText("Pass Test Level 9 to unlock.")).toBeTruthy();
    expect(within(sheet).queryByRole("button", { name: /Start/ })).toBeNull();
  });

  it("Test L09 passed: active, its panel open on arrival with Start Ujian Akhir and what to expect", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass));
    expect(finalNode().getAttribute("data-state")).toBe("active");
    const [sheet] = openSheet();
    expect(sheet.getAttribute("data-inline")).toBe("final");
    expect(within(sheet).getAllByRole("button", { name: "Start Ujian Akhir" }).length).toBeGreaterThan(0);
    expect(sheet.textContent).toContain("60 minutes");
    expect(sheet.textContent).toContain("No hints. 100 points.");
  });

  it("Under Construction while its content is not out, even after Test L09", async () => {
    const user = userEvent.setup();
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), true);
    expect(finalNode().getAttribute("data-state")).toBe("under_construction");
    await user.click(finalNode());
    const [sheet] = openSheet();
    expect(sheet.querySelector('[data-slot="under-construction-tag"]')?.textContent).toBe("Under Construction");
    expect(within(sheet).queryByRole("button", { name: /Start/ })).toBeNull();
  });
});

// The Ujian Akhir's pass counter and Lulus (7.5).
describe("Level Map: the Ujian Akhir counter, Lulus, best and record", () => {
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
    expect(nameOf(finalNode())).toBe("Ujian Akhir Active 2/5 passes in a row");
    expect(finalNode().querySelector('[lang="id"]')).not.toBeNull();
    expect(finalPanel().querySelector('[data-slot="final-exam-count"]')!.textContent).toBe("2/5 passes in a row");
    expect(finalPanel().textContent).toContain("Lolos = skor 90 ke atas, tanpa hint, dalam 60 menit. Lulus setelah 5 kali lolos berturut-turut.");
    expect(finalPanel().querySelector('[data-slot="lulus-tag"]')).toBeNull();
    expect(finalPanel().querySelector('[data-slot="final-exam-lulus"]')).toBeNull();
  });

  it("Lulus: the node says Lulus, the panel shows the tag and that it can be taken again, Start stays", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), { streak: 1, lulus: true, lulusAttemptId: "x" });
    expect(nameOf(finalNode())).toBe("Ujian Akhir Lulus 1/5 passes in a row");
    expect(finalNode().getAttribute("data-state")).toBe("active");
    expect(finalPanel().querySelector('[data-slot="lulus-tag"]')!.textContent).toBe("Lulus");
    expect(finalPanel().querySelector('[data-slot="final-exam-lulus"]')!.textContent).toBe(
      "Kamu sudah Lulus. Ujian Akhir tetap bisa diulang; tiap percobaan tetap masuk streak dan rekor.",
    );
    expect(within(finalPanel()).getAllByRole("button", { name: "Start Ujian Akhir" }).length).toBeGreaterThan(0);
  });

  it("the Ujian Akhir's best score and record time come from its graded attempts (CAP-11)", () => {
    const attempts = [...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), at("UA", 85, 3000), at("UA", 95, 2400), at("UA", 60, 2700)];
    showNine(attempts, { streak: 0, lulus: false, lulusAttemptId: null });
    const best = finalPanel().querySelector('[data-slot="final-exam-best"]')!;
    expect(best.textContent).toBe("Best 95 · Record 40:00");
  });

  it("no counter without a read, or while locked; the dashes without a UA attempt", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(pass), null);
    expect(nameOf(finalNode())).toBe("Ujian Akhir Active");
    expect(finalPanel().querySelector('[data-slot="final-exam-standing"]')).toBeNull();
    expect(finalPanel().querySelector('[data-slot="final-exam-best"]')!.textContent).toBe("Best — · Record —");
  });

  it("while locked the counter is not shown even if given", () => {
    showNine([1, 2, 3, 4, 5, 6, 7, 8].flatMap(pass), { streak: 3, lulus: true, lulusAttemptId: "x" });
    expect(finalNode().getAttribute("data-state")).toBe("locked");
    expect(nameOf(finalNode())).toBe("Ujian Akhir Locked");
  });
});
