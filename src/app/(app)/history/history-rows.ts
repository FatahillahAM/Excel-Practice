import { itemLabel } from "@/core/content/level-module";
import { addDays, hintLabel, historyKind, isPassedAttempt, localDate, newRecordIds, type HistoryAttempt, type HistoryKind } from "@/core/progress";
import { attemptDurationSeconds, type AttemptStatus } from "@/core/services/attempts";
import { formatElapsed } from "@/core/services/attempts/elapsed";
import { finalExamLabel, itemView } from "@/content/levels";
import { knownZone } from "@/lib/known-zone";

/** One History row as shown: every field already formatted, so the client part only filters. */
export interface HistoryRow {
  id: string;
  href: string;
  kind: HistoryKind;
  /** The local date (`YYYY-MM-DD`) it is grouped under, and that group's heading. */
  day: string;
  dayLabel: string;
  /** "Level 1 · Practice 1"; the item id when the item is no longer in the registry. */
  label: string;
  /** The level's name; `null` without a level (the Ujian Akhir, an unknown item). */
  levelName: string | null;
  /** The time of day it was received: "20:14". */
  clock: string;
  score: number;
  /** `formatElapsed(received_at − started_at)`; "—" without a duration. */
  time: string;
  newRecord: boolean;
  passed: boolean;
  hints: number;
  /** The row link's accessible name: everything the row shows. */
  accessibleName: string;
}

/** The statuses whose Result History lists and opens (U6: `graded` or `closed`). */
export const LISTABLE_STATUSES: readonly AttemptStatus[] = ["graded", "closed"];
export function isListable(status: AttemptStatus | undefined): boolean {
  return status !== undefined && LISTABLE_STATUSES.includes(status);
}

/**
 * Attempts → History rows, newest first by `received_at` (the day Streak and
 * Records use too; `started_at` without one), then `id`. Days and times are
 * local to `timeZone`; "Today" and "Yesterday" are read from `now`.
 */
export function toHistoryRows(attempts: readonly HistoryAttempt[], { now, timeZone }: { now: Date; timeZone: string }): HistoryRow[] {
  const zone = knownZone(timeZone);
  const today = localDate(now, zone);
  const yesterday = addDays(today, -1);
  const dayFormat = new Intl.DateTimeFormat("id-ID", { timeZone: zone, weekday: "long", day: "numeric", month: "short", year: "numeric" });
  const clockFormat = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const recordIds = newRecordIds(attempts.filter((attempt) => attempt.status === "graded"));
  const at = (attempt: HistoryAttempt) => new Date(attempt.receivedAt ?? attempt.startedAt);

  return attempts
    .filter((attempt) => isListable(attempt.status))
    .toSorted((a, b) => at(b).getTime() - at(a).getTime() || (a.id < b.id ? 1 : -1))
    .map((attempt) => {
      const { item, level } = itemView(attempt.itemId);
      const when = at(attempt);
      const day = localDate(when, zone);
      const dayLabel = day === today ? "Today" : day === yesterday ? "Yesterday" : dayFormat.format(when);
      const label = item && level ? `Level ${level.number} · ${itemLabel(item)}` : (finalExamLabel(attempt.itemId) ?? attempt.itemId);
      const levelName = item && level ? level.name : null;
      const clock = clockFormat.format(when);
      const seconds = attemptDurationSeconds(attempt.startedAt, attempt.receivedAt);
      const time = seconds === null ? "—" : formatElapsed(seconds);
      const newRecord = recordIds.has(attempt.id);
      const passed = isPassedAttempt(attempt, now.getTime());
      return {
        id: attempt.id,
        href: `/history/${encodeURIComponent(attempt.id)}`,
        kind: historyKind(attempt.itemId),
        day,
        dayLabel,
        label,
        levelName,
        clock,
        score: attempt.score,
        time,
        newRecord,
        passed,
        hints: attempt.hintsUsed,
        accessibleName: [
          label,
          levelName,
          `${dayLabel} ${clock}`,
          `score ${attempt.score}/100`,
          `time ${time}`,
          passed && "passed",
          newRecord && "new record",
          attempt.hintsUsed > 0 && hintLabel(attempt.hintsUsed),
        ]
          .filter(Boolean)
          .join(", "),
      };
    });
}
