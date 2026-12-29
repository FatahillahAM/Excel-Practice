import type { ReactNode } from "react";
import { PageHeader } from "@/components/pages/page-header";
import { practiceTimeLabel, type HistoryStats } from "@/core/progress";
import { PASS_SCORE } from "@/core/grading/result";
import { historyMessages } from "@/messages/id";
import type { HistoryRow } from "./history-rows";

/** The header card of /history, in every state of the page. */
export function HistoryHeader({ children }: { children?: ReactNode }) {
  return (
    <PageHeader title="History" intro={historyMessages.intro}>
      {children}
    </PageHeader>
  );
}

/** The header's four numbers, over every attempt listed. */
export function HistoryNumbers({ stats }: { stats: HistoryStats }) {
  const cells = [
    { value: stats.count, label: stats.count === 1 ? "Graded attempt" : "Graded attempts" },
    { value: stats.average, label: "Average score" },
    { value: stats.perfect, label: stats.perfect === 1 ? "Score of 100" : "Scores of 100" },
    { value: practiceTimeLabel(stats.seconds), label: "Time practised" },
  ];
  return (
    <div data-slot="history-stats" className="hy-stats">
      {cells.map(({ value, label }) => (
        <div key={label} className="hy-stat">
          <b>{value}</b> <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/** Attempts in the chart. */
export const TREND_COUNT = 14;

/**
 * The scores of the newest attempts, oldest on the left, with the passing
 * score as a dashed line. `rows` is newest first.
 */
export function HistoryTrend({ rows }: { rows: readonly HistoryRow[] }) {
  const shown = rows.slice(0, TREND_COUNT).reverse();
  const scores = shown.map((row) => row.score);
  const [low, high] = [Math.min(...scores), Math.max(...scores)];
  const title = shown.length === 1 ? "Last attempt" : `Last ${shown.length} attempts`;
  const range = low === high ? `${shown.length === 1 ? "" : "all "}${low}` : `between ${low} and ${high}`;
  return (
    <section aria-labelledby="history-trend" className="db-card hy-trend">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="history-trend" className="st-label">
          {title}
        </h2>
        {shown.some((row) => row.kind !== "practice") && (
          <span className="flex items-center gap-1.5 text-xs leading-[1.4] font-medium text-muted-foreground">
            <span aria-hidden="true" className="hy-key" />
            {shown.some((row) => row.kind === "final") ? "Test and Ujian Akhir" : "Test"}
          </span>
        )}
      </div>
      <div role="img" aria-label={`Scores of the ${title.toLowerCase()}, ${range}`} className="hy-bars">
        <span className="hy-line" style={{ bottom: `${PASS_SCORE}%` }}>
          {PASS_SCORE}
        </span>
        {shown.map((row) => (
          <i
            key={row.id}
            title={`${row.label}: ${row.score}/100`}
            data-kind={row.kind === "practice" ? undefined : "test"}
            data-pass={row.score >= PASS_SCORE ? "" : undefined}
            style={{ height: `${row.score}%` }}
          />
        ))}
      </div>
    </section>
  );
}
