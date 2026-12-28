import { Lock } from "lucide-react";
import { FinalExamCounter } from "@/components/final-exam/final-exam-counter";
import { LevelNodeRow } from "@/components/levels/level-node";
import type { LevelModule } from "@/core/content/level-module";
import {
  availableLevelsComplete,
  FINAL_EXAM_NAME,
  finalExamState,
  lastOpenableLevel,
  type FinalExamStanding,
  type LevelProgress,
} from "@/core/progress";
import { FINAL_EXAM, levels } from "@/content/levels";
import { cn } from "@/lib/utils";
import { finalExamMessages, shellMessages } from "@/messages/id";
import {
  completedItemIds,
  levelPanel,
  PRACTICE_COUNT,
  testLockLine,
  testResult,
  comingSoonLine,
  type LevelPanel,
  type PipState,
} from "../levels/level-panel";
import { StartControl } from "../levels/start-control";
import type { StartLock } from "../levels/start-lock";
import { loadFinalExamStanding, loadProgress } from "../progress";

const CARD = "flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-4";

const PIP: Record<PipState, string> = {
  done: "bg-primary",
  next: "bg-[repeating-linear-gradient(-45deg,var(--glow)_0_3px,transparent_3px_6px)] shadow-[inset_0_0_0_1.5px_var(--primary)]",
  pending: "bg-card shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]",
};

/** The active level's panel view (pips, count, Primary Button, Test), from the same view model as /levels. */
function activeCallout(level: LevelProgress, modules: readonly LevelModule[]): LevelPanel {
  // "active" implies a module of the registry `levelProgress` read.
  const mod = modules.find((candidate) => candidate.number === level.number)!;
  return levelPanel(mod, completedItemIds(mod, [level]), testResult(mod, [level]));
}

/**
 * Level Path (DESIGN.md › Dashboard; EXPERIENCE.md): Level 1 → Ujian Akhir as
 * an ordered list, each node passed / active (`aria-current="step"`) /
 * locked / Under Construction; the active node carries Practice Pips and
 * "x/5 practices done" and the Level Callout's Primary Button ("Start
 * Practice N" / "Start Test" / "Try the Test again"; `startLock` disables it)
 * or the Test lock line. After the last available level's Test passes, that
 * level carries the end-of-content line and "Practice again" to /levels (the Level Detail Panel). The
 * Ujian Akhir row follows `finalExamState` (7.4): locked until Test L09 is passed, then active with
 * "Start Ujian Akhir"; once open it carries the pass counter "n/5 passes in a row" and, once
 * Lulus (7.5), the state label "Lulus" and the Lulus tag (Start stays: it can be taken again).
 * Pure view of `levelProgress` over `modules` (the registry by default); no motion.
 */
