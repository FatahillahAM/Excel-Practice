import type { Metadata } from "next";
import { Suspense } from "react";
import { getMessages } from "@/messages/server";
import { surfaceTitle } from "@/components/shell/nav-items";
import { ContinueSection, ContinueSkeleton } from "./continue-card";
import { FinalExamCard, FinalExamSkeleton } from "./final-exam-card";
import { GreetingSection } from "./greeting-section";
import { LevelProgressCard, LevelProgressSkeleton } from "./level-progress-card";
import { StatsSkeleton, StatsTiles } from "./stats-tiles";
import { StreakCard, StreakCardSkeleton } from "./streak-card";
import { TipSection, TipSkeleton } from "./tip-section";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.dashboard) };
}

/**
 * Dashboard (9.4; DESIGN.md › Penyegaran UI › Dashboard): greeting and clock,
 * Continue (or the attempt in progress), streak, statistics, progress per
 * level, Ujian Akhir and the Tip of the day. Every section reads on the
 * server in its own Suspense boundary and fails on its own; reads they share
 * (progress, streak, the open attempt, the time zone) run once per request
 * (`cache()` in `../progress`), no polling (AD-11). Two columns from 1024 px;
 * below, one column where `db-o-*` sets the order (DESIGN.md › <1024 px).
 */
export default function DashboardPage() {
  return (
    <div className="db-page">
      <GreetingSection />
      <div className="db-grid">
        <div className="db-main">
          <div className="db-o-1">
            <Suspense fallback={<ContinueSkeleton />}>
              <ContinueSection />
            </Suspense>
          </div>
          <div className="db-o-3">
            <Suspense fallback={<StatsSkeleton />}>
              <StatsTiles />
            </Suspense>
          </div>
          <div className="db-o-5">
            <Suspense fallback={<LevelProgressSkeleton />}>
              <LevelProgressCard />
            </Suspense>
          </div>
        </div>
        <div className="db-rail">
          <div className="db-o-2">
            <Suspense fallback={<StreakCardSkeleton />}>
              <StreakCard />
            </Suspense>
          </div>
          <div className="db-o-4">
            <Suspense fallback={<FinalExamSkeleton />}>
              <FinalExamCard />
            </Suspense>
          </div>
        </div>
        <div className="db-o-6">
          <Suspense fallback={<TipSkeleton />}>
            <TipSection />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
