import { Check, Construction, Flag, Lock } from "lucide-react";
import { useMessages } from "#messages";
import { getMessages } from "@/messages/server";
import type { Messages } from "@/messages";
import { FinalExamCounter } from "@/components/final-exam/final-exam-counter";
import { HexNode } from "@/components/levels/hex-node";
import { FINAL_EXAM } from "@/content/levels";
import { finalExamState, type FinalExamStanding, type FinalExamState } from "@/core/progress";
import { finalExamCounterValue, FINAL_EXAM_PASSES_FOR_LULUS } from "@/core/progress/final-exam-standing";
import { LAST_LEVEL } from "../levels/level-detail-panel";
import { ON_PHONE_HIDDEN } from "../levels/phone-gate";
import { StartControl } from "../levels/start-control";
import { cn } from "@/lib/utils";
import type { StartLock } from "../levels/start-lock";
import { loadOpenAttempt } from "../open-attempt";
import { loadFinalExamStanding, loadProgress } from "../progress";
import { SectionFailed } from "./section-failed";

/** Nobody can have taken it before it opens, so a locked exam counts 0 without a read. */
const NOT_STARTED: FinalExamStanding = { streak: 0, lulus: false, lulusAttemptId: null };

const HEX = { active: "active", locked: "locked", under_construction: "uc" } as const;

function explain(t: Messages, state: FinalExamState, standing: FinalExamStanding | null): string {
  if (standing?.lulus) return t.finalExam.lulusPanel;
  const passes = standing === null ? 0 : finalExamCounterValue(standing.streak);
  return state === "active" && passes > 0 ? t.dashboard.finalExamToGo(FINAL_EXAM_PASSES_FOR_LULUS - passes) : t.dashboard.finalExamGoal;
}

/**
 * Ujian Akhir card (DESIGN.md › Dashboard; always dark, as the Records Card):
 * the passes in a row (five dots and "n/5", the Lulus tag once reached), then
 * why it is locked, or its Start (7.4, 7.5: it stays startable after Lulus).
 * `standing` `null` (the counter could not be read) hides dots and counter.
 */
export function FinalExamCardView({
  state,
  standing,
  startLock,
}: {
  state: FinalExamState;
  standing: FinalExamStanding | null;
  startLock?: StartLock;
}) {
  const t = useMessages();
  const passes = standing === null ? 0 : finalExamCounterValue(standing.streak);
  return (
    <section aria-labelledby="final-exam-title" data-state={state} className="db-card db-ua">
      <HexNode state={HEX[state]} final className="db-ua-hex">
        <Flag className="size-[calc(var(--s)*0.34)] stroke-[2.6]" />
      </HexNode>
      <p className="st-label mb-1">{t.records.finalExamLabel}</p>
      <h2 id="final-exam-title" className="text-[22px] leading-[1.15] font-[850]">
        {t.finalExam.name}
      </h2>
      {standing !== null && (
        <>
          <div aria-hidden="true" className="db-dots">
            {Array.from({ length: FINAL_EXAM_PASSES_FOR_LULUS }, (_, i) => (
              <i key={i} data-on={i < passes ? "" : undefined}>
                {i < passes && <Check className="size-[13px] stroke-3" />}
              </i>
            ))}
          </div>
          <FinalExamCounter standing={standing} className="text-[13px] font-bold" />
        </>
      )}
      {state !== "active" && (
        <p className="mt-2.5 flex items-center gap-2 text-[13px] font-bold">
          {state === "locked" ? (
            <>
              <Lock aria-hidden="true" className="size-[15px] shrink-0 text-warning" />
              {t.levels.locked(LAST_LEVEL)}
            </>
          ) : (
            <>
              <Construction aria-hidden="true" className="size-[15px] shrink-0 text-warning" />
              {t.levels.state.under_construction}
            </>
          )}
        </p>
      )}
      <p className="mt-1.5 text-[13px] text-muted-foreground">
        {explain(t, state, standing)}
      </p>
      {state === "active" && (
        // Its own ids: the Continue card offers the same Start on this page, and on a phone says where to practise.
        <div className={cn("mt-3", !startLock && ON_PHONE_HIDDEN)}>
          <StartControl itemId={FINAL_EXAM.itemId} text={t.start.finalExam} lock={startLock} idBase="final-exam-card-start" />
        </div>
      )}
    </section>
  );
}

/** Server part: the counter is read only once the exam is open; an attempt in progress locks Start with its reason. */
export async function FinalExamCard() {
  const [progress, open, t] = await Promise.all([loadProgress(), loadOpenAttempt(), getMessages()]);
  if (progress === "failed") return <SectionFailed />;
  const state = finalExamState(progress, FINAL_EXAM.underConstruction);
  const standing = state === "active" ? await loadFinalExamStanding() : NOT_STARTED;
  const startLock = open !== null && open !== "failed" ? { reason: t.start.blocked, attemptId: open.attempt.id } : undefined;
  return <FinalExamCardView state={state} standing={standing} startLock={startLock} />;
}

export function FinalExamSkeleton() {
  return <div aria-hidden="true" data-slot="final-exam-skeleton" className="db-card db-ua min-h-[190px]" />;
}
