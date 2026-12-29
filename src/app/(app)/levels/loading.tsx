import { useMessages } from "#messages";
import { PageTitle } from "@/components/shell/page-title";

/** Shaped like the path: the active node with its pips, then nine rows. */
function LevelPathSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-slot="level-path-skeleton"
      className="flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-4 sm:p-[22px]"
    >
      <div className="h-[60px] rounded-md bg-muted" />
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="h-9 rounded-md bg-muted" />
      ))}
    </div>
  );
}

/** While the progress read runs: the title and a path-shaped skeleton (the scene waits for the data). */
export default function Loading() {
  const t = useMessages();
  return (
    <div className="flex flex-col gap-6">
      <PageTitle>{t.nav.levels}</PageTitle>
      <LevelPathSkeleton />
    </div>
  );
}
