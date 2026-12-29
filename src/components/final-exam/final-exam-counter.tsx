import { useMessages } from "#messages";
import { cn } from "@/lib/utils";
import { finalExamCounterText } from "@/components/results/outcome";
import type { FinalExamStanding } from "@/core/progress/final-exam-standing";

/** The Lulus tag (7.5): shown once the final exam's counter has reached 5, for good. */
export function LulusTag({ className }: { className?: string }) {
  const t = useMessages();
  return (
    <span
      data-slot="lulus-tag"
      className={cn(
        "inline-flex items-center rounded-full bg-glow-soft px-2 py-0.5 align-middle font-mono text-[11px] leading-[1.2] font-bold tracking-[0.1em] text-primary uppercase",
        className,
      )}
    >
      {t.finalExam.lulusTag}
    </span>
  );
}

/**
 * The final exam's pass counter (7.5): "n/5 passes in a row" (a UI label,
 * English) and,
 * once Lulus, the Lulus tag. One implementation for Results, the Dashboard
 * and the Level Map.
 */
export function FinalExamCounter({
  standing,
  id,
  className,
}: {
  standing: FinalExamStanding;
  id?: string;
  className?: string;
}) {
  const t = useMessages();
  return (
    <p id={id} data-slot="final-exam-counter" className={cn("flex flex-wrap items-center gap-2", className)}>
      <span data-slot="final-exam-count">{finalExamCounterText(t, standing.streak)}</span>
      {standing.lulus ? <LulusTag /> : null}
    </p>
  );
}
