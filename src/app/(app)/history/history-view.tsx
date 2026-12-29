"use client";

import { Check, ChevronRight, Lightbulb, Trophy } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { EmptyBox } from "@/components/pages/empty-box";
import { ChipRow, FilterChip } from "@/components/pages/filter-chips";
import { isPassingScore } from "@/core/grading/result";
import { FINAL_EXAM_NAME, hintLabel, type HistoryKind } from "@/core/progress";
import { historyMessages } from "@/messages/id";
import type { HistoryRow } from "./history-rows";

/** Rows shown at first, and added by each "Show more". */
export const HISTORY_STEP = 20;

const CHIPS: { kind: HistoryKind; label: string; lang?: string }[] = [
  { kind: "practice", label: "Practice" },
  { kind: "test", label: "Test" },
  { kind: "final", label: FINAL_EXAM_NAME, lang: "id" },
];

/** Consecutive rows of one day (rows come newest first). */
function byDay(rows: readonly HistoryRow[]): HistoryRow[][] {
  const days: HistoryRow[][] = [];
  for (const row of rows) {
    const last = days.at(-1);
    if (last?.[0].day === row.day) last.push(row);
    else days.push([row]);
  }
  return days;
}

/** The ring's colour: a passing score, close to it (70–79), or below. */
function band(score: number): "hi" | "mid" | "lo" {
  if (isPassingScore(score)) return "hi";
  return score >= 70 ? "mid" : "lo";
}

/**
 * Client part of `/history` (9.6; DESIGN.md › Page patterns › History): one
 * filter over all attempts, shown `HISTORY_STEP` at a time and grouped by
 * day; another filter starts from the newest ones again.
 */
export function HistoryView({ rows }: { rows: readonly HistoryRow[] }) {
  const [kind, setKind] = useState<HistoryKind | "all">("all");
  const [limit, setLimit] = useState(HISTORY_STEP);
  const listRef = useRef<HTMLDivElement>(null);
  const found = kind === "all" ? rows : rows.filter((row) => row.kind === kind);
  const shown = found.slice(0, limit);

  const choose = (next: HistoryKind | "all") => {
    setKind(next);
    setLimit(HISTORY_STEP);
  };

  return (
    <>
      <ChipRow label="Filter attempts">
        <FilterChip pressed={kind === "all"} count={rows.length} onClick={() => choose("all")}>
          All
        </FilterChip>
        {CHIPS.map((chip) => (
          <FilterChip key={chip.kind} pressed={kind === chip.kind} count={rows.filter((row) => row.kind === chip.kind).length} onClick={() => choose(chip.kind)}>
            <span lang={chip.lang}>{chip.label}</span>
          </FilterChip>
        ))}
      </ChipRow>
      {found.length === 0 ? (
        <EmptyBox message={historyMessages.noneInFilter} data-slot="history-none">
          <button type="button" onClick={() => choose("all")} className="pg-link pg-tap">
            Show all attempts
          </button>
        </EmptyBox>
      ) : (
        <div ref={listRef} data-slot="history-list" className="flex flex-col gap-5">
          {byDay(shown).map((day) => (
            <section key={day[0].day} aria-labelledby={`history-${day[0].day}`} className="flex flex-col gap-2.5">
              <h2 id={`history-${day[0].day}`} lang={/^(Today|Yesterday)$/.test(day[0].dayLabel) ? undefined : "id"} className="st-label hy-day">
                {day[0].dayLabel}
              </h2>
              <ul className="flex flex-col gap-2">
                {day.map((row) => (
                  <li key={row.id}>
                    <Row row={row} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {found.length > 0 && (
        <p className="text-center text-xs leading-[1.4] font-medium text-muted-foreground">
          <span aria-live="polite" data-slot="history-count">
            Showing {shown.length} of {found.length}
          </span>
          {found.length > limit && (
            <>
              {" · "}
              <button
                type="button"
                onClick={(event) => {
                  // The first new row takes the focus: the button moves down or leaves.
                  flushSync(() => setLimit(limit + HISTORY_STEP));
                  listRef.current?.querySelectorAll("a")[limit]?.focus({ preventScroll: event.detail > 0 });
                }}
                className="pg-link pg-tap"
              >
                Show more
              </button>
            </>
          )}
        </p>
      )}
    </>
  );
}

function Row({ row }: { row: HistoryRow }) {
  return (
    <a href={row.href} aria-label={row.accessibleName} data-slot="history-row" className="hy-row">
      <span data-band={band(row.score)} className="hy-score" style={{ "--p": row.score } as CSSProperties}>
        <b>{row.score}</b>
      </span>
      <span className="min-w-0">
        <b className="block">{row.label}</b>
        <span className="block text-[12.5px] text-muted-foreground">
          {row.levelName && (
            <>
              <span lang="id">{row.levelName}</span> ·{" "}
            </>
          )}
          {row.clock}
        </span>
      </span>
      {(row.passed || row.newRecord || row.hints > 0) && (
        <span className="hy-pills">
          {row.passed && (
            <span className="hy-pill bg-success-soft text-success">
              <Check aria-hidden="true" />
              Passed
            </span>
          )}
          {row.newRecord && (
            <span className="hy-pill bg-streak-soft text-streak">
              <Trophy aria-hidden="true" />
              New record
            </span>
          )}
          {row.hints > 0 && (
            <span className="hy-pill bg-warning-soft text-warning">
              <Lightbulb aria-hidden="true" />
              {hintLabel(row.hints)}
            </span>
          )}
        </span>
      )}
      <span data-slot="history-time" className="hy-time">
        {row.time} <span>time</span>
      </span>
      <ChevronRight aria-hidden="true" className="hy-go" />
    </a>
  );
}
