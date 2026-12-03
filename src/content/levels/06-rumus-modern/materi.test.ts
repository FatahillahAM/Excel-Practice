import { describe, expect, it } from "vitest";
import { materiSegments, SHORTCUT_RE, type MateriCard } from "@/core/content/level-module";
import { rumusModern } from "./index";
import { P1_MATERI } from "./practice-1";
import { P2_MATERI } from "./practice-2";
import { P3_MATERI } from "./practice-3";
import { P4_MATERI } from "./practice-4";
import { P5_MATERI } from "./practice-5";

/** Every text of a card, joined (title, concept, example, steps). */
const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
const normalize = (text: string) => text.replace(/\s+/g, "").toUpperCase();

describe("L06 Materi", () => {
  it("gives every Practice 2–4 cards linked to a Level 6 lesson, and the Test none", () => {
    const lessons = new Set(rumusModern.lessons!.map((lesson) => lesson.id));
    for (const item of rumusModern.items) {
      if (item.kind === "test") expect(item.materi, item.id).toBeUndefined();
      else {
        expect(item.materi?.length, item.id).toBeGreaterThanOrEqual(2);
        expect(item.materi?.length, item.id).toBeLessThanOrEqual(4);
        for (const card of item.materi!) expect(lessons.has(card.lessonId!), card.id).toBe(true);
      }
    }
  });

  it("writes every inline key in Excel key names", () => {
    for (const item of rumusModern.items) {
      for (const card of item.materi ?? []) {
        for (const segment of materiSegments(cardText(card))) if (segment.kind === "key") expect(segment.value, card.id).toMatch(SHORTCUT_RE);
      }
    }
  });

  // The questions' ranges (A2:A11 … F2:F15, every column of the log) and criteria cells; the Materi teaches the form on other ranges and cells.
  const ANSWER_CELLS = [
    ...["A", "B", "C", "D", "E", "F"].flatMap((c) => [11, 12, 13, 14, 15].map((end) => `${c}2:${c}${end}`)),
    ...["Q2", "Q3", "Q4", "Q5", "Q6", "U2", "U3", "N2", "N3", "N4", "O2", "O3", "V2", "V3"].map((ref) => `=${ref}`),
  ];
  it.each<[string, readonly MateriCard[], string[]]>([
    ["L06-P1", P1_MATERI, ["UNIQUE(B2:C"]],
    ["L06-P2", P2_MATERI, ["\"Tidak ada\")"]],
    ["L06-P3", P3_MATERI, ["SORT(FILTER(A2:E"]],
    ["L06-P4", P4_MATERI, ["SUMIFS(F2:F", "SUMIFS(E2:E"]],
    ["L06-P5", P5_MATERI, ["SEQUENCE(COUNTA(A2"]],
  ])("does not give away the formulas or answer cells of %s", (_id, materi, answers) => {
    for (const card of materi) {
      for (const answer of [...answers, ...ANSWER_CELLS]) expect(normalize(cardText(card)), `${card.id}: ${answer}`).not.toContain(normalize(answer));
    }
  });
});
