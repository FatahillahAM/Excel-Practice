import { Check, Clock, Snowflake } from "lucide-react";
import { FREEZES_PER_WEEK, nextMilestone, streakState, type DayState, type DayStatus, type StreakOverview } from "@/core/progress/streak";
import { RiskCountdown } from "./risk-countdown";

/**
 * The parts the Dashboard's streak card and the header's Streak Chip popover
 * share (DESIGN.md › Penyegaran UI › Streak card, Streak popover). Styles:
 * `globals.css` › Streak.
 */

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

const DAY_STATUS: Record<DayStatus, string> = {
  done: "practised",
  frozen: "frozen",
  missed: "missed",
  pending: "not yet",
  future: "upcoming",
};

export const daysLabel = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** Today's state: "Done today", "Frozen today", "Not yet today · Xh Ym left", or without a streak just "Not yet today". */
export function StreakStatusPill({ view }: { view: StreakOverview }) {
  const state = streakState(view);
  if (state === "safe") {
    return (
      <span data-slot="safe-pill" className="st-pill" data-tone="ok">
        <Check aria-hidden="true" />
        Done today
      </span>
    );
  }
  if (state === "frozen") {
    return (
      <span data-slot="frozen-pill" className="st-pill" data-tone="freeze">
        <Snowflake aria-hidden="true" />
        Frozen today
      </span>
    );
  }
  if (state === "zero") {
    return (
      <span data-slot="zero-pill" className="st-pill" data-tone="mute">
        Not yet today
      </span>
    );
  }
  return (
    <span data-slot="risk-pill" className="st-pill" data-tone="risk">
      <Clock aria-hidden="true" />
      <span>
        Not yet today · <RiskCountdown msLeft={view.msLeft} />
      </span>
    </span>
  );
}

export function FreezePill({ left }: { left: number }) {
  return (
    <span data-slot="freeze-pill" className="st-pill" data-tone="freeze">
      <Snowflake aria-hidden="true" />
      {left} of {FREEZES_PER_WEEK} freezes left
    </span>
  );
}

/** This ISO week, Monday → Sunday: the day's letter over its state (never by colour alone). */
export function WeekRow({ week, today }: { week: readonly DayState[]; today: string }) {
  return (
    <ol aria-label="This week" className="st-week">
      {week.map((day, index) => {
        const isToday = day.date === today;
        return (
          <li key={day.date} data-status={day.status} data-today={isToday ? "" : undefined}>
            <span aria-hidden="true" className="st-dn">
              {DAY_NAMES[index].slice(0, 1)}
            </span>
            <span aria-hidden="true" className="st-dd">
              {day.status === "done" && <Check />}
              {day.status === "frozen" && <Snowflake />}
              {day.status === "pending" && "?"}
            </span>
            <span className="sr-only">
              {isToday ? "Today" : DAY_NAMES[index]}: {DAY_STATUS[day.status]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Longest streak, and the days practised this week (a freeze is not practice). */
export function StreakFacts({ view }: { view: StreakOverview }) {
  return (
    <dl className="st-kv">
      <div>
        <dt>Longest streak</dt>
        <dd data-slot="longest-streak">{daysLabel(view.longest)}</dd>
      </div>
      <div>
        <dt>Days this week</dt>
        <dd data-slot="days-this-week">{view.week.filter((day) => day.status === "done").length}/7</dd>
      </div>
    </dl>
  );
}

/** The next milestone (`nextMilestone`) with a bar from the one before it. */
export function MilestoneBar({ count }: { count: number }) {
  const next = nextMilestone(count);
  return (
    <div data-slot="milestone">
      <p className="flex justify-between gap-2 text-xs font-bold">
        <span>Next milestone · {daysLabel(next.target)}</span>
        <span className="font-mono tabular-nums">{next.toGo} to go</span>
      </p>
      <div aria-hidden="true" className="st-bar">
        <span style={{ width: `${Math.round(next.progress * 100)}%` }} />
      </div>
    </div>
  );
}

/** The last 4 weeks, one row per week (Monday → Sunday); the last row is this week. */
export function HeatGrid({ weeks, today }: { weeks: readonly DayState[]; today: string }) {
  const past = weeks.filter((day) => day.date <= today);
  const practised = past.filter((day) => day.status === "done").length;
  const frozen = past.filter((day) => day.status === "frozen").length;
  return (
    <div
      role="img"
      aria-label={`Last 4 weeks: practised on ${practised} of ${past.length} days${frozen > 0 ? `, ${frozen} frozen` : ""}`}
      className="st-heat"
    >
      {weeks.map((day) => (
        <i key={day.date} data-status={day.status} />
      ))}
    </div>
  );
}
