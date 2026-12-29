import { dailyTips } from "@/core/progress";
import { getMessages } from "@/messages/server";
import { itemName } from "../item-name";
import { loadToday } from "../progress";
import { loadTips } from "../tips/load-tips";
import { SectionFailed } from "./section-failed";
import { TipOfTheDay, type DailyTip } from "./tip-of-the-day";

/** Tips sent to the browser: the one of the day and those "Another tip" shows. */
const TIPS_PER_DAY = 12;

/** Server part: the Tips of today's local date from the user's collection (the one /tips lists). */
export async function TipSection() {
  const [loaded, today, t] = await Promise.all([loadTips(), loadToday(), getMessages()]);
  if (loaded.status === "login") return null;
  if (loaded.status === "failed") return <SectionFailed />;
  const tips: DailyTip[] = dailyTips(loaded.tips, today, TIPS_PER_DAY).map((entry) => {
    const from = itemName(t, entry.itemId);
    return { tip: entry.tip, source: from === null ? null : t.dashboard.tipFrom(from) };
  });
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
