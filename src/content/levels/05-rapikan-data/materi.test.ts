import { describe, expect, it } from "vitest";
import { materiSegments, SHORTCUT_RE, type MateriCard } from "@/core/content/level-module";
import { rapikanData } from "./index";
import { P1_MATERI } from "./practice-1";
import { P2_MATERI } from "./practice-2";
import { P3_MATERI } from "./practice-3";
import { P4_MATERI } from "./practice-4";
import { P5_MATERI } from "./practice-5";

/** Every text of a card, joined (title, concept, example, steps). */
const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
const normalize = (text: string) => text.replace(/\s+/g, "").toUpperCase();

describe("L05 Materi", () => {
  it("gives every Practice 2–4 cards linked to a Level 5 lesson, and the Test none", () => {
    const lessons = new Set(rapikanData.lessons!.map((lesson) => lesson.id));
    for (const item of rapikanData.items) {
      if (item.kind === "test") expect(item.materi, item.id).toBeUndefined();
      else {
        expect(item.materi?.length, item.id).toBeGreaterThanOrEqual(2);
        expect(item.materi?.length, item.id).toBeLessThanOrEqual(4);
        for (const card of item.materi!) expect(lessons.has(card.lessonId!), card.id).toBe(true);
      }
    }
  });

  it("writes every inline key in Excel key names", () => {
    for (const item of rapikanData.items) {
      for (const card of item.materi ?? []) {
        for (const segment of materiSegments(cardText(card))) if (segment.kind === "key") expect(segment.value, card.id).toMatch(SHORTCUT_RE);
      }
    }
  });

  // The questions' cells (see each practice's header); the Materi teaches the form on other cells.
  const ANSWER_CELLS = ["(A2", "(B2", "(C2", "(F2", "(H2", "$A$2"];
  it.each<[string, readonly MateriCard[], string[]]>([
    ["L05-P1", P1_MATERI, ["PROPER(TRIM(A", "TRIM(CLEAN(B", "UPPER(TRIM(C"]],
    ["L05-P2", P2_MATERI, ["FIND(\"-\",A2", "RIGHT(A2", "LEN(A2"]],
    ["L05-P3", P3_MATERI, ["DATE(B2", "EDATE(F2", "MONTH(H2", "H2-F2"]],
    ["L05-P4", P4_MATERI, ["COUNTIF($A$2"]],
    ["L05-P5", P5_MATERI, []],
  ])("does not give away the formulas or answer cells of %s", (_id, materi, answers) => {
    for (const card of materi) {
      for (const answer of [...answers, ...ANSWER_CELLS]) expect(normalize(cardText(card)), `${card.id}: ${answer}`).not.toContain(normalize(answer));
    }
  });
});
