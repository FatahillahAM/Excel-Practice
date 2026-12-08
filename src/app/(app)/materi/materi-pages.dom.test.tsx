// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const notFound = vi.hoisted(() => vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
}));
vi.mock("next/navigation", () => ({ notFound, usePathname: () => "/materi" }));

import { allLessons } from "@/content/levels";
import LessonPage, { generateStaticParams } from "./[level]/[topik]/page";
import MateriPage from "./page";

const params = (level: string, topik: string) => ({ params: Promise.resolve({ level, topik }) });

describe("Materi page (5.8)", () => {
  it("lists Levels 1–9 with every topic linked, no gating", () => {
    render(<MateriPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Materi" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Level 1 · Fondasi",
      "Level 2 · Logika",
      "Level 3 · Hitung bersyarat",
      "Level 4 · Cari data",
      "Level 5 · Rapikan data",
      "Level 6 · Rumus modern",
      "Level 7 · Pivot",
      "Level 8 · Lintas file",
      "Level 9 · Summary",
    ]);
    const links = document.querySelectorAll<HTMLAnchorElement>('[data-slot="materi-topic"]');
    expect(links).toHaveLength(45);
    expect(links[0].getAttribute("href")).toBe("/materi/01-fondasi/rumus-dan-alamat-sel");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual(allLessons().map((entry) => entry.href));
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
