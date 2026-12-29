import { Suspense } from "react";
import { useMessages } from "#messages";
import { PageTitle } from "@/components/shell/page-title";
import { finalExamState } from "@/core/progress";
import { FINAL_EXAM } from "@/content/levels";
import { requestNow } from "@/lib/request-now";
import { timeZoneLabel } from "@/lib/time-zone";
import { loadOpenAttempt } from "../open-attempt";
import { loadFinalExamStanding, loadProgress, loadStreak, loadTimeZone } from "../progress";
import { DASHBOARD_TITLE_ID } from "./attempt-card";
import { continueView, dashboardLine } from "./dashboard-view";
import { ClockCard, Greeting, StatusLine } from "./greeting";

async function clock() {
  const zone = await loadTimeZone();
  // After the read: request time. Without a zone the device's clock is shown once hydrated.
  const now = zone === null ? null : requestNow();
  return { zone, serverNow: now?.getTime() ?? null, zoneLabel: zone !== null && now !== null ? timeZoneLabel(zone, now) : null };
}

async function GreetingPart() {
  const { zone, serverNow } = await clock();
  return <Greeting zone={zone} serverNow={serverNow} />;
}

async function ClockPart() {
  return <ClockCard {...await clock()} />;
}

/** The line under the title; a failed streak read leaves it out (`dashboardLine`). */
async function LinePart() {
  const [{ zone, serverNow }, streak, progress, open] = await Promise.all([clock(), loadStreak(), loadProgress(), loadOpenAttempt()]);
  const examOpen = progress !== "failed" && finalExamState(progress, FINAL_EXAM.underConstruction) === "active";
  const standing = examOpen ? await loadFinalExamStanding() : null;
  const line = dashboardLine({
    streak,
    progress,
    next: progress === "failed" || open !== null ? null : continueView({ progress, standing }),
    // An unread counter says nothing about Lulus: the line then leaves the Ujian Akhir out.
    lulus: examOpen && standing?.lulus !== false,
  });
  return line === null ? null : <StatusLine line={line} zone={zone} serverNow={serverNow} />;
}

/**
 * Greeting row (DESIGN.md › Dashboard): the greeting by the local hour, the
 * title (always there at once: Abandon moves focus to it), one
 * line, and the clock with the streak's time zone. No location is asked for.
 */
export function GreetingSection() {
  const t = useMessages();
  return (
    <section aria-labelledby={DASHBOARD_TITLE_ID} className="db-hello">
      <div className="min-w-0">
        <Suspense fallback={<p className="db-greet" />}>
          <GreetingPart />
        </Suspense>
        <PageTitle id={DASHBOARD_TITLE_ID} tabIndex={-1} className="max-lg:text-[26px]">
          {t.nav.dashboard}
        </PageTitle>
        <p className="mt-1.5 min-h-5 max-w-[560px] text-muted-foreground">
          <Suspense fallback={null}>
            <LinePart />
          </Suspense>
        </p>
      </div>
      <Suspense fallback={<div aria-hidden="true" className="db-clock h-[66px] w-[280px] max-sm:w-full" />}>
        <ClockPart />
      </Suspense>
    </section>
  );
}
