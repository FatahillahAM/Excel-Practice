// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { P3_MATERI } from "@/content/levels/01-fondasi/practice-3";
import { P4_MATERI } from "@/content/levels/01-fondasi/practice-4";
import { MateriSheet } from "./materi-sheet";

describe("MateriSheet (5.7)", () => {
  it("opens the L01-P3 cards in a labelled dialog, Indonesian text with English code and keys", async () => {
    render(<MateriSheet itemLabel="Practice 3" cards={P3_MATERI} />);
    await userEvent.click(screen.getByRole("button", { name: "Lessons · 3 cards, Practice 3" }));
    const sheet = screen.getByRole("dialog", { name: "Lessons for Practice 3" });
    const cards = within(sheet).getAllByRole("article");
    expect(cards.map((card) => within(card).getByRole("heading").textContent)).toEqual([
      "1.SORT: urut naik atau turun",
      "2.SORTBY: urut berdasarkan kolom lain",
      "3.Spill: cukup satu sel",
    ]);
    for (const card of cards) expect(card.getAttribute("lang")).toBe("id");
    const codes = sheet.querySelectorAll("code");
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) expect(code.getAttribute("lang")).toBe("en");
    const keys = sheet.querySelectorAll("kbd");
    expect([...keys].map((key) => key.textContent)).toContain("Delete");
    for (const key of keys) expect(key.getAttribute("lang")).toBe("en");
    expect(within(sheet).getByText("=SORT(C2:C9,1,1)")).toBeTruthy();
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    render(<MateriSheet itemLabel="Practice 3" cards={P3_MATERI} />);
    const trigger = screen.getByRole("button", { name: /Lessons/ });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("links cards with a lessonId to their full lesson (5.8)", async () => {
    render(<MateriSheet itemLabel="Practice 3" cards={P3_MATERI} levelId="01-fondasi" />);
    await userEvent.click(screen.getByRole("button", { name: /Lessons/ }));
    const links = within(screen.getByRole("dialog")).getAllByRole("link", { name: "Read the full lesson" });
    expect(links).toHaveLength(3);
    for (const link of links) expect(link.getAttribute("href")).toBe("/materi/01-fondasi/sort-filter-spill");
  });

  it("links a cross-level lessonId to that level's lesson", async () => {
    render(<MateriSheet itemLabel="Practice 4" cards={P4_MATERI} levelId="01-fondasi" />);
    await userEvent.click(screen.getByRole("button", { name: /Lessons/ }));
    const hrefs = within(screen.getByRole("dialog")).getAllByRole("link", { name: "Read the full lesson" }).map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["/materi/01-fondasi/sort-filter-spill", "/materi/02-logika/countif", "/materi/02-logika/countif"]);
  });

  it("shows no lesson link without a levelId", async () => {
    render(<MateriSheet itemLabel="Practice 3" cards={P3_MATERI} />);
    await userEvent.click(screen.getByRole("button", { name: /Lessons/ }));
    expect(within(screen.getByRole("dialog")).queryByRole("link", { name: "Read the full lesson" })).toBeNull();
  });

  it("renders nothing without cards", () => {
    const { container } = render(<MateriSheet itemLabel="Test" cards={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
