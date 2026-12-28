import type { ReactNode } from "react";
import type { LevelModule } from "@/core/content/level-module";
import { FINAL_EXAM_NAME, finalExamState, lastAvailableLevel, type FinalExamStanding, type ItemRecord, type LevelProgress } from "@/core/progress";
import { finalExamCounterText } from "@/components/results/outcome";
import { FINAL_EXAM, finalExam, levels } from "@/content/levels";
import { finalExamMessages } from "@/messages/id";
import { FINAL_EXAM_LOCKED_REASON, FinalExamPanel, LevelDetailPanel, ReadOnlyLevelPanel } from "./level-detail-panel";
import { LevelMapClient, type MapNode } from "./level-map-client";
import { completedItemIds, lockedReason, PRACTICE_COUNT, testResult } from "./level-panel";
import type { StartLock } from "./start-lock";

/** The CAP-15 side track (Next): an Under Construction node beside Level 8 (`key-level-map.html`). */
export const SIDE_TRACK_NAME = "Co-authoring";

/** The level whose panel is open on arrival: the active one, else the last passed (every available level passed), else none. */
export function defaultOpenLevel(progress: readonly LevelProgress[]): LevelProgress | undefined {
  return progress.find((entry) => entry.state === "active") ?? progress.findLast((entry) => entry.state === "passed");
}

/**
 * Level Map (EXPERIENCE.md › Level Map; CAP-1, CAP-9, CAP-15): Level 1 →
 * Ujian Akhir and the side track as Level Nodes, states from `levelProgress`
 * only (AD-7; the same view model as the Dashboard's Level Path), each node
 * opening its Level Detail Panel (read-only for locked / Under Construction).
 * The Ujian Akhir node follows `finalExamState` (7.4): locked until Test L09
 * is passed, then active with "Start Ujian Akhir"; once open it carries the
 * pass counter "n/5 passes in a row" as its caption and, once Lulus
 * (7.5), the state label "Lulus" (it stays startable).
 * Start keeps going through `canStart` on the server (4.3).
 */
export function LevelMapView({
  progress,
  modules = levels,
  records,
  bestScores,
  startLock,
  finalExamUnderConstruction = FINAL_EXAM.underConstruction,
  finalExamStanding = null,
}: {
  progress: readonly LevelProgress[];
  modules?: readonly LevelModule[];
  records?: ReadonlyMap<string, ItemRecord>;
  bestScores?: ReadonlyMap<string, number>;
  startLock?: StartLock;
  /** The Ujian Akhir's Under Construction flag (the registry's by default). */
  finalExamUnderConstruction?: boolean;
  /** The Ujian Akhir's pass counter and Lulus (`finalExamStanding`); `null`/absent hides them. */
  finalExamStanding?: FinalExamStanding | null;
}) {
  const nodes: MapNode[] = [];
  const panels: Record<string, ReactNode> = {};
  for (const level of progress) {
    const key = String(level.number);
    const mod = modules.find((candidate) => candidate.number === level.number);
    // Level 1 is never locked by a Test; no reason without a level before it.
    const locked = level.state === "locked" && level.number > 1;
    nodes.push({
      key,
      number: level.number,
      name: level.name,
      state: level.state,
      headingId: mod ? `level-${mod.id}-heading` : `level-${key}-heading`,
      detail: level.state === "active" ? `${level.practicesDone.size}/${PRACTICE_COUNT} practices done` : undefined,
      reasonId: locked ? `level-node-${key}-reason` : undefined,
      reason: locked ? lockedReason(level.number) : undefined,
    });
    panels[key] = mod ? (
      <LevelDetailPanel
        level={mod}
        state={level.state}
        completed={completedItemIds(mod, progress)}
        result={testResult(mod, progress)}
        records={records}
        bestScores={bestScores}
        startLock={startLock}
        lastLevel={lastAvailableLevel(modules)}
      />
    ) : (
      <ReadOnlyLevelPanel
        idBase={`level-${key}`}
        number={level.number}
        name={level.name}
        state={level.state === "locked" ? "locked" : "under_construction"}
      />
    );
  }
  const final = finalExamState(progress, finalExamUnderConstruction);
  const standing = final === "active" ? finalExamStanding : null;
  nodes.push({
    key: "final",
    number: null,
    name: FINAL_EXAM_NAME,
    state: final,
    final: true,
    detail: standing ? finalExamCounterText(standing.streak) : undefined,
    stateLabel: standing?.lulus ? finalExamMessages.lulusTag : undefined,
    headingId: "level-final-heading",
    reasonId: final === "locked" ? "level-node-final-reason" : undefined,
    reason: final === "locked" ? FINAL_EXAM_LOCKED_REASON : undefined,
  });
  panels.final =
    final === "active" ? (
      <FinalExamPanel
        functions={finalExam.functions}
        startLock={startLock}
        standing={standing}
        record={records?.get(FINAL_EXAM.itemId)}
        bestScore={bestScores?.get(FINAL_EXAM.itemId)}
      />
    ) : (
      <ReadOnlyLevelPanel idBase="level-final" number={null} name={FINAL_EXAM_NAME} state={final} reason={FINAL_EXAM_LOCKED_REASON} />
    );
  nodes.push({ key: "side", number: null, name: SIDE_TRACK_NAME, state: "under_construction", headingId: "level-side-heading" });
  panels.side = <ReadOnlyLevelPanel idBase="level-side" number={null} name={SIDE_TRACK_NAME} state="under_construction" />;

  // Every level passed and the Ujian Akhir open: its panel is the one to open on arrival.
  const open = defaultOpenLevel(progress);
  const defaultOpen = final === "active" && open?.state !== "active" ? "final" : open ? String(open.number) : null;
  return <LevelMapClient nodes={nodes} panels={panels} defaultOpen={defaultOpen} />;
}
