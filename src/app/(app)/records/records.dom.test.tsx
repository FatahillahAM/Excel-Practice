// @vitest-environment jsdom
import "@/test/dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  loadRecords: vi.fn(),
  loadOpenAttempt: vi.fn(),
  startAttempt: vi.fn(async (): Promise<StartState> => ({ status: "idle" })),
}));
vi.mock("../progress", () => ({ loadRecords: mocks.loadRecords, RECORDS_FALLBACK_ZONE: "Asia/Jakarta" }));
vi.mock("../open-attempt", () => ({ loadOpenAttempt: mocks.loadOpenAttempt }));
vi.mock("../levels/start-actions", () => ({ startAttempt: mocks.startAttempt }));

import { FIXTURE_LEVELS, fixtureLevel } from "@/core/content/__fixtures__/levels";
import { levelProgress, newestRecord, records, type GradedAttempt } from "@/core/progress";
import { recordsMessages, shellMessages } from "@/messages/id";
import type { StartState } from "../levels/start-actions";
import { BLOCKED_MESSAGE } from "../levels/start-lock";
import { OPEN_ATTEMPT_UNKNOWN, RecordsList, RecordsSkeleton, RecordsView } from "./records-list";

const at = (id: string, itemId: string, seconds: number, day = 0, score = 85): GradedAttempt => {
  const start = Date.parse("2026-11-02T01:00:00Z") + day * 86_400_000;
  return { id, itemId, score, startedAt: new Date(start).toISOString(), receivedAt: new Date(start + seconds * 1000).toISOString() };
};
const practices = (level: number) => [1, 2, 3, 4, 5].map((n) => at(`p${level}${n}`, `L0${level}-P${n}`, 300 + n));

/** 20 Nov 2026, 09:00 in Jakarta. */
const NOW = new Date("2026-11-20T02:00:00Z");
const view = (attempts: GradedAttempt[], modules = FIXTURE_LEVELS) => {
  const best = records(attempts);
  return { records: best, newest: newestRecord(best, attempts), progress: levelProgress(attempts, modules), modules, now: NOW };
};
const loaded = (attempts: GradedAttempt[]) => {
  const { records, newest, progress } = view(attempts);
  return { records, newest, progress, timeZone: "Asia/Jakarta" };
};

