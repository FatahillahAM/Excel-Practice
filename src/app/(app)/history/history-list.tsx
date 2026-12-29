import { redirect } from "next/navigation";
import { getMessages } from "@/messages/server";
import { loginRedirectPath } from "@/adapters/supabase/auth-rules";
import { EmptyBox } from "@/components/pages/empty-box";
import { historyStats } from "@/core/progress";
import { requestNow } from "@/lib/request-now";
import { SectionFailed } from "../dashboard/section-failed";
import { loadHistory } from "../progress";
import { HistoryHeader, HistoryNumbers, HistoryTrend } from "./history-header";
import { toHistoryRows } from "./history-rows";
import { HistoryView } from "./history-view";

/** Server part of `/history`: session, read, the numbers and the chart, and the failed / empty states. */
export async function HistoryList() {
  const [loaded, t] = await Promise.all([loadHistory(), getMessages()]);
  if (loaded === null) redirect(loginRedirectPath("/history", ""));
  if (loaded === "failed") {
    return (
      <>
        <HistoryHeader />
        <SectionFailed href="/history" />
      </>
    );
  }
  if (loaded.attempts.length === 0) {
    return (
      <>
        <HistoryHeader />
        <EmptyBox message={t.history.empty} data-slot="history-empty">
          <a href="/dashboard" className="pg-link pg-tap">
            {t.common.goToDashboard}
          </a>
        </EmptyBox>
      </>
    );
  }
  const rows = toHistoryRows(t, loaded.attempts, { now: requestNow(), timeZone: loaded.timeZone });
  return (
    <>
      <HistoryHeader>
        <HistoryNumbers stats={historyStats(loaded.attempts)} />
      </HistoryHeader>
      <HistoryTrend rows={rows} />
      <HistoryView rows={rows} />
    </>
  );
}

export function HistorySkeleton() {
  return (
    <>
      <HistoryHeader>
        <div aria-hidden="true" className="hy-stats">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="hy-stat min-h-[68px]" />
          ))}
        </div>
      </HistoryHeader>
      <div aria-hidden="true" data-slot="history-skeleton" className="flex flex-col gap-5">
        <div className="h-[164px] rounded-lg bg-muted" />
        <div className="h-9 w-full max-w-[420px] rounded-full bg-muted" />
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[74px] rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    </>
  );
}
