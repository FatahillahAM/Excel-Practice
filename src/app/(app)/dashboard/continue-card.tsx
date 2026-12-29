import { Flag, Play } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMessages } from "#messages";
import { getMessages } from "@/messages/server";
import type { Messages } from "@/messages";
import { FinalExamCounter } from "@/components/final-exam/final-exam-counter";
import { HexNode } from "@/components/levels/hex-node";
import { MateriSheet } from "@/components/materi/materi-sheet";
import { FINAL_EXAM } from "@/content/levels";
import { PASS_SCORE } from "@/core/grading/result";
import { finalExamState } from "@/core/progress";
import { finalExamCounterValue, FINAL_EXAM_PASSES_FOR_LULUS } from "@/core/progress/final-exam-standing";
import { comingSoonLine } from "@/components/results/outcome";
import { PRACTICE_COUNT, startText, type LevelPanel, type PipState } from "../levels/level-panel";
import { StartControl } from "../levels/start-control";
import { attemptCardView, loadOpenAttempt } from "../open-attempt";
import { loadFinalExamStanding, loadProgress } from "../progress";
import { AttemptCard } from "./attempt-card";
import { continueView, type ContinueView } from "./dashboard-view";
import { SectionFailed } from "./section-failed";

const PIP: Record<PipState, string> = {
  done: "bg-primary",
  next: "bg-[repeating-linear-gradient(-45deg,var(--glow)_0_3px,transparent_3px_6px)] shadow-[inset_0_0_0_1.5px_var(--primary)]",
  pending: "bg-card shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]",
};

function Pips({ pips, children }: { pips: readonly PipState[]; children: ReactNode }) {
  return (
    <div className="mt-3.5 mb-4 flex max-w-[380px] items-center gap-3">
      <div aria-hidden="true" className="flex flex-1 gap-1">
        {pips.map((pip, index) => (
          <span key={index} data-pip={pip} className={`h-2 flex-1 rounded-[3px] ${PIP[pip]}`} />
        ))}
      </div>
      <div className="text-xs leading-[1.4] font-medium whitespace-nowrap text-muted-foreground">{children}</div>
    </div>
  );
}

/** What is left in the level, in one line; `null` while its Test is not out yet. */
function levelLine(t: Messages, level: number, panel: LevelPanel, opens: number | null): string | null {
  if (panel.test.status === "unavailable") return null;
  if (panel.test.status === "failed") return t.dashboard.testFailed(level, PASS_SCORE);
  if (panel.test.status === "open") return t.dashboard.testReady(level, opens);
  return panel.doneCount === 0
    ? t.dashboard.practicesAhead(PRACTICE_COUNT, level)
    : t.dashboard.practicesToGo(panel.test.toGo, level);
}

function Frame({ title, hex, children }: { title: ReactNode; hex?: ReactNode; children: ReactNode }) {
  const t = useMessages();
  return (
    <section aria-labelledby="continue-title" data-slot="continue-card" className="db-card db-cont">
      <div className="min-w-0">
        <p className="st-label flex items-center gap-1.5 text-primary">
          <Play aria-hidden="true" className="size-3 fill-current" />
          {t.dashboard.continue}
        </p>
        <h2 id="continue-title" className="db-cont-title">
          {title}
        </h2>
        {children}
      </div>
      {hex && (
        <Link href="/levels" aria-label={t.dashboard.openMap} className="db-cont-hex">
          {hex}
        </Link>
      )}
    </section>
  );
}

/**
 * Continue card (DESIGN.md › Dashboard): the next thing to do with its Start
 * — the active level's next practice (and its Materi), its Test once ready or
 * to try again, or the open Ujian Akhir with its passes in a row (it stays
 * startable after Lulus). The big hex links to the Level Map. Start is the
 * same control as on /levels, the phone gate included.
 */
