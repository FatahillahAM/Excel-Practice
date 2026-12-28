import { cn } from "@/lib/utils";
import { finalExamCounterText } from "@/components/results/outcome";
import type { FinalExamStanding } from "@/core/progress/final-exam-standing";
import { finalExamMessages } from "@/messages/id";

/** The Lulus tag (7.5): shown once the final exam's counter has reached 5, for good. */
export function LulusTag({ className }: { className?: string }) {
  return (
    <span
      data-slot="lulus-tag"
      lang="id"
      className={cn(
        "inline-flex items-center rounded-full bg-glow-soft px-2 py-0.5 align-middle font-mono text-[11px] leading-[1.2] font-bold tracking-[0.1em] text-primary uppercase",
        className,
      )}
    >
      {finalExamMessages.lulusTag}
    </span>
  );
}

/**
 * The final exam's pass counter (7.5): "n/5 passes in a row" (a UI label,
 * English) and,
 * once Lulus, the Lulus tag (`tag={false}` where the row's state label
 * already says "Lulus"). One implementation for Results, the Dashboard's
 * Level Path and the Level Map.
 */
export function FinalExamCounter({
  standing,
  id,
  className,
  tag = true,
}: {
  standing: FinalExamStanding;
  id?: string;
  className?: string;
  tag?: boolean;
}) {
  return (
    <p id={id} data-slot="final-exam-counter" className={cn("flex flex-wrap items-center gap-2", className)}>
      <span data-slot="final-exam-count">{finalExamCounterText(standing.streak)}</span>
      {tag && standing.lulus ? <LulusTag /> : null}
    </p>
  );
}