export function LevelPathView({
  progress,
  modules = levels,
  startLock,
  finalExamUnderConstruction = FINAL_EXAM.underConstruction,
  finalExamStanding = null,
}: {
  progress: readonly LevelProgress[];
  modules?: readonly LevelModule[];
  startLock?: StartLock;
  /** The Ujian Akhir's Under Construction flag (the registry's by default). */
  finalExamUnderConstruction?: boolean;
  /** The Ujian Akhir's pass counter and Lulus (`finalExamStanding`); `null`/absent hides the counter. */
  finalExamStanding?: FinalExamStanding | null;
}) {
  const v1End = availableLevelsComplete(progress);
  const lastLevel = lastOpenableLevel(progress);
  const final = finalExamState(progress, finalExamUnderConstruction);
  // The Ujian Akhir is the current step once it is open and no level is active.
  const finalCurrent = final === "active" && !progress.some((level) => level.state === "active");
  const standing = final === "active" ? finalExamStanding : null;
  return (
    <nav aria-label="Level path" className="w-full rounded-lg border border-border bg-card p-4 sm:p-[22px]">
      <ol className="flex flex-col gap-2">
        {progress.map((level) => {
          const active = level.state === "active";
          const muted = level.state === "locked" || level.state === "under_construction";
          const callout = active ? activeCallout(level, modules) : null;
          return (
            <li
              key={level.number}
              data-state={level.state}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex flex-col gap-2 rounded-md px-3 py-2",
                active && "bg-muted shadow-[inset_0_0_0_1.5px_var(--primary)]",
                (active || level.state === "passed") && "glow-orbit",
                muted && "text-muted-foreground",
              )}
            >
              <LevelNodeRow node={{ key: String(level.number), number: level.number, name: level.name, state: level.state }} />
              {callout && (
                <div className="flex items-center gap-3">
                  <div aria-hidden="true" className="flex flex-1 gap-1">
                    {callout.pips.map((pip, index) => (
                      <span key={index} data-pip={pip} className={cn("h-2 flex-1 rounded-[3px]", PIP[pip])} />
                    ))}
                  </div>
                  <span className="text-xs leading-[1.4] font-medium whitespace-nowrap text-muted-foreground">
                    {callout.doneCount}/{PRACTICE_COUNT} practices done
                  </span>
                </div>
              )}
              {callout?.primary && (
                <StartControl itemId={callout.primary.itemId} text={callout.primary.text} lock={startLock} />
              )}
              {callout && !callout.primary && callout.test.status === "locked" && (
                <p className="flex items-center gap-1.5 text-xs leading-[1.4] font-medium text-muted-foreground">
                  <Lock aria-hidden="true" className="size-[13px] shrink-0 text-warning" />
                  {testLockLine(callout.test.toGo)}
                </p>
              )}
              {v1End && lastLevel !== null && level.number === lastLevel && (
                <div className="flex flex-col gap-2">
                  <p className="font-bold text-primary">{comingSoonLine(lastLevel, !finalExamUnderConstruction)}</p>
                  <a
                    href="/levels"
                    className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-[18px] font-bold text-primary-foreground shadow-[0_4px_0_0_var(--primary-edge)] sm:w-auto sm:self-start"
                  >
                    Practice again
                  </a>
                </div>
              )}
            </li>
          );
        })}
        <li
          data-state={final}
          aria-current={finalCurrent ? "step" : undefined}
          className={cn(
            "flex flex-col gap-2 rounded-md px-3 py-2",
            finalCurrent && "glow-orbit bg-muted shadow-[inset_0_0_0_1.5px_var(--primary)]",
            final !== "active" && "text-muted-foreground",
          )}
        >
          <LevelNodeRow
            node={{
              key: "final",
              number: null,
              name: FINAL_EXAM_NAME,
              state: final,
              final: true,
              stateLabel: standing?.lulus ? finalExamMessages.lulusTag : undefined,
            }}
          />
          {standing && <FinalExamCounter standing={standing} tag={false} className="text-xs leading-[1.4] font-medium text-muted-foreground" />}
          {final === "active" && <StartControl itemId={FINAL_EXAM.itemId} text={`Start ${FINAL_EXAM_NAME}`} lock={startLock} />}
        </li>
      </ol>
    </nav>
  );
}

/**
 * Server part: read progress per request; a failed read replaces the path with the first-load message.
 * Once the Ujian Akhir is open, its pass counter too (`loadFinalExamStanding`; a failed read hides only the counter).
 */
export async function LevelPath({ startLock }: { startLock?: StartLock } = {}) {
  const progress = await loadProgress();
  if (progress === "failed") {
    return (
      <div className={CARD}>
        <p role="alert" lang="id">
          {shellMessages.firstLoadFailed}
        </p>
        {/* A full reload, as the other first-load alerts do. */}
        <a href="/dashboard" className="font-bold text-primary underline-offset-4 hover:underline">
          Try again
        </a>
      </div>
    );
  }
  // The pass counter is read only once the Ujian Akhir is open (no attempt of it exists before).
  const finalExamStanding = finalExamState(progress, FINAL_EXAM.underConstruction) === "active" ? await loadFinalExamStanding() : null;
  return <LevelPathView progress={progress} startLock={startLock} finalExamStanding={finalExamStanding} />;
}

/** Shaped like the path: the active node with its pips, then nine rows. */
export function LevelPathSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-slot="level-path-skeleton"
      className="flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-4 sm:p-[22px]"
    >
      <div className="h-[60px] rounded-md bg-muted" />
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="h-9 rounded-md bg-muted" />
      ))}
    </div>
  );
}
