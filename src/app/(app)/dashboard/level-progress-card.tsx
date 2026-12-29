import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useMessages } from "#messages";
import type { Messages } from "@/messages";
import { LevelMiniHex } from "@/components/levels/mini-hex";
import { FINAL_EXAM } from "@/content/levels";
import { curriculumSummary, finalExamState, type LevelProgress } from "@/core/progress";
import { PRACTICE_COUNT } from "../levels/level-panel";
import { loadProgress } from "../progress";
import { SectionFailed } from "./section-failed";

function rowState(t: Messages, level: LevelProgress): { caption: string; name: string } {
  if (level.state === "passed") return { caption: t.dashboard.testDone, name: t.levels.state.passed.toLowerCase() };
  if (level.state === "active") {
    const done = level.practicesDone.size;
    return { caption: `${done}/${PRACTICE_COUNT}`, name: t.levels.practicesDoneOf(done, PRACTICE_COUNT) };
  }
  return { caption: t.levels.state[level.state], name: t.levels.state[level.state].toLowerCase() };
}

function LevelRow({ level }: { level: LevelProgress }) {
  const t = useMessages();
  const { caption, name } = rowState(t, level);
  const title = t.item.levelName(level.name);
  const passed = level.state === "passed";
  return (
    <li>
      <Link href="/levels" data-state={level.state} aria-current={level.state === "active" ? "step" : undefined} aria-label={`Level ${level.number} ${title}: ${name}`} className="db-lvl">
        <LevelMiniHex level={level} />
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="db-lvl-name">
            <span>
              {level.number} · {title}
            </span>
            <small>{caption}</small>
          </span>
          <span aria-hidden="true" className="db-segs">
            {Array.from({ length: PRACTICE_COUNT }, (_, i) => (
              <i key={i} data-on={passed || i < level.practicesDone.size ? "" : undefined} />
            ))}
            <i data-test="" data-on={passed ? "" : undefined} />
          </span>
        </span>
      </Link>
    </li>
  );
}

/**
 * Progress per level (DESIGN.md › Dashboard; it took the Level Path's place
 * in 9.4): passed levels of the 9 as a ring, then one row per level with its
 * five practices and its Test, each a link to the Level Map. States from
 * `levelProgress` only (AD-7), as on /levels.
 */
export function LevelProgressView({
  progress,
  finalExamUnderConstruction = FINAL_EXAM.underConstruction,
}: {
  progress: readonly LevelProgress[];
  finalExamUnderConstruction?: boolean;
}) {
  const t = useMessages();
  const { passed, total } = curriculumSummary(progress);
  const active = progress.find((level) => level.state === "active");
  const note = active
    ? ` · ${t.dashboard.inProgress(active.number)}`
    : finalExamState(progress, finalExamUnderConstruction) === "active"
      ? ` · ${t.dashboard.finalExamOpen}`
      : "";
  return (
    <section aria-labelledby="levels-title" className="db-card p-[18px]">
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div aria-hidden="true" className="db-ring" style={passed === total ? { background: "var(--primary)" } : ({ "--p": (passed / total) * 100 } as CSSProperties)}>
            <b>
              {passed}/{total}
            </b>
          </div>
          <div className="min-w-0">
            <h2 id="levels-title" className="text-base leading-[1.3] font-extrabold">
              {t.dashboard.progress}
            </h2>
            <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
              {t.nav.levelsPassedOf(passed, total)}
              {note}
            </p>
          </div>
        </div>
        <Link
          href="/levels"
          className="inline-flex shrink-0 items-center gap-1 font-bold text-primary underline-offset-4 hover:underline max-sm:hidden"
        >
          {t.nav.levels}
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <ol aria-label={t.dashboard.levelsLabel} className="db-lvls">
        {progress.map((level) => (
          <LevelRow key={level.number} level={level} />
        ))}
      </ol>
    </section>
  );
}

export async function LevelProgressCard() {
  const progress = await loadProgress();
  return progress === "failed" ? <SectionFailed /> : <LevelProgressView progress={progress} />;
}

export function LevelProgressSkeleton() {
  return (
    <div aria-hidden="true" data-slot="levels-skeleton" className="db-card p-[18px]">
      <div className="mb-3 h-14 w-56 max-w-full rounded-md bg-muted" />
      <div className="db-lvls">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="h-[52px] rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}
