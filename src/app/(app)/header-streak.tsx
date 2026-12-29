import { StreakChip } from "@/components/shell/streak-chip";
import { loadStreak } from "./progress";

/**
 * The Header Bar's Streak Chip on every (app) page: the same streak read the
 * Dashboard shows (`loadStreak`, once per request). Without a session or
 * when the read failed there is no chip: the header never shows a number it
 * could not read. Rendered in its own Suspense boundary, so no page waits for it.
 */
export async function HeaderStreak() {
  const view = await loadStreak();
  return view === null || view === "failed" ? null : <StreakChip view={view} />;
}

/** The chip's place while it loads. */
export function HeaderStreakSkeleton() {
  return <div aria-hidden="true" data-slot="streak-chip-skeleton" className="h-10 w-[72px] shrink-0 rounded-md bg-muted max-[420px]:h-9 max-[420px]:w-16" />;
}
