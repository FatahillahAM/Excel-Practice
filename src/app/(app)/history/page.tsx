import type { Metadata } from "next";
import { Suspense } from "react";
import { getMessages } from "@/messages/server";
import { surfaceTitle } from "@/components/shell/nav-items";
import { HistoryList, HistorySkeleton } from "./history-list";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.history) };
}

/**
 * History (CAP-21, 9.6): all the user's graded attempts, newest first, with
 * their numbers and a chart, read through the session (AD-9, RLS: owner
 * only). Each row opens `/history/<id>`, the stored Result in static mode.
 */
export default function HistoryPage() {
  return (
    <div className="page-enter pg">
      <Suspense fallback={<HistorySkeleton />}>
        <HistoryList />
      </Suspense>
    </div>
  );
}
