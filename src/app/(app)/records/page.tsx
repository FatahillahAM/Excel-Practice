import type { Metadata } from "next";
import { Suspense } from "react";
import { getMessages } from "@/messages/server";
import { surfaceTitle } from "@/components/shell/nav-items";
import { RecordsList, RecordsSkeleton } from "./records-list";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.records) };
}

/**
 * Records (CAP-11): the best time per item, derived per request from the
 * user's graded attempts (`loadRecords`, the same read as progress; AD-7, no
 * table), with Practice again per row.
 */
export default function Page() {
  return (
    <div className="page-enter pg">
      <Suspense fallback={<RecordsSkeleton />}>
        <RecordsList />
      </Suspense>
    </div>
  );
}
