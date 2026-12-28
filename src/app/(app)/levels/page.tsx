import type { Metadata } from "next";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { shellMessages } from "@/messages/id";
import { loadOpenAttempt } from "../open-attempt";
import { Check } from "lucide-react";
import { HexNode } from "@/components/levels/hex-node";
import { curriculumSummary, finalExamState, type LevelProgress } from "@/core/progress";
import { FINAL_EXAM } from "@/content/levels";
import { loadFinalExamStanding, loadLevelMap } from "../progress";
import { defaultOpenLevel, LevelMapView } from "./level-map";
import { LevelMapIntro } from "./level-map-intro";
import { ScrollScene } from "./scroll-scene";
import { BLOCKED_MESSAGE, type StartLock } from "./start-lock";

export const metadata: Metadata = { title: surfaceTitle("Level Map") };

/** The header's summary chip (9.2 mockup): the level in play and "n of 9 levels passed". */
function MapSummary({ progress, lulus }: { progress: readonly LevelProgress[]; lulus: boolean }) {
  const summary = curriculumSummary(progress);
  const level = progress.find((entry) => entry.number === summary.activeLevel);
  const passed = level?.state === "passed";
  const all = summary.passed === summary.total;
  return (
    <div data-slot="map-summary" className="flex items-center gap-3 rounded-[14px] border border-border bg-card py-2 pr-3.5 pl-2">
      <HexNode state={passed ? "passed" : "active"} size="mini">
        {passed ? <Check className="size-[13px] stroke-3" /> : <span className="hx-num">{summary.activeLevel}</span>}
      </HexNode>
      <div className="min-w-0">
        <b className="block text-[13px]">
          {all && lulus ? (
            <span lang="id">Ujian Akhir · Lulus</span>
          ) : all ? (
            "All levels passed"
          ) : (
            <>
              Level {summary.activeLevel} · <span lang="id">{level?.name}</span>
            </>
          )}
        </b>
        <span className="block text-xs leading-[1.4] font-medium text-muted-foreground">
          {summary.passed} of {summary.total} levels passed
        </span>
        <span aria-hidden="true" className="mt-1.5 block h-1.5 w-[120px] overflow-hidden rounded-full bg-muted">
          <span className="block h-full rounded-full bg-primary" style={{ width: `${(summary.passed / summary.total) * 100}%` }} />
        </span>
      </div>
    </div>
  );
}

/**
 * Level Map: "Skip intro" first, the title with its line and the summary
 * chip, the opener (`LevelMapIntro`: the 3D Scroll Scene, decorative, and
 * "Replay intro"), then the
 * Level Map with the active level's Level Detail Panel open (the last passed
 * level when none is active; with neither, an empty line above the map).
 * Progress, best scores and record times come from `loadLevelMap` (one read
 * of the graded attempts the Dashboard shares, AD-7). A failed read shows the
 * first-load message with Try again and no scene. While an attempt is in
 * progress (`loadOpenAttempt`, read per request) Start is locked with
 * `BLOCKED_MESSAGE` and a link to that attempt. A failed read locks nothing:
 * the database still refuses a second attempt, and Start's `blocked` answer
 * is the backstop. Once the Ujian Akhir is open, its pass counter and Lulus
 * (`loadFinalExamStanding`, 7.5; a failed read hides only them).
 */
export default async function Page() {
  const [loaded, view] = await Promise.all([loadOpenAttempt(), loadLevelMap()]);
  const startLock: StartLock | undefined =
    loaded !== null && loaded !== "failed" ? { reason: BLOCKED_MESSAGE, attemptId: loaded.attempt.id } : undefined;
  if (view === "failed") {
    return (
      <div className="flex flex-col gap-6">
        <PageTitle>Level Map</PageTitle>
        <div className="flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-4 lg:max-w-[400px]">
          <p role="alert" lang="id">
            {shellMessages.firstLoadFailed}
          </p>
          <a href="/levels" className="font-bold text-primary underline-offset-4 hover:underline">
            Try again
          </a>
        </div>
      </div>
    );
  }
  const { progress } = view;
  const finalExamStanding = finalExamState(progress, FINAL_EXAM.underConstruction) === "active" ? await loadFinalExamStanding() : null;
  return (
    <div className="flex flex-col gap-6">
      <a
        href="#level-path"
        data-slot="skip-intro"
        className="self-start rounded-md text-sm font-bold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Skip intro
      </a>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <PageTitle>Level Map</PageTitle>
          <p lang="id" className="text-muted-foreground">
            Naik dari Level 1 sampai Ujian Akhir. Klik level untuk lihat latihannya.
          </p>
        </div>
        <MapSummary progress={progress} lulus={finalExamStanding?.lulus === true} />
      </div>
      <LevelMapIntro scene={<ScrollScene progress={progress} />}>
        {/* Only when no level is open (active or passed) to explain the state. */}
        {!defaultOpenLevel(progress) && (
          <p className="rounded-lg border border-border bg-card p-4 text-muted-foreground">No level is open yet.</p>
        )}
        <LevelMapView
          progress={progress}
          records={view.records}
          bestScores={view.bestScores}
          startLock={startLock}
          finalExamStanding={finalExamStanding}
        />
      </LevelMapIntro>
    </div>
  );
}