function show(attempts: GradedAttempt[], startLock?: { reason: string; attemptId?: string }) {
  return render(<RecordsView {...view(attempts)} startLock={startLock} />);
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const headings = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[data-slot="record-row"]'));
const real = (row: HTMLElement) => within(row).queryAllByRole("button").filter((b) => b.closest("form") !== null);
const names = (row: HTMLElement) => real(row).map((b) => b.getAttribute("aria-label"));

afterEach(() => {
  mocks.loadRecords.mockReset();
  mocks.loadOpenAttempt.mockReset();
});

describe("RecordsView", () => {
  it("one row per item with its best time, date and score, in curriculum order (P1–P5, then Test)", () => {
    show([at("t", "L01-T", 180, 2, 60), ...practices(1), at("again", "L01-P1", 200, 1, 70)]);
    expect(rows().map((row) => row.dataset.item)).toEqual(["L01-P1", "L01-P2", "L01-P3", "L01-P4", "L01-P5", "L01-T"]);
    const first = rows()[0];
    expect(first.textContent).toContain("Practice 1");
    expect(first.querySelector('[data-slot="record-time"]')!.textContent).toBe("03:20");
    expect(first.querySelector('[data-slot="record-score"]')!.textContent).toBe("70/100");
    expect(first.querySelector('[data-slot="record-date"]')!.textContent).toMatch(/2026/);
    // A failed Test still holds a record; its button retakes it.
    expect(rows()[5].querySelector('[data-slot="record-time"]')!.textContent).toBe("03:00");
    expect(names(rows()[5])).toEqual(["Try the Test again, Level 1 Test"]);
    expect(names(first)).toEqual(["Practice again, Level 1 Practice 1"]);
    expect(screen.getByRole("region", { name: "Level 1 Fixture 1" }).textContent).toContain("6 records");
  });

  it("one card per level with a record, the highest level first, the Ujian Akhir last", () => {
    const passed = [...practices(1), at("t1", "L01-T", 400, 1, 90), at("l2", "L02-P1", 100, 2)];
    show(passed);
    expect(headings()).toEqual(["Fixture 2", "Fixture 1", "Ujian Akhir"]);
    expect(names(rows()[0])).toEqual(["Practice again, Level 2 Practice 1"]);
  });

  it("stars the fastest time of a level with a score of 80 or more, once the level has two records", () => {
    show([...practices(1), at("low", "L01-P4", 60, 1, 79), at("good", "L01-P3", 70, 1, 80), at("only", "L02-P1", 50)]);
    expect(rows().filter((row) => row.dataset.best !== undefined).map((row) => row.dataset.item)).toEqual(["L01-P3"]);
    expect(screen.getAllByText("Fastest in this level (80+)")).toHaveLength(1);
  });

  it("stars nothing in a level without a score of 80", () => {
    show([at("a", "L01-P1", 60, 1, 79), at("b", "L01-P2", 50, 1, 0)]);
    expect(rows()).toHaveLength(2);
    expect(rows().filter((row) => row.dataset.best !== undefined)).toHaveLength(0);
  });

  it("locks every Practice again while an attempt is in progress; one notice says why, with the link", () => {
    show(practices(1), { reason: BLOCKED_MESSAGE, attemptId: "open-1" });
    const buttons = rows().flatMap(real);
    expect(buttons).toHaveLength(5);
    const notice = document.getElementById(buttons[0].getAttribute("aria-describedby")!.split(" ")[0])!;
    expect(notice.textContent).toContain(BLOCKED_MESSAGE);
    expect(within(notice).getByRole("link").getAttribute("href")).toContain("open-1");
    for (const button of buttons) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      expect(button.getAttribute("aria-describedby")).toContain(notice.id);
      expect(button.title).toBe(BLOCKED_MESSAGE);
    }
    expect(screen.getAllByText(BLOCKED_MESSAGE, { exact: false })).toHaveLength(1);
  });

  it("a refused Start says why in its own row, and starts once for a double click", async () => {
    let answer!: (state: StartState) => void;
    mocks.startAttempt.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    show(practices(1));
    const [button] = real(rows()[1]);
    await act(async () => {
      fireEvent.click(button);
    });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(button);
    await act(async () => answer({ status: "blocked", attemptId: "open-1" }));
    expect(mocks.startAttempt).toHaveBeenCalledTimes(1);
    const message = within(rows()[1]).getByRole("alert");
    expect(message.textContent).toContain(BLOCKED_MESSAGE);
    expect(within(message).getByRole("link").getAttribute("href")).toBe("/exam/open-1");
    expect(within(rows()[0]).getByRole("alert").textContent).toBe("");
  });

  it("no lock notice where no row could start anyway", () => {
    show([at("x", "L02-P1", 120)], { reason: BLOCKED_MESSAGE, attemptId: "open-1" });
    expect(screen.queryByText(BLOCKED_MESSAGE, { exact: false })).toBeNull();
  });

  it("no button where canStart refuses (a level that is locked)", () => {
    // L02-P1 attempted while Level 2 is still locked: the record shows, Start does not.
    show([at("x", "L02-P1", 120)]);
    expect(rows()).toHaveLength(1);
    expect(real(rows()[0])).toHaveLength(0);
  });

  it("formats the date in the given zone", () => {
    // Received 2 Nov 23:30 UTC: 3 Nov in Jakarta, 2 Nov in New York.
    const late = { id: "z", itemId: "L01-P1", score: 85, startedAt: "2026-11-02T23:25:00Z", receivedAt: "2026-11-02T23:30:00Z" };
    const date = (zone: string) => {
      const { unmount } = render(<RecordsView {...view([late])} timeZone={zone} />);
      const text = document.querySelector('[data-slot="record-date"]')!.textContent;
      unmount();
      return text;
    };
    expect(date("Asia/Jakarta")).toMatch(/^3 /);
    expect(date("America/New_York")).toMatch(/^2 /);
    expect(date("Not/AZone")).toMatch(/^3 /);
  });

  it("hero: the newest record with what it beat, the number of items, the fastest passing record", () => {
    show([...practices(1), at("low", "L01-P2", 38, 1, 0), at("good", "L01-P3", 200, 2, 80), at("new", "L01-P1", 229, 18, 90)]);
    expect(slot("newest-record")!.textContent).toBe("Newest record · Level 1 · Practice 103:49Hari ini · lebih cepat 1:12 dari sebelumnya");
    expect(slot("record-count")!.textContent).toBe("5Items with a record");
    expect(slot("fastest-record")!.textContent).toBe("03:20Fastest (80+) · Level 1 · Practice 3");
  });

  it("hero: a first record has no difference; no Fastest without a score of 80", () => {
    show([at("a", "L01-P1", 300, 17, 79)]);
    expect(slot("newest-record")!.textContent).toContain("Kemarin · rekor pertama");
    expect(slot("record-count")!.textContent).toBe("1Item with a record");
    expect(slot("fastest-record")).toBeNull();
  });

  it("empty: one line with a link to Dashboard", () => {
    show([]);
    expect(screen.getByRole("heading", { level: 1, name: "Records" })).toBeTruthy();
    expect(slot("record-count")).toBeNull();
    const empty = document.querySelector('[data-slot="records-empty"]')!;
    expect(empty.textContent).toContain(shellMessages.recordsEmpty);
    expect(within(empty as HTMLElement).getByRole("link", { name: "Go to Dashboard" }).getAttribute("href")).toBe("/dashboard");
  });

  it("skeleton is decorative", () => {
    render(<RecordsSkeleton />);
    expect(document.querySelector('[data-slot="records-skeleton"]')!.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("RecordsList", () => {
  it("a failed read shows the first-load alert with Try again", async () => {
    mocks.loadRecords.mockResolvedValue("failed");
    mocks.loadOpenAttempt.mockResolvedValue(null);
    render((await RecordsList()) as ReactElement);
    expect(screen.getByRole("alert").textContent).toBe(shellMessages.firstLoadFailed);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/records");
  });

  it("renders the loaded records", async () => {
    const attempts = [at("a", "L01-P1", 300)];
    mocks.loadRecords.mockResolvedValue(loaded(attempts));
    mocks.loadOpenAttempt.mockResolvedValue(null);
    render((await RecordsList()) as ReactElement);
    // The real registry: L01-P1 is in Level 1.
    expect(rows().map((row) => row.dataset.item)).toEqual(["L01-P1"]);
    expect(real(rows()[0])[0].getAttribute("aria-disabled")).toBeNull();
  });

  it("a failed open-attempt read locks Practice again (fail closed)", async () => {
    const attempts = [at("a", "L01-P1", 300)];
    mocks.loadRecords.mockResolvedValue(loaded(attempts));
    mocks.loadOpenAttempt.mockResolvedValue("failed");
    render((await RecordsList()) as ReactElement);
    expect(real(rows()[0])[0].getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText(OPEN_ATTEMPT_UNKNOWN)).toBeTruthy();
  });
});

// R6 (CAP-11, 7.5): the Ujian Akhir's attempts hold a record like any item.
describe("RecordsView: the Ujian Akhir", () => {
  const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => fixtureLevel(number));
  const passAll = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((level) => [...practices(level), at(`t${level}`, `L0${level}-T`, 400, 1, 90)]);
  const showNine = (attempts: GradedAttempt[], finalExamUnderConstruction = false) =>
    render(<RecordsView {...view(attempts, NINE)} finalExamUnderConstruction={finalExamUnderConstruction} />);

  it("its own group after the levels: the best time of any score, its date and score, with Start Ujian Akhir", () => {
    showNine([...passAll, at("ua1", "UA", 3000, 3, 95), at("ua2", "UA", 2400, 4, 70), at("ua3", "UA", 2700, 5, 100)]);
    const row = rows().at(-1)!;
    expect(row.dataset.item).toBe("UA");
    expect(headings().at(-1)).toBe("Ujian Akhir");
    expect(row.querySelector('[data-slot="record-time"]')!.textContent).toBe("40:00");
    expect(row.querySelector('[data-slot="record-score"]')!.textContent).toBe("70/100");
    expect(names(row)).toEqual(["Start Ujian Akhir"]);
  });

  it("a UA record alone is not the empty state (no Start while Test L09 is not passed)", () => {
    showNine([at("ua1", "UA", 3000, 3, 95)]);
    expect(document.querySelector('[data-slot="records-empty"]')).toBeNull();
    expect(rows().map((row) => row.dataset.item)).toEqual(["UA"]);
    expect(real(rows()[0])).toHaveLength(0);
  });

  it("no Start while the Ujian Akhir is Under Construction", () => {
    showNine([...passAll, at("ua1", "UA", 3000, 3, 95)], true);
    expect(real(rows().at(-1)!)).toHaveLength(0);
  });

  it.each([
    ["locked", practices(1), false],
    ["active", passAll, false],
    ["under_construction", passAll, true],
  ] as const)("without a UA attempt the card says why it is empty: %s", (state, attempts, underConstruction) => {
    showNine([...attempts], underConstruction);
    expect(rows().some((row) => row.dataset.item === "UA")).toBe(false);
    const card = screen.getByRole("region", { name: "Final exam Ujian Akhir" });
    expect(within(card).getByText(recordsMessages.finalExam[state])).toBeTruthy();
    expect(within(card).queryByRole("button")).toBeNull();
    expect(card.className.includes("border-dashed")).toBe(state !== "active");
  });
});