export function ContinueCardView({ view }: { view: ContinueView }) {
  const t = useMessages();
  if (view.kind === "none") {
    return (
      <p data-slot="continue-none" className="db-card p-4 text-muted-foreground">
        {t.levels.noneOpen}
      </p>
    );
  }
  if (view.kind === "end") {
    return (
      <Frame title={comingSoonLine(t, view.lastLevel, !FINAL_EXAM.underConstruction)}>
        <Link
          href="/levels"
          className="mt-3 inline-flex h-11 items-center justify-center rounded-md bg-primary px-[18px] font-bold text-primary-foreground shadow-[0_4px_0_0_var(--primary-edge)]"
        >
          {t.start.practiceAgain}
        </Link>
      </Frame>
    );
  }
  if (view.kind === "final") {
    const { standing } = view;
    const passes = standing === null ? 0 : finalExamCounterValue(standing.streak);
    return (
      <Frame
        title={t.finalExam.name}
        hex={
          <HexNode state="active" final current className="db-hex-big">
            <Flag className="size-[calc(var(--s)*0.34)] stroke-[2.6]" />
          </HexNode>
        }
      >
        <p className="text-muted-foreground">
          {standing?.lulus ? t.finalExam.lulusPanel : t.dashboard.finalExamRule(Math.round(FINAL_EXAM.timeLimitS / 60), passes)}
        </p>
        {standing === null ? (
          <div className="h-4" />
        ) : (
          <Pips
            pips={Array.from({ length: FINAL_EXAM_PASSES_FOR_LULUS }, (_, i) => (i < passes ? "done" : i === passes ? "next" : "pending"))}
          >
            <FinalExamCounter standing={standing} />
          </Pips>
        )}
        <StartControl itemId={FINAL_EXAM.itemId} text={t.start.finalExam} />
      </Frame>
    );
  }
  const { mod, panel, opens } = view;
  const line = levelLine(t, mod.number, panel, opens);
  const next = panel.next && panel.practices.find((practice) => practice.itemId === panel.next!.itemId);
  return (
    <Frame
      title={`Level ${mod.number} · ${t.item.levelName(mod.name)}`}
      hex={
        <HexNode state="active" current className="db-hex-big">
          <span className="hx-num">{mod.number}</span>
        </HexNode>
      }
    >
      {line !== null && (
        <p className="text-muted-foreground">
          {line}
        </p>
      )}
      <Pips pips={panel.pips}>
        {t.levels.practicesDone(panel.doneCount, PRACTICE_COUNT)}
      </Pips>
      <div className="flex flex-wrap items-start gap-x-3.5 gap-y-1">
        {panel.primary && <StartControl itemId={panel.primary.itemId} text={startText(t, panel.primary)} />}
        {next && <MateriSheet itemLabel={t.item.practice(next.number)} cards={next.materi} levelId={mod.id} className="min-h-11 text-[14px]" />}
      </div>
      {!panel.primary && (
        <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
          {panel.test.status === "unavailable" ? t.levels.testUnavailable : t.levels.testLocked(PRACTICE_COUNT, panel.test.toGo)}
        </p>
      )}
    </Frame>
  );
}

/**
 * Server part. An attempt in progress takes the card's place (the Attempt
 * Card with Resume and Abandon), also when progress could not be read. A
 * failed read of it shows the first-load message there and locks nothing, as
 * on /levels: Continue stays below it and the database still refuses a
 * second attempt.
 */
export async function ContinueSection() {
  const [open, progress, t] = await Promise.all([loadOpenAttempt(), loadProgress(), getMessages()]);
  if (open !== null && open !== "failed") {
    return <AttemptCard attemptId={open.attempt.id} view={attemptCardView(t, open.attempt, open.elapsed)} />;
  }
  if (progress === "failed") return <SectionFailed />;
  const standing = finalExamState(progress, FINAL_EXAM.underConstruction) === "active" ? await loadFinalExamStanding() : null;
  const card = <ContinueCardView view={continueView({ progress, standing })} />;
  if (open === null) return card;
  return (
    <div className="flex flex-col gap-4">
      <SectionFailed />
      {card}
    </div>
  );
}

export function ContinueSkeleton() {
  return (
    <div aria-hidden="true" data-slot="continue-skeleton" className="db-card flex min-h-[216px] flex-col gap-3 p-[22px] max-sm:p-[18px]">
      <div className="h-3 w-20 rounded bg-muted" />
      <div className="h-8 w-56 max-w-full rounded-md bg-muted" />
      <div className="h-4 w-72 max-w-full rounded bg-muted" />
      <div className="h-2 w-full max-w-[380px] rounded bg-muted" />
      <div className="mt-1 h-11 w-44 rounded-md bg-muted" />
    </div>
  );
}
