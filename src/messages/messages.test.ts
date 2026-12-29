import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { en } from "./en";
import { id } from "./id";

/** Every text of a dictionary by its path; a function is called with example values. */
function texts(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  if (typeof node === "object" && node !== null) return Object.entries(node).flatMap(([key, value]) => texts(value, path === "" ? key : `${path}.${key}`));
  return [];
}
const functions = (node: unknown, path = ""): string[] =>
  typeof node === "function"
    ? [path]
    : typeof node === "object" && node !== null
      ? Object.entries(node).flatMap(([key, value]) => functions(value, path === "" ? key : `${path}.${key}`))
      : [];

describe("the two languages", () => {
  it("have the same texts, none empty", () => {
    expect(texts(en).map(([path]) => path)).toEqual(texts(id).map(([path]) => path));
    expect(functions(en)).toEqual(functions(id));
    expect(texts(en).length).toBeGreaterThan(200);
    for (const [path, text] of [...texts(en), ...texts(id)]) expect(text.trim(), path).not.toBe("");
  });

  it("have the same Setup Steps: the same Excel names in Kbd, in the same step", () => {
    const names = (messages: typeof id) => messages.setup.steps("C:\\X", "File > Options").map((step) => step.body.flatMap((part) => (typeof part === "string" ? [] : [part.kbd])));
    expect(names(en)).toEqual(names(id));
  });

  it("name every level: as in the content in Indonesian, translated in English", () => {
    for (const { name } of levels) expect(id.item.levelName(name)).toBe(name);
    const translated = levels.filter(({ name }) => en.item.levelName(name) !== name).map(({ name }) => name);
    const same = levels.map(({ name }) => name).filter((name) => !translated.includes(name));
    // Only names that are English already stay the same.
    expect(same).toMatchInlineSnapshot(`
      [
        "Pivot",
        "Summary",
      ]
    `);
  });

  it("count in words: one and many", () => {
    expect([en.hint.count(1), en.hint.count(2)]).toEqual(["1 hint", "2 hints"]);
    expect([id.hint.count(1), id.hint.count(2)]).toEqual(["1 petunjuk", "2 petunjuk"]);
    expect([en.exam.minutesLeft(1), en.exam.minutesLeft(5)]).toEqual(["1 minute left.", "5 minutes left."]);
    expect([en.streak.timeLeft(0), en.streak.timeLeft(25 * 60)]).toEqual(["0h 0m left", "25h 0m left"]);
  });

  it("say why an upload was refused, one text per reason", () => {
    for (const { upload } of [en, id]) expect(new Set(Object.values(upload.errors)).size).toBe(8);
  });
});
