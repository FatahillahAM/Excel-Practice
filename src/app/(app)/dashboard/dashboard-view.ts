import { FINAL_EXAM, levels } from "@/content/levels";
import type { LevelModule } from "@/core/content/level-module";
import {
  availableLevelsComplete,
  finalExamState,
  lastOpenableLevel,
  streakState,
  type FinalExamStanding,
  type LevelProgress,
  type StreakOverview,
} from "@/core/progress";
import { completedItemIds, levelPanel, testResult, type LevelPanel } from "../levels/level-panel";

/** What the Continue card offers: the active level, the open Ujian Akhir, or nothing new to open. */
export type ContinueView =
  | { kind: "level"; mod: LevelModule; panel: LevelPanel; /** What this level's Test opens: "Level 7", or "Ujian Akhir". */ opens: string }
  | { kind: "final"; standing: FinalExamStanding | null }
  /** Every available level passed and what follows is not out yet (`comingSoonLine(lastLevel)`). */
  | { kind: "end"; lastLevel: number }
  | { kind: "none" };

/** The next thing to do, from the same view model as /levels (`levelPanel`), so both offer the same Start. */
export function continueView({
  progress,
  modules = levels,
  finalExamUnderConstruction = FINAL_EXAM.underConstruction,
  standing = null,
}: {
  progress: readonly LevelProgress[];
  modules?: readonly LevelModule[];
  finalExamUnderConstruction?: boolean;
  /** `null`: the counter could not be read (it is hidden). */
  standing?: FinalExamStanding | null;
}): ContinueView {
  const active = progress.find((level) => level.state === "active");
  // "active" implies a module of the registry `levelProgress` read.
  const mod = active && modules.find((candidate) => candidate.number === active.number);
  if (active && mod) {
    const last = progress.at(-1)?.number === active.number;
    return {
      kind: "level",
      mod,
      panel: levelPanel(mod, completedItemIds(mod, progress), testResult(mod, progress)),
      opens: last ? "Ujian Akhir" : `Level ${active.number + 1}`,
    };
  }
  if (finalExamState(progress, finalExamUnderConstruction) === "active") return { kind: "final", standing };
  const lastLevel = lastOpenableLevel(progress);
  if (lastLevel !== null && availableLevelsComplete(progress)) return { kind: "end", lastLevel };
  return { kind: "none" };
}

/** No graded attempt of any level yet. */
export function isNewAccount(progress: readonly LevelProgress[]): boolean {
  return progress.every((level) => level.practicesDone.size === 0 && !level.testAttempted);
}

/** The line under the title, worded by `StatusLine` (it needs the hour of the day). */
export type DashboardLine =
  | { kind: "welcome" }
  | { kind: "keep"; days: number }
  | { kind: "startAgain" }
  | { kind: "frozen" }
  | { kind: "done"; next: string | null }
  | { kind: "finalExam" };

/**
 * Which line fits: without a streak read, none. Today not practised: what one
 * practice does for the streak. Done today: what comes next (`next`, left out
 * while an attempt runs or when progress could not be read), or, once every
 * level is passed, the Ujian Akhir until Lulus.
 */
export function dashboardLine({
  streak,
  progress,
  next,
  lulus,
}: {
  streak: StreakOverview | null | "failed";
  progress: readonly LevelProgress[] | "failed";
  next: ContinueView | null;
  lulus: boolean;
}): DashboardLine | null {
  if (streak === null || streak === "failed") return null;
  switch (streakState(streak)) {
    case "at_risk":
      return { kind: "keep", days: streak.count };
    case "zero":
      // "Welcome" only when the account is known to be new.
      return progress !== "failed" && isNewAccount(progress) && streak.longest === 0 ? { kind: "welcome" } : { kind: "startAgain" };
    case "frozen":
      return { kind: "frozen" };
    case "safe":
      if (next?.kind === "final" && !lulus) return { kind: "finalExam" };
      if (next?.kind !== "level") return { kind: "done", next: null };
      return { kind: "done", next: next.panel.next?.label ?? (next.panel.primary ? "Test" : null) };
  }
}
