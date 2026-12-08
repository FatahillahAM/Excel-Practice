import { closeExpiredAttempt, type Attempt } from "@/adapters/supabase/attempts";
import { createServiceClient } from "@/adapters/supabase/service";
import { isPastDeadline } from "@/core/services/attempts";

/**
 * The lazy close of a final-exam attempt (ticket 7.2, no cron): whoever
 * touches an `open` attempt past `deadline_at` + grace (status endpoint,
 * Dashboard, Start, Abandon) closes it. The app clock only decides whether
 * to ask; the database (`close_expired_attempt`, service role, its own clock)
 * decides the close. `true` when the attempt is now `closed` by time; any
 * failure (no service env, database error, throw) is `false` and logged:
 * the attempt simply stays `open` until the next touch, and 7.5 counts an
 * open attempt past its deadline as closed anyway.
 */
export async function closeIfExpired(attempt: Pick<Attempt, "id" | "status" | "deadlineAt">, nowMs = Date.now()): Promise<boolean> {
  if (attempt.status !== "open" || !isPastDeadline(attempt, nowMs)) return false;
  try {
    const service = createServiceClient();
    if (service === null) {
      console.error(JSON.stringify({ event: "attempt.close_expired_env_missing", attemptId: attempt.id }));
      return false;
    }
    const closed = await closeExpiredAttempt(service, attempt.id);
    if (closed.ok && closed.value) {
      console.log(JSON.stringify({ event: "attempt.closed_by_time", attemptId: attempt.id }));
      return true;
    }
    return false;
  } catch (error) {
    console.error(
      JSON.stringify({ event: "attempt.close_expired_failed", attemptId: attempt.id, code: error instanceof Error ? error.name : typeof error }),
    );
    return false;
  }
}
