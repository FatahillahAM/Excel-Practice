import type { Metadata } from "next";
import { Suspense } from "react";
import { getMessages } from "@/messages/server";
import { surfaceTitle } from "@/components/shell/nav-items";
import { TipsList, TipsSkeleton } from "./tips-list";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.tips) };
}

/**
 * Tips & Tricks (CAP-8): every Tip stored on the user's graded Results, one
 * card per Tip id, with the Tip of the day and filters by search, level and
 * shortcut (9.5). Read through the session (AD-9, RLS: owner only); derived
 * from stored Results (AD-7, no table).
 */
export default function TipsPage() {
  return (
    <div className="page-enter pg">
      <Suspense fallback={<TipsSkeleton />}>
        <TipsList />
      </Suspense>
    </div>
  );
}
