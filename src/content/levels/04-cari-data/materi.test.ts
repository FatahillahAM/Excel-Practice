import { describe, expect, it } from "vitest";
import { materiSegments, SHORTCUT_RE, type MateriCard } from "@/core/content/level-module";
import { cariData } from "./index";
import { P1_MATERI } from "./practice-1";
import { P2_MATERI } from "./practice-2";
import { P3_MATERI } from "./practice-3";
import { P4_MATERI } from "./practice-4";
import { P5_MATERI } from "./practice-5";

/** Every text of a card, joined (title, concept, example, steps). */
const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
/** Uppercase, no spaces: how formulas are compared. */
const normalize = (text: string) => text.replace(/\s+/g, "").toUpperCase();

describe("L04 Materi", () => {
  it("gives every Practice 2–4 cards and the Test none", () => {
    for (const item of cariData.items) {
      if (item.kind === "test") expect(item.materi, item.id).toBeUndefined();
      else {
        expect(item.materi?.length, item.id).toBeGreaterThanOrEqual(2);
        expect(item.materi?.length, item.id).toBeLessThanOrEqual(4);
      }
    }
  });

  it("writes every inline key in Excel key names", () => {
    for (const item of cariData.items) {
      for (const card of item.materi ?? []) {
        for (const segment of materiSegments(cardText(card))) {
          if (segment.kind === "key") expect(segment.value, card.id).toMatch(SHORTCUT_RE);
        }
      }
    }
  });

  // The questions' master columns, lookup cells and tables (see each practice's header); the Materi teaches the form on other sheets and cells.
  const ANSWER_CELLS = ["$A$2", "$B$2", "$C$2", "$D$2", "$E$2", "C$2", "H2", "$H2", "I2", "N2", "Q2", "A:A", "A:E", "B:B", "E:E"];
  it.each<[string, readonly MateriCard[], string[]]>([
    ["L04-P1", P1_MATERI, ["VLOOKUP(H", ",2,FALSE)", ",3,FALSE)", ",5,FALSE)"]],
    ["L04-P2", P2_MATERI, ["XLOOKUP(H", "I2*XLOOKUP"]],
    ["L04-P3", P3_MATERI, ["XLOOKUP(H", "XLOOKUP($H", '"Tidak ada"']],
    ["L04-P4", P4_MATERI, ["MATCH(H", "MATCH(N", "INDEX($A", "INDEX($B", "INDEX($E"]],
    ["L04-P5", P5_MATERI, ["LOOKUP(H", "LOOKUP(N", "I2*"]],
  ])("does not give away the formulas or answer cells of %s", (_id, materi, answers) => {
    for (const card of materi) {
      for (const answer of [...answers, ...ANSWER_CELLS]) expect(normalize(cardText(card)), `${card.id}: ${answer}`).not.toContain(normalize(answer));
    }
  });
});
