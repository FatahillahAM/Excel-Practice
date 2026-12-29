import { Flame } from "lucide-react";
import { useMessages } from "#messages";
import { FreezePill, HeatGrid, MilestoneBar, StreakFacts, StreakStatusPill, WeekRow } from "@/components/streak/streak-parts";
import { streakState } from "@/core/progress";
import { cn } from "@/lib/utils";
import { loadStreak, type StreakView } from "../progress";
import { UseFreezeButton } from "./freeze-controls";
import { SectionFailed } from "./section-failed";

/**
 * Streak card (DESIGN.md › Penyegaran UI › Streak card): the numeral on the
 * `warning → streak` gradient, today's state with the time left until 00:00
 * local, this week, longest streak, the next milestone, the last 4 weeks,
 * and the freezes. Safe / at risk (numeral desaturated, the reason and Use
 * freeze) / frozen today / zero (Use freeze stays, de-emphasised; the days
 * after a reset also the one-line "Streak restarted" message, derived from
 * history). The final numeral is in the server HTML; no count-up.
 */
export function StreakCardView({ view }: { view: StreakView }) {
  const t = useMessages();
  const state = streakState(view);
  const zero = state === "zero";
  return (
    <section aria-labelledby="streak-title" data-state={state} className="db-card st-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="streak-title" className="st-label">
          {t.streak.title}
        </h2>
        <StreakStatusPill view={view} />
      </div>
      <p className="mt-1.5 mb-3 flex items-end gap-2.5">
        <span data-slot="streak-numeral" data-long={view.count > 99 ? "" : undefined} className={cn("st-num", zero && "st-num-zero")}>
          {view.count}
        </span>
        <span className="pb-1.5 font-extrabold">{t.streak.unit}</span>
        <Flame aria-hidden="true" className={cn("st-flame ml-auto size-10 shrink-0", zero && "text-muted-foreground")} />
      </p>
      <WeekRow week={view.week} today={view.today} />
      <div className="mt-3.5">
        <StreakFacts view={view} />
      </div>
      <div className="mt-3.5">
        <MilestoneBar count={view.count} />
      </div>
      <p className="st-label mt-4 mb-2">{t.streak.last4Weeks}</p>
      <HeatGrid weeks={view.weeks} today={view.today} />
      {(state === "at_risk" || zero) && (
        <div className="st-risk" data-quiet={zero ? "" : undefined}>
          <p data-slot={zero && view.restarted ? "restarted" : undefined} className="min-w-40 flex-1">
            {!zero ? t.streak.atRisk : view.restarted ? t.streak.restarted : t.streak.noStreak}
          </p>
          <UseFreezeButton left={view.freezesLeft} today={view.today} quiet={zero} />
        </div>
      )}
      <div className="mt-3">
        <FreezePill left={view.freezesLeft} />
      </div>
    </section>
  );
}

/** Server part: the streak per request; a failed read (or no time zone) replaces the card with the first-load message. */
export async function StreakCard() {
  const view = await loadStreak();
  if (view === null) return null;
  return view === "failed" ? <SectionFailed /> : <StreakCardView view={view} />;
}

/** Shaped like the card: label and pill, numeral, week, facts, grid. */
export function StreakCardSkeleton() {
  return (
    <div aria-hidden="true" data-slot="streak-card-skeleton" className="db-card st-card flex flex-col gap-3.5">
      <div className="h-6 w-40 rounded-full bg-muted" />
      <div className="h-20 w-28 rounded-md bg-muted" />
      <div className="h-[54px] rounded-md bg-muted" />
      <div className="h-[62px] rounded-md bg-muted" />
      <div className="h-[76px] rounded-md bg-muted" />
    </div>
  );
}
