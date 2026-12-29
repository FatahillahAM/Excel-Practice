// @vitest-environment jsdom
import "@/test/dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const notFound = vi.hoisted(() => vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
}));
vi.mock("next/navigation", () => ({ unstable_rethrow: () => {}, notFound, usePathname: () => "/materi" }));

const mocks = vi.hoisted(() => ({ loadProgress: vi.fn() }));
vi.mock("../progress", () => ({ loadProgress: mocks.loadProgress, loadToday: async () => "2026-11-19" }));

import { allLessons, levels } from "@/content/levels";
import { PRACTICE_85, TEST_88 } from "@/core/grading/__fixtures__/results";
import { levelProgress, toGradedAttempts } from "@/core/progress";
import { materiMessages } from "@/messages/id";
import LessonPage, { generateStaticParams } from "./[level]/[topik]/page";
import MateriPage from "./page";

const params = (level: string, topik: string) => ({ params: Promise.resolve({ level, topik }) });

/** The progress after every item of the first `passed` levels, and `more` item ids. */
const progress = (passed: number, ...more: string[]) =>
  levelProgress(
    toGradedAttempts(
      [...levels.slice(0, passed).flatMap((mod) => mod.items.map((item) => item.id)), ...more].map((id) => ({
        id,
        itemId: id,
        result: id.endsWith("-T") ? TEST_88 : PRACTICE_85,
        startedAt: "2026-11-02T01:00:00+00:00",
        receivedAt: "2026-11-02T01:10:00+00:00",
      })),
    ),
    levels,
  );
const topics = () => [...document.querySelectorAll<HTMLAnchorElement>('[data-slot="materi-topic"]')];
const strip = () => document.querySelector<HTMLAnchorElement>('[data-slot="materi-strip"]');
const search = () => screen.getByLabelText<HTMLInputElement>("Search topics");
const type = (value: string) => fireEvent.change(search(), { target: { value } });
const cardNames = () => screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("Materi page (5.8, 9.5)", () => {
  const show = () => act(async () => render(<MateriPage />));

  beforeEach(() => {
    mocks.loadProgress.mockResolvedValue(progress(5, "L06-P1"));
  });

  it("lists Levels 1–9 with every topic linked, no gating", async () => {
    await show();
    expect(screen.getByRole("heading", { level: 1, name: "Materi" })).toBeTruthy();
    expect(cardNames()).toEqual(levels.map((mod) => mod.name));
    expect(topics()).toHaveLength(45);
    expect(topics()[0].getAttribute("href")).toBe("/materi/01-fondasi/rumus-dan-alamat-sel");
    expect(topics().map((a) => a.getAttribute("href"))).toEqual(allLessons().map((entry) => entry.href));
    expect(screen.getByText("45 topics · 9 levels")).toBeTruthy();
  });

  it("shows the topics before progress arrives, and keeps the list and the search when it does", async () => {
    const { promise, resolve } = Promise.withResolvers();
    mocks.loadProgress.mockReturnValue(promise);
    await show();
    expect(topics()).toHaveLength(45);
    expect(strip()).toBeNull();
    expect(document.body.textContent).not.toContain("Passed");
    await act(async () => type("power query"));
    const [first] = topics();
    await act(async () => {
      resolve(progress(5));
      await new Promise((done) => setTimeout(done));
    });
    expect(strip()).toBeTruthy();
    expect(search().value).toBe("power query");
    expect(topics()[0]).toBe(first);
    expect(screen.getByRole("region", { name: /Rapikan data/ }).textContent).toContain("Level 5 · Passed");
  });

  it("states and Up next while a level is active", async () => {
    await show();
    expect(screen.getByRole("region", { name: "Level 1 Fondasi" }).textContent).toContain("Level 1 · Passed");
    expect(screen.getByRole("region", { name: "Level 6 Rumus modern" }).textContent).toContain("Level 6 · Active");
    const locked = screen.getByRole("region", { name: "Level 7 Pivot" });
    expect(locked.textContent).not.toMatch(/Passed|Active|Locked/);
    expect(strip()!.textContent).toContain("Up next · Level 6");
    expect(strip()!.textContent).toContain(materiMessages.upNext("Practice 2", null));
    expect(strip()!.getAttribute("href")).toMatch(/^\/materi\/06-/);
  });

  it("Review today once every level is passed", async () => {
    mocks.loadProgress.mockResolvedValue(progress(9));
    await show();
    expect(strip()!.textContent).toContain("Review today · Level ");
    expect(strip()!.textContent).toContain(materiMessages.review);
    expect(allLessons().map((entry) => entry.href)).toContain(strip()!.getAttribute("href"));
  });

  it("a failed progress read leaves the topics alone: no states, no strip, no error", async () => {
    mocks.loadProgress.mockResolvedValue("failed");
    await show();
    expect(topics()).toHaveLength(45);
    expect(strip()).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(document.body.textContent).not.toMatch(/Passed|Active/);
  });

  it("the topics also stay when deriving the status throws", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.loadProgress.mockRejectedValue(new Error("boom"));
    await show();
    expect(topics()).toHaveLength(45);
    expect(strip()).toBeNull();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("materi.status_failed"));
    error.mockRestore();
  });

  it("search marks the match in the titles and combines with the level chip; Clear filters restores", async () => {
    await show();
    type("  SORT ");
    expect(cardNames()).toEqual(["Fondasi", "Rumus modern"]);
    expect(new Set([...document.querySelectorAll('[data-slot="materi-topic"] mark')].map((mark) => mark.textContent))).toEqual(new Set(["SORT"]));
    type("countifs");
    expect(document.querySelector('[data-slot="materi-topic"] code mark')!.textContent).toBe("COUNTIFS");
    type("sort");
    fireEvent.click(screen.getByRole("button", { name: /^L6/ }));
    expect(screen.getByRole("button", { name: /^L6/ }).getAttribute("aria-pressed")).toBe("true");
    expect(cardNames()).toEqual(["Rumus modern"]);
    expect(document.querySelector('[data-slot="materi-count"]')!.textContent).toBe("1 topic");
    type("vlookup");
    expect(screen.getByText(materiMessages.noMatch)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(topics()).toHaveLength(45);
    expect(search().value).toBe("");
    expect(document.activeElement).toBe(search());
  });
});

