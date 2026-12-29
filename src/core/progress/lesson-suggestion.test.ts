import { describe, expect, it } from "vitest";
import { FIXTURE_LEVELS } from "@/core/content/__fixtures__/levels";
import type { LevelModule } from "@/core/content/level-module";
import { levelProgress, type GradedAttempt } from "./level-progress";
import { suggestLesson } from "./lesson-suggestion";

const graded = (...itemIds: string[]): GradedAttempt[] =>
  itemIds.map((itemId) => ({ id: itemId, itemId, score: 90, startedAt: "2026-11-02T01:00:00Z", receivedAt: "2026-11-02T01:05:00Z" }));
const practices = (level: number) => [1, 2, 3, 4, 5].map((n) => `L0${level}-P${n}`);

/** The fixture levels with two lessons each ("satu", "dua"); `refs`: the `lessonId` of each Materi card per item. */
const withLessons = (refs: Record<string, (string | undefined)[]>): LevelModule[] =>
  FIXTURE_LEVELS.map((mod) => ({
    ...mod,
    lessons: ["satu", "dua"].map((id) => ({ id, title: id })) as unknown as LevelModule["lessons"],
    items: mod.items.map((item) => ({ ...item, materi: item.materi?.map((card, i) => ({ ...card, lessonId: refs[item.id]?.[i] })) })),
  }));
const suggest = (modules: LevelModule[], done: string[], date = "2026-11-19") => suggestLesson(levelProgress(graded(...done), modules), modules, date);

describe("suggestLesson", () => {
  const [one, two] = FIXTURE_LEVELS.map((mod) => mod.id);

  it("the next practice not done: its first Materi card with a lesson", () => {
    const modules = withLessons({ "L01-P1": ["satu"], "L01-P2": [undefined, "dua"] });
    expect(suggest(modules, [])).toEqual({ kind: "next", level: 1, before: 1, levelId: one, lessonId: "satu" });
    expect(suggest(modules, ["L01-P1"])).toEqual({ kind: "next", level: 1, before: 2, levelId: one, lessonId: "dua" });
    expect(suggest(modules, ["L01-P2"])).toMatchObject({ before: 1 });
  });

  it("a card may point to a lesson of another level", () => {
    expect(suggest(withLessons({ "L01-P1": [`${two}/dua`] }), [])).toEqual({ kind: "next", level: 1, before: 1, levelId: two, lessonId: "dua" });
  });

  it("the level's first lesson before the Test, and when no card links one", () => {
    const modules = withLessons({ "L01-P1": ["dua"] });
    expect(suggest(modules, practices(1))).toEqual({ kind: "next", level: 1, before: "test", levelId: one, lessonId: "satu" });
    expect(suggest(modules, ["L01-P1"])).toMatchObject({ before: 2, lessonId: "satu" });
  });

  it("every level passed: one lesson per date, over all levels", () => {
    const modules = withLessons({});
    const all = modules.flatMap((mod) => mod.items.map((item) => item.id));
    expect(suggest(modules, all)).toMatchObject({ kind: "review" });
    expect(suggest(modules, all)).toEqual(suggest(modules, all));
    const picks = Array.from({ length: 30 }, (_, i) => suggest(modules, all, `2026-11-${String(i + 1).padStart(2, "0")}`)!);
    expect(new Set(picks.map((pick) => pick.levelId)).size).toBe(modules.length);
    expect(new Set(picks.map((pick) => pick.lessonId))).toEqual(new Set(["satu", "dua"]));
  });

  it("nothing to offer without lessons", () => {
    expect(suggest([...FIXTURE_LEVELS], [])).toBeNull();
    expect(suggestLesson([], [], "2026-11-19")).toBeNull();
  });
});
