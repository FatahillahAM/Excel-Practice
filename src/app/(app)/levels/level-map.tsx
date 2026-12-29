import type { ReactNode } from "react";
import { useMessages } from "#messages";
import type { Messages } from "@/messages";
import type { LevelModule } from "@/core/content/level-module";
import { finalExamState, lastAvailableLevel, type FinalExamStanding, type ItemRecord, type LevelProgress, type LevelState } from "@/core/progress";
import { finalExamCounterValue } from "@/core/progress/final-exam-standing";
import type { HexState } from "@/components/levels/hex-node";
import { finalExamCounterText } from "@/components/results/outcome";
import { FINAL_EXAM, finalExam, levels } from "@/content/levels";
import { FinalExamPanel, LAST_LEVEL, LevelDetailPanel, ReadOnlyLevelPanel } from "./level-detail-panel";
import { LevelMapClient, type MapNode } from "./level-map-client";
import { completedItemIds, levelPanel, PRACTICE_COUNT, testResult, type LevelPanel } from "./level-panel";
import type { StartLock } from "./start-lock";

/** The CAP-15 side track (Next): an Under Construction node beside Level 8 (`key-level-map.html`). */
export const SIDE_TRACK_NAME = "Co-authoring";

/** A level's (or the Ujian Akhir's) state as its hex's top face. */
const LEVEL_HEX: Record<LevelState, HexState> = { passed: "passed", active: "active", locked: "locked", under_construction: "uc" };

/**
 * A level's Test as its own small node on the path (9.1 decision): passed
 * with the Test's best score, Ready (current) once the 5 practices are done,
 * "n to go" while the level is active, else locked (Under Construction with
 * its level). It opens the level's panel; locked, its reason is described.
 */
function testNode(
  t: Messages,
  level: LevelProgress,
  key: string,
  headingId: string,
  view: LevelPanel | null,
  mod: LevelModule | undefined,
  bestScores: ReadonlyMap<string, number> | undefined,
): MapNode {
  const testId = mod?.items.find((item) => item.kind === "test")?.id;
  const best = level.state === "passed" && testId ? bestScores?.get(testId) : undefined;
  const open = view !== null && (view.test.status === "open" || view.test.status === "failed");
  const base = { key: `test-${key}`, panel: key, kind: "test" as const, number: level.number, name: t.item.testOf(level.number), headingId };
  if (level.state === "passed") return { ...base, state: "passed", hex: "passed", caption: best === undefined ? t.levels.state.passed : `${t.levels.state.passed} · ${best}` };
  if (open) return { ...base, state: "active", hex: "open", current: true, caption: t.levels.ready, callout: view.test.status === "failed" ? t.start.testAgain : t.start.test };
  if (level.state === "under_construction") return { ...base, state: "under_construction", hex: "uc", caption: t.levels.state.under_construction };
  const reason = view ? t.levels.testLocked(PRACTICE_COUNT, view.test.toGo) : level.number > 1 ? t.levels.locked(level.number - 1) : undefined;
  return {
    ...base,
    state: "locked",
    hex: "locked",
    caption: view ? t.levels.toGo(view.test.toGo) : t.levels.state.locked,
    reasonId: reason ? `level-node-test-${key}-reason` : undefined,
    reason,
  };
}

/** The level whose panel is open on arrival: the active one, else the last passed (every available level passed), else none. */
export function defaultOpenLevel(progress: readonly LevelProgress[]): LevelProgress | undefined {
  return progress.find((entry) => entry.state === "active") ?? progress.findLast((entry) => entry.state === "passed");
}

/**
 * Level Map (EXPERIENCE.md › Level Map; CAP-1, CAP-9, CAP-15): Level 1 →
 * Ujian Akhir and the side track as Level Nodes, states from `levelProgress`
 * only (AD-7; the same view model as the Dashboard), each node
 * opening its Level Detail Panel (read-only for locked / Under Construction).
 * Since 9.2 every level's Test is a small node after it on the path (it
 * opens the level's panel), and the next thing to do is the current node:
 * the active level ("Next · Practice n"), its Test once ready ("Start
 * Test"), or the open Ujian Akhir.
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
  const t = useMessages();
  const nodes: MapNode[] = [];
  const panels: Record<string, ReactNode> = {};
  for (const level of progress) {
    const key = String(level.number);
    const mod = modules.find((candidate) => candidate.number === level.number);
    // Level 1 is never locked by a Test; no reason without a level before it.
    const locked = level.state === "locked" && level.number > 1;
    const view = mod && level.state === "active" ? levelPanel(mod, completedItemIds(mod, progress), testResult(mod, progress)) : null;
    const testOpen = view !== null && (view.test.status === "open" || view.test.status === "failed");
    const headingId = mod ? `level-${mod.id}-heading` : `level-${key}-heading`;
    nodes.push({
      key,
      panel: key,
      kind: "level",
      number: level.number,
      name: t.item.levelName(level.name),
      state: level.state,
      hex: LEVEL_HEX[level.state],
      current: view !== null && !testOpen,
      callout: view && !testOpen && view.next ? t.levels.nextIs(t.item.practice(view.next.number)) : undefined,
      headingId,
      detail: level.state === "active" ? t.levels.practicesDone(level.practicesDone.size, PRACTICE_COUNT) : undefined,
      reasonId: locked ? `level-node-${key}-reason` : undefined,
      reason: locked ? t.levels.locked(level.number - 1) : undefined,
    });
    nodes.push(testNode(t, level, key, headingId, view, mod, bestScores));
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
        name={t.item.levelName(level.name)}
        state={level.state === "locked" ? "locked" : "under_construction"}
      />
    );
  }
  const final = finalExamState(progress, finalExamUnderConstruction);
  const standing = final === "active" ? finalExamStanding : null;
  nodes.push({
    key: "final",
    panel: "final",
    kind: "final",
    number: null,
    name: t.finalExam.name,
    state: final,
    hex: LEVEL_HEX[final],
    final: true,
    current: final === "active",
    callout: final === "active" ? (standing?.lulus ? t.levels.lulusAgain : t.start.finalExam) : undefined,
    counter: standing ? finalExamCounterValue(standing.streak) : undefined,
    detail: standing ? finalExamCounterText(t, standing.streak) : undefined,
    stateLabel: standing?.lulus ? t.finalExam.lulusTag : undefined,
    headingId: "level-final-heading",
    reasonId: final === "locked" ? "level-node-final-reason" : undefined,
    reason: final === "locked" ? t.levels.locked(LAST_LEVEL) : undefined,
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
      <ReadOnlyLevelPanel idBase="level-final" number={null} name={t.finalExam.name} state={final} reason={t.levels.locked(LAST_LEVEL)} functions={finalExam.functions} final />
    );
  nodes.push({
    key: "side",
    panel: "side",
    kind: "side",
    number: null,
    name: SIDE_TRACK_NAME,
    state: "under_construction",
    hex: "uc",
    headingId: "level-side-heading",
  });
  panels.side = <ReadOnlyLevelPanel idBase="level-side" number={null} name={SIDE_TRACK_NAME} state="under_construction" />;

  // Every level passed and the Ujian Akhir open: its panel is the one to open on arrival.
  const open = defaultOpenLevel(progress);
  const defaultOpen = final === "active" && open?.state !== "active" ? "final" : open ? String(open.number) : null;
  return <LevelMapClient nodes={nodes} panels={panels} defaultOpen={defaultOpen} />;
}
