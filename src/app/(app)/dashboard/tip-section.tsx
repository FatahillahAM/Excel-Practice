import { itemLabel } from "@/core/content/level-module";
import { dailyTips, localDate, type CollectedTip } from "@/core/progress";
import { finalExamLabel, findItem } from "@/content/levels";
import { requestNow } from "@/lib/request-now";
import { loadTimeZone, RECORDS_FALLBACK_ZONE } from "../progress";
import { loadTips } from "../tips/load-tips";
import { SectionFailed } from "./section-failed";
import { TipOfTheDay, type DailyTip } from "./tip-of-the-day";

/** Tips sent to the browser: the one of the day and those "Another tip" shows. */
const TIPS_PER_DAY = 12;

/** Where a Tip comes from: "From Level 3 · Practice 2", "From Ujian Akhir". */
function tipSource(entry: CollectedTip): string | null {
  const found = findItem(entry.itemId);
  if (found) return `From Level ${found.level.number} · ${itemLabel(found.item)}`;
  const final = finalExamLabel(entry.itemId);
  return final === null ? null : `From ${final}`;
}

/** Server part: the Tips of today's local date from the user's collection (the one /tips lists). */
export async function TipSection() {
  const [loaded, zone] = await Promise.all([loadTips(), loadTimeZone()]);
  if (loaded.status === "login") return null;
  if (loaded.status === "failed") return <SectionFailed />;
  const today = localDate(requestNow(), zone ?? RECORDS_FALLBACK_ZONE);
  const tips: DailyTip[] = dailyTips(loaded.tips, today, TIPS_PER_DAY).map((entry) => ({ tip: entry.tip, source: tipSource(entry) }));
  // A new day (or a new first Tip) starts from the Tip of the day again.
  return <TipOfTheDay key={`${today}-${tips[0]?.tip.id ?? "none"}`} tips={tips} />;
}

export function TipSkeleton() {
  return (
    <div aria-hidden="true" data-slot="tip-skeleton" className="db-card db-tip min-h-[120px]">
      <div className="h-9 w-40 rounded-md bg-muted" />
      <div className="h-16 rounded-md bg-muted" />
    </div>
  );
}
