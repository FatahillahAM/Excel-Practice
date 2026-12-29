import { Check, Clock, Snowflake } from "lucide-react";
import { useMessages } from "#messages";
import { FREEZES_PER_WEEK, nextMilestone, streakState, type DayState, type StreakOverview } from "@/core/progress/streak";
import { RiskCountdown } from "./risk-countdown";

/**
 * The parts the Dashboard's streak card and the header's Streak Chip popover
 * share (DESIGN.md › Penyegaran UI › Streak card, Streak popover). Styles:
 * `globals.css` › Streak.
 */

/** Today's state: done, frozen, not yet with the time left, or without a streak just not yet. */
export function StreakStatusPill({ view }: { view: StreakOverview }) {
  const t = useMessages();
  const state = streakState(view);
  if (state === "safe") {
    return (
      <span data-slot="safe-pill" className="st-pill" data-tone="ok">
        <Check aria-hidden="true" />
        {t.streak.today.safe}
      </span>
    );
  }
  if (state === "frozen") {
    return (
      <span data-slot="frozen-pill" className="st-pill" data-tone="freeze">
        <Snowflake aria-hidden="true" />
        {t.streak.today.frozen}
      </span>
    );
  }
  if (state === "zero") {
    return (
      <span data-slot="zero-pill" className="st-pill" data-tone="mute">
        {t.streak.today.zero}
      </span>
    );
  }
  return (
    <span data-slot="risk-pill" className="st-pill" data-tone="risk">
      <Clock aria-hidden="true" />
      <span>
        {t.streak.today.at_risk} · <RiskCountdown msLeft={view.msLeft} />
      </span>
    </span>
  );
}

export function FreezePill({ left }: { left: number }) {
  const t = useMessages();
  return (
    <span data-slot="freeze-pill" className="st-pill" data-tone="freeze">
      <Snowflake aria-hidden="true" />
      {t.streak.freezesLeft(left, FREEZES_PER_WEEK)}
    </span>
  );
}

/** This ISO week, Monday → Sunday: the day's letter over its state (never by colour alone). */
export function WeekRow({ week, today }: { week: readonly DayState[]; today: string }) {
  const t = useMessages();
  return (
    <ol aria-label={t.streak.thisWeek} className="st-week">
      {week.map((day, index) => {
        const isToday = day.date === today;
        return (
          <li key={day.date} data-status={day.status} data-today={isToday ? "" : undefined}>
            <span aria-hidden="true" className="st-dn">
              {t.streak.weekdays[index].slice(0, 1)}
            </span>
            <span aria-hidden="true" className="st-dd">
              {day.status === "done" && <Check />}
              {day.status === "frozen" && <Snowflake />}
              {day.status === "pending" && "?"}
            </span>
            <span className="sr-only">
              {isToday ? t.common.today : t.streak.weekdays[index]}: {t.streak.dayStatus[day.status]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Longest streak, and the days practised this week (a freeze is not practice). */
export function StreakFacts({ view }: { view: StreakOverview }) {
  const t = useMessages();
  return (
    <dl className="st-kv">
      <div>
        <dt>{t.streak.longest}</dt>
        <dd data-slot="longest-streak">{t.streak.days(view.longest)}</dd>
      </div>
      <div>
        <dt>{t.streak.daysThisWeek}</dt>
        <dd data-slot="days-this-week">{view.week.filter((day) => day.status === "done").length}/7</dd>
      </div>
    </dl>
  );
}

/** The next milestone (`nextMilestone`) with a bar from the one before it. */
export function MilestoneBar({ count }: { count: number }) {
  const t = useMessages();
  const next = nextMilestone(count);
  return (
    <div data-slot="milestone">
      <p className="flex justify-between gap-2 text-xs font-bold">
        <span>{t.streak.next(next.target)}</span>
        <span className="font-mono tabular-nums">{t.streak.toGo(next.toGo)}</span>
      </p>
      <div aria-hidden="true" className="st-bar">
        <span style={{ width: `${Math.round(next.progress * 100)}%` }} />
      </div>
    </div>
  );
}

/** The last 4 weeks, one row per week (Monday → Sunday); the last row is this week. */
export function HeatGrid({ weeks, today }: { weeks: readonly DayState[]; today: string }) {
  const t = useMessages();
  const past = weeks.filter((day) => day.date <= today);
  const practised = past.filter((day) => day.status === "done").length;
  const frozen = past.filter((day) => day.status === "frozen").length;
  return (
    <div
      role="img"
      aria-label={t.streak.heat(practised, past.length, frozen)}
      className="st-heat"
    >
      {weeks.map((day) => (
        <i key={day.date} data-status={day.status} />
      ))}
    </div>
  );
}
