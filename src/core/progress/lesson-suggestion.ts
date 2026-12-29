import { resolveLessonRef, type LevelModule } from "@/core/content/level-module";
import { dailyOrder } from "./daily";
import type { LevelProgress } from "./level-progress";

/** The one lesson the Materi strip offers. */
export type LessonSuggestion =
  /** "Up next": before Practice `before`, or the Test, of the active `level`; the lesson may be in another level. */
  | { kind: "next"; level: number; before: number | "test"; levelId: string; lessonId: string }
  /** "Review today": no level is active. */
  | { kind: "review"; levelId: string; lessonId: string };

/**
 * With an active level: the lesson of its next practice not done yet, from
 * the first of that practice's Materi cards that links one; the level's first
 * lesson when only the Test is left (or no card links one). Without one
 * (every level passed): one lesson of all levels per local `date`
 * (`dailyOrder`). `null` when there is no lesson to offer. Pure.
 */
export function suggestLesson(progress: readonly LevelProgress[], modules: readonly LevelModule[], date: string): LessonSuggestion | null {
  const active = progress.find((level) => level.state === "active");
  const mod = active && modules.find((candidate) => candidate.number === active.number);
  if (!active || !mod) {
    const lessons = modules.flatMap((level) => (level.lessons ?? []).map((lesson) => ({ levelId: level.id, lessonId: lesson.id })));
    const pick = dailyOrder(lessons, date, (lesson) => `${lesson.levelId}/${lesson.lessonId}`).at(0);
    return pick ? { kind: "review", ...pick } : null;
  }
  const next = mod.items
    .filter((item) => item.kind === "practice" && !active.practicesDone.has(item.number))
    .sort((a, b) => a.number - b.number)
    .at(0);
  const ref = next?.materi?.find((card) => card.lessonId !== undefined)?.lessonId ?? mod.lessons?.at(0)?.id;
  if (ref === undefined) return null;
  return { kind: "next", level: mod.number, before: next?.number ?? "test", ...resolveLessonRef(ref, mod.id) };
}
