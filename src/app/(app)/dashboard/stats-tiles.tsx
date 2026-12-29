import { Check, Minus, Target, Timer, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { AverageScore, PracticesDone, PracticeTime } from "@/core/progress";
import { loadStats, type StatsView } from "../progress";
import { SectionFailed } from "./section-failed";

const CAPTION = "text-xs leading-[1.4] font-medium text-muted-foreground";

/** "1h 12m", "40m", "0m": whole minutes, and at least 1 once anything was practised. */
export function practiceTimeLabel(seconds: number): string {
  const minutes = seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0;
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}

function Tile({ id, Icon, label, children }: { id: string; Icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} data-slot={id} className="db-card db-stat">
      <h2 id={id} className="st-label flex items-center gap-1.5">
        <Icon aria-hidden="true" className="size-3.5" />
        {label}
      </h2>
      {children}
    </section>
  );
}

/** The change against the 10 attempts before: an arrow and a sign, never colour alone; a drop stays calm (no red). */
function Delta({ delta }: { delta: number }) {
  const Icon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  return (
    <span data-slot="score-delta" className={`db-delta ${delta > 0 ? "text-success" : "text-muted-foreground"}`}>
      <Icon aria-hidden="true" className="size-[13px]" />
      {delta > 0 ? `+${delta}` : delta < 0 ? `−${-delta}` : "0"}
      <span className="sr-only"> compared with the 10 attempts before</span>
    </span>
  );
}

/** The last scores as a line, scaled from the lower of 50 and the lowest score up to 100. */
function Sparkline({ scores }: { scores: readonly number[] }) {
  const low = Math.min(50, ...scores);
  const points = scores.map((score, i) => {
    const x = (i / (scores.length - 1)) * 100;
    const y = 3 + (1 - (score - low) / (100 - low)) * 28;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const line = `M${points.join(" L")}`;
  return (
    <svg data-slot="sparkline" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true" className="db-spark">
      <path className="fill-glow-soft" d={`${line} L100 34 L0 34Z`} />
      <path className="db-spark-line" d={line} />
    </svg>
  );
}

function AverageTile({ average }: { average: AverageScore }) {
  const count = average.scores.length;
  return (
    <Tile id="stat-average" Icon={Target} label="Average score">
      <p className="db-stat-row">
        {average.average === null ? (
          <span className="db-stat-value">—</span>
        ) : (
          <span className="db-stat-value">
            {average.average}
            <small>/100</small>
          </span>
        )}
        {average.delta !== null && <Delta delta={average.delta} />}
      </p>
      {count >= 2 ? <Sparkline scores={average.scores} /> : <div aria-hidden="true" className="h-[34px]" />}
      <p className={CAPTION}>
        {count === 0 ? "No graded attempts yet" : count === 1 ? "Last graded attempt" : `Last ${count} graded attempts`}
      </p>
    </Tile>
  );
}

function DoneTile({ done }: { done: PracticesDone }) {
  const parts = [
    `${done.practices} ${done.practices === 1 ? "practice" : "practices"}`,
    `${done.tests} ${done.tests === 1 ? "Test" : "Tests"}`,
    ...(done.finalExams > 0 ? [`${done.finalExams} Ujian Akhir`] : []),
  ];
  return (
    <Tile id="stat-done" Icon={Check} label="Practices done">
      <p className="db-stat-row">
        <span className="db-stat-value">{done.total}</span>
        {done.last7Days > 0 && (
          <span data-slot="done-last-7" className="db-tag db-tag-primary">
            +{done.last7Days}
            <span className="max-sm:sr-only"> last 7 days</span>
          </span>
        )}
      </p>
      <div aria-hidden="true" data-slot="done-mix" className="db-mix">
        {done.practices > 0 && <i style={{ flex: done.practices }} />}
        {done.tests > 0 && <i data-kind="test" style={{ flex: done.tests }} />}
        {done.finalExams > 0 && <i data-kind="final" style={{ flex: done.finalExams }} />}
      </div>
      <p className={CAPTION}>All time · {parts.join(" · ")}</p>
    </Tile>
  );
}

const weekday = (date: string, style: "narrow" | "long") =>
  new Intl.DateTimeFormat("en-US", { weekday: style, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function TimeTile({ time, frozenDays }: { time: PracticeTime; frozenDays: readonly string[] }) {
  const peak = Math.max(...time.days.map((day) => day.seconds));
  const last = time.days.length - 1;
  return (
    <Tile id="stat-time" Icon={Timer} label="Practice time">
      <p className="db-stat-row">
        <span className="db-stat-value">{practiceTimeLabel(time.seconds)}</span>
      </p>
      <ol aria-label="Practice time per day" className="db-bars">
        {time.days.map((day, index) => {
          const state = day.seconds > 0 ? (day.seconds === peak ? "peak" : "some") : frozenDays.includes(day.date) ? "frozen" : "none";
          return (
            <li key={day.date} data-state={state}>
              <span aria-hidden="true" className="db-bar-slot">
                <i style={day.seconds > 0 ? { height: `${Math.max(12, Math.round((day.seconds / peak) * 100))}%` } : undefined} />
              </span>
              <span aria-hidden="true">{weekday(day.date, "narrow")}</span>
              <span className="sr-only">
                {index === last ? "Today" : weekday(day.date, "long")}: {state === "frozen" ? "frozen" : practiceTimeLabel(day.seconds)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className={CAPTION}>Last 7 days</p>
    </Tile>
  );
}

/**
 * The three stat tiles (DESIGN.md › Stat tiles; `practiceStats`): average of
 * the last 10 scores with the change against the 10 before, everything done
 * with its mix, and the practice time of the last 7 days (each attempt at
 * most 60 minutes), today on the right.
 */
export function StatsTilesView({ stats }: { stats: StatsView }) {
  return (
    <div className="db-stats">
      <AverageTile average={stats.average} />
      <DoneTile done={stats.done} />
      <TimeTile time={stats.time} frozenDays={stats.frozenDays} />
    </div>
  );
}

/** Server part; a failed read replaces the tiles with the first-load message (no number is shown). */
export async function StatsTiles() {
  const stats = await loadStats();
  if (stats === null) return null;
  return stats === "failed" ? <SectionFailed /> : <StatsTilesView stats={stats} />;
}

export function StatsSkeleton() {
  return (
    <div aria-hidden="true" data-slot="stats-skeleton" className="db-stats">
      {[0, 1, 2].map((i) => (
        <div key={i} className="db-card db-stat min-h-[148px]">
          <div className="h-3 w-24 rounded bg-muted" />
          <div className="h-8 w-20 rounded-md bg-muted" />
          <div className="h-8 rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}
