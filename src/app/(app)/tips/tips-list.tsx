import { redirect } from "next/navigation";
import { getMessages } from "@/messages/server";
import { loginRedirectPath } from "@/adapters/supabase/auth-rules";
import { EmptyBox } from "@/components/pages/empty-box";
import { dailyTips } from "@/core/progress";
import { SectionFailed } from "../dashboard/section-failed";
import { loadToday } from "../progress";
import { FeaturedTip } from "./featured-tip";
import { loadTips } from "./load-tips";
import { TipsCollectionView, TipsHeader } from "./tips-collection-view";

/** Server part of `/tips`: session, read, the Tip of the day, and the failed / empty states. */
export async function TipsList() {
  const [loaded, today, t] = await Promise.all([loadTips(), loadToday(), getMessages()]);
  if (loaded.status === "login") redirect(loginRedirectPath("/tips", ""));
  if (loaded.status === "failed") {
    return (
      <>
        <TipsHeader />
        <SectionFailed href="/tips" />
      </>
    );
  }
  if (loaded.tips.length === 0) {
    return (
      <>
        <TipsHeader />
        <EmptyBox message={t.tips.empty} data-slot="tips-empty">
          <a href="/dashboard" className="pg-link pg-tap">
            {t.common.goToDashboard}
          </a>
        </EmptyBox>
      </>
    );
  }
  const [daily] = dailyTips(loaded.tips, today, 1);
  return <TipsCollectionView tips={loaded.tips} featured={<FeaturedTip entry={daily} />} />;
}

export function TipsSkeleton() {
  return (
    <>
      <TipsHeader>
        <div aria-hidden="true" className="pg-tools">
          <div className="h-11 w-[380px] max-w-full rounded-md bg-muted" />
        </div>
      </TipsHeader>
      <div aria-hidden="true" data-slot="tips-skeleton" className="flex flex-col gap-5">
        <div className="h-[158px] rounded-[20px] bg-muted" />
        <div className="h-9 w-full max-w-[560px] rounded-full bg-muted" />
        <div className="tp-grid">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-[220px] rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    </>
  );
}