describe("Lesson page (5.8)", () => {
  it("builds one static page per lesson", () => {
    expect(generateStaticParams()).toHaveLength(45);
    expect(generateStaticParams()[0]).toEqual({ level: "01-fondasi", topik: "rumus-dan-alamat-sel" });
  });

  it("shows the lesson: summary, syntax, example sheets, mistakes, shortcuts, and Sebelumnya/Berikutnya", async () => {
    render(await LessonPage(params("02-logika", "fungsi-if")));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("IF: syarat, hasil benar, hasil salah");
    for (const name of ["Susunan rumus", "Contoh", "Kesalahan yang sering terjadi", "Pintasan keyboard"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
    const examples = document.querySelectorAll('[data-slot="lesson-example"]');
    expect(examples.length).toBeGreaterThanOrEqual(2);
    const table = within(examples[0] as HTMLElement).getByRole("table");
    expect(within(table).getAllByRole("columnheader").map((th) => th.textContent)).toEqual(["Baris", "A", "B", "C"]);
    expect(table.getAttribute("lang")).toBeNull();
    expect(table.getAttribute("aria-labelledby")).toBe(examples[0].querySelector("h3")?.id);
    expect(within(examples[0] as HTMLElement).getByText("=IF(B2<=505,\"OK\",\"Lebih\")")).toBeTruthy();
    expect(document.querySelector('[data-slot="lesson-table"]')?.className).toContain("overflow-x-auto");
    const nav = screen.getByRole("navigation", { name: "Topik lain" });
    const [prev, next] = within(nav).getAllByRole("link");
    expect(prev.textContent).toContain("Sebelumnya");
    expect(prev.getAttribute("href")).toBe("/materi/02-logika/operator-perbandingan");
    expect(next.textContent).toContain("Berikutnya");
    expect(next.getAttribute("href")).toBe("/materi/02-logika/ifs-dan-if-bertingkat");
    expect(document.querySelector("article")?.getAttribute("lang")).toBe("id");
    for (const code of document.querySelectorAll("article code")) expect(code.getAttribute("lang")).toBe("en");
  });

  it("has no Sebelumnya on the first topic and no Berikutnya on the last", async () => {
    const first = render(await LessonPage(params("01-fondasi", "rumus-dan-alamat-sel")));
    expect(within(screen.getByRole("navigation", { name: "Topik lain" })).getAllByRole("link").map((a) => a.textContent)).toEqual([
      expect.stringContaining("Berikutnya"),
    ]);
    first.unmount();
    render(await LessonPage(params("09-summary", "conditional-formatting")));
    expect(within(screen.getByRole("navigation", { name: "Topik lain" })).getAllByRole("link").map((a) => a.textContent)).toEqual([
      expect.stringContaining("Sebelumnya"),
    ]);
  });

  it.each([
    ["01-fondasi", "tidak-ada"],
    ["01-fondasi", "vlookup"],
    ["09-x", "isi-cepat"],
  ])("404s for /materi/%s/%s", async (level, topik) => {
    await expect(LessonPage(params(level, topik))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });
});
