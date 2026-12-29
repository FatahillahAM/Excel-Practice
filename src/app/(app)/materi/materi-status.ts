import { unstable_rethrow } from "next/navigation";
import { findLesson, levels } from "@/content/levels";
import type { LevelModule } from "@/core/content/level-module";
import { suggestLesson, type LevelProgress, type LevelState } from "@/core/progress";
import { materiMessages } from "@/messages/id";
import { loadProgress, loadToday } from "../progress";

/** The strip above the topics (DESIGN.md › Materi): one lesson to read now. */
export interface MateriStrip {
  kind: "next" | "review";
  /** The level in the label and on the hex. */
  level: number;
  /** With Materi markup. */
  title: string;
  href: string;
  /** Why this one; Indonesian. */
  note: string;
}

/** What the Materi page shows of the user's progress, beside the topics everybody sees. */
export interface MateriStatus {
  states: Record<number, LevelState>;
  strip: MateriStrip | null;
}

export function materiStatus(progress: readonly LevelProgress[], today: string, modules: readonly LevelModule[] = levels): MateriStatus {
  return {
    states: Object.fromEntries(progress.map((level) => [level.number, level.state])),
    strip: materiStrip(progress, today, modules),
  };
}

function materiStrip(progress: readonly LevelProgress[], today: string, modules: readonly LevelModule[]): MateriStrip | null {
  const suggestion = suggestLesson(progress, modules, today);
  const found = suggestion && findLesson(suggestion.levelId, suggestion.lessonId);
  if (!suggestion || !found) return null;
  const { lesson, level, href } = found;
  if (suggestion.kind === "review") return { kind: "review", level: level.number, title: lesson.title, href, note: materiMessages.review };
  const before = suggestion.before === "test" ? `Test Level ${suggestion.level}` : `Practice ${suggestion.before}`;
  return {
    kind: "next",
    level: suggestion.level,
    title: lesson.title,
    href,
    note: materiMessages.upNext(before, level.number === suggestion.level ? null : level.number),
  };
}

/**
 * Server only: `materiStatus` of the session user, today. `null` when
 * progress could not be read (already logged) or anything threw
 * (`materi.status_failed`): the page then shows the topics alone.
 */
export async function loadMateriStatus(): Promise<MateriStatus | null> {
  try {
    const [progress, today] = await Promise.all([loadProgress(), loadToday()]);
    return progress === "failed" ? null : materiStatus(progress, today);
  } catch (error) {
    unstable_rethrow(error);
    console.error(JSON.stringify({ event: "materi.status_failed", name: (error as Error)?.name ?? "unknown" }));
    return null;
  }
}
