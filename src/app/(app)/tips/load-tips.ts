import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { listResultsForTips } from "@/adapters/supabase/attempts";
import { getSessionUser } from "@/adapters/supabase/auth";
import { createClient } from "@/adapters/supabase/server";
import type { CollectedTip } from "@/core/progress";
import { toCollectedTips } from "./tips-data";

export type TipsLoad = { status: "login" } | { status: "failed" } | { status: "loaded"; tips: CollectedTip[] };

/**
 * Server only: the session user's Tips collection (`toCollectedTips` over
 * every stored Result), for `/tips` and the Dashboard's Tip of the day.
 * `login` without a session, `failed` when the read failed (already logged)
 * or anything threw (`tips.load_failed`).
 */
export const loadTips = cache(async (): Promise<TipsLoad> => {
  try {
    const user = await getSessionUser();
    if (!user) return { status: "login" };
    const read = await listResultsForTips(await createClient(), user.id);
    if (!read.ok) return { status: "failed" };
    return { status: "loaded", tips: toCollectedTips(read.value) };
  } catch (error) {
    unstable_rethrow(error);
    // The adapter logs its own read failures; this is the page's (session, client).
    console.error(JSON.stringify({ event: "tips.load_failed", code: (error as Error)?.name ?? "unknown" }));
    return { status: "failed" };
  }
});
