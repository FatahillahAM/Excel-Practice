import { describe, expect, it, vi } from "vitest";

vi.mock("../progress", () => ({ loadProgress: vi.fn(), loadToday: vi.fn() }));

import { levels } from "@/content/levels";
import { levelProgress } from "@/core/progress";
import { materiMessages } from "@/messages/id";
import { materiStatus } from "./materi-status";

describe("materiStatus", () => {
  it("the states by level and the strip's lesson with its link", () => {
    const status = materiStatus(levelProgress([], levels), "2026-11-19");
    expect(status.states).toMatchObject({ 1: "active", 2: "locked", 9: "locked" });
    expect(status.strip).toMatchObject({ kind: "next", level: 1, note: materiMessages.upNext("Practice 1", null) });
    expect(status.strip!.href).toMatch(/^\/materi\/01-fondasi\//);
  });

  it("a card may link a lesson of another level: the note names that level", () => {
    const [first, second] = levels;
    const modules = [{ ...first, items: first.items.map((item) => (item.id === "L01-P1" ? { ...item, materi: [{ ...item.materi![0], lessonId: `${second.id}/${second.lessons![0].id}` }] } : item)) }, second];
    const { strip } = materiStatus(levelProgress([], modules), "2026-11-19", modules);
    expect(strip).toMatchObject({ level: 1, title: second.lessons![0].title, note: "Topik dari Level 2, cocok dibaca sebelum Practice 1." });
  });
});
