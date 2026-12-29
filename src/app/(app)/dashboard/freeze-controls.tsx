"use client";

import { Snowflake } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useActionState, useId } from "react";
import { cn } from "@/lib/utils";
import { streakMessages } from "@/messages/id";
import { freezeToday, type FreezeState } from "./freeze-actions";

const INITIAL: FreezeState = { status: "idle" };

const REFUSED: Record<"safe" | "quota_used" | "day_changed", string> = {
  safe: streakMessages.alreadySafe,
  quota_used: streakMessages.quotaUsed,
  day_changed: streakMessages.dayChanged,
};

/**
 * Use freeze: posts to `freezeToday` with the day this page showed as today
 * (the server decides whether it still is). While pending: "Freezing…",
 * disabled. With no freeze left this week the button stays focusable but
 * `aria-disabled`, its reason in `aria-describedby`, and posts nothing.
 * `quiet` de-emphasises it (streak 0).
 */
export function UseFreezeButton({ left, today, quiet = false }: { left: number; today: string; quiet?: boolean }) {
  const [state, formAction, pending] = useActionState(async (_previous: FreezeState, formData: FormData): Promise<FreezeState> => {
    try {
      return await freezeToday(formData);
    } catch (error) {
      unstable_rethrow(error);
      return { status: "error" };
    }
  }, INITIAL);

  const exhausted = left <= 0;
  const reasonId = useId();
  const message =
    state.status === "refused"
      ? REFUSED[state.reason]
      : exhausted
        ? streakMessages.quotaUsed
        : state.status === "error"
          ? streakMessages.freezeFailed
          : null;

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="expectedDate" value={today} />
      <button
        type={exhausted ? "button" : "submit"}
        disabled={pending}
        aria-disabled={exhausted ? true : undefined}
        aria-describedby={message ? reasonId : undefined}
        className={cn(
          "inline-flex h-[34px] cursor-pointer items-center justify-center gap-2 self-start rounded-[10px] border px-3 text-[13px] font-bold max-sm:h-11",
          quiet ? "border-border bg-transparent text-muted-foreground" : "border-input-border bg-card text-foreground hover:bg-muted",
          (exhausted || pending) && "cursor-not-allowed opacity-60",
        )}
      >
        <Snowflake aria-hidden="true" className="size-4" />
        {pending ? "Freezing…" : "Use freeze"}
      </button>
      <p id={reasonId} role={exhausted && state.status === "idle" ? undefined : "alert"} lang="id" className="text-xs leading-[1.4] font-medium">
        {message}
      </p>
    </form>
  );
}
