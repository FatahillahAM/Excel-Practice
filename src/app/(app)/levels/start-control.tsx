"use client";

import { Play, RotateCcw } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { useMessages } from "#messages";
import { cn } from "@/lib/utils";
import { PRACTICE_COUNT } from "./level-panel";
import { ON_PHONE_HIDDEN, ON_PHONE_SHOWN } from "./phone-gate";
import { startAttempt, type StartState } from "./start-actions";
import type { StartLock } from "./start-lock";

const INITIAL: StartState = { status: "idle" };

/** On a phone, in place of Start (9.8): practising happens in Excel on a laptop. Not shown anywhere else. */
export function PhoneStartNote() {
  const t = useMessages();
  return (
    <p data-slot="phone-start" className={cn("text-[13px] leading-[1.45] font-medium text-muted-foreground", ON_PHONE_SHOWN)}>
      {t.start.phone}
    </p>
  );
}

/**
 * The Start button (CAP-2): posts the item and the browser's time zone (for
 * a profile that does not exist yet) to the Start action, which moves on to
 * the exam screen. Disabled while pending; every failure lands in the one
 * inline slot under the button. With `lock`, the Primary Button is
 * `aria-disabled` (DESIGN.md › Primary Button: muted fill, no edge, no glow),
 * stays focusable so its reason (a caption under it, in `aria-describedby`) is
 * read, and never submits; with `lock.attemptId` the caption adds "Go to the
 * attempt", as the `blocked` slot does. `fullWidth` fills its container at every width
 * (Level Detail Panel foot). `variant="secondary"` is the
 * quieter row button; `variant="icon"` is the Records row's icon button,
 * named "{text}, {label}"; its parts are
 * laid out by the row (`.rc-row`); `reasonId` points at a lock caption rendered elsewhere
 * (the panel shows it once) instead of this control's own; `idBase` keeps the
 * element ids unique where one page shows the same item twice. On a phone
 * (`PHONE_QUERY`) CSS hides the form: the Primary Button's place shows
 * `PhoneStartNote` (9.8), or with `lock` only the lock reason; the quieter
 * buttons ("Ulangi latihan") are not there at all.
 */
export function StartControl({
  itemId,
  label,
  lock,
  fullWidth = false,
  text,
  variant = "primary",
  reasonId,
  idBase = `start-${itemId}`,
}: {
  itemId: string;
  /** The item, for the icon button's name: "{text}, {label}". */
  label?: string;
  lock?: StartLock;
  fullWidth?: boolean;
  /** The button's text: "Mulai Latihan 2", "Ulangi latihan". */
  text: string;
  variant?: "primary" | "secondary" | "icon";
  reasonId?: string;
  idBase?: string;
}) {
  const t = useMessages();
  const [state, formAction, pending] = useActionState(startAttempt, INITIAL);
  const timeZoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      if (timeZoneRef.current) timeZoneRef.current.value = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    } catch {
      // No zone: the action asks for a reload instead of storing a guess.
    }
  }, []);

  const messageId = `${idBase}-message`;
  const lockId = reasonId ?? `${idBase}-lock`;
  const iconOnly = variant === "icon";
  const Icon = variant === "primary" ? Play : RotateCcw;
  const width = cn("w-full", !fullWidth && "sm:w-auto sm:self-start");
  const look = cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-bold",
    variant === "primary" ? "h-11 px-[18px]" : iconOnly ? "rc-again pg-tap rounded-[10px]" : "h-9 px-3 text-sm",
  );
  const iconName = pending ? t.start.starting : label === undefined ? text : `${text}, ${label}`;

  return (
    <div className={iconOnly ? "contents" : cn("flex flex-col gap-2", variant === "secondary" && ON_PHONE_HIDDEN)}>
      <form
        action={lock ? undefined : formAction}
        onSubmit={lock ? (event) => event.preventDefault() : undefined}
        className={cn("flex flex-col gap-2", ON_PHONE_HIDDEN)}
      >
        <input type="hidden" name="itemId" value={itemId} />
        <input ref={timeZoneRef} type="hidden" name="timeZone" defaultValue="" />
        <button
          type="submit"
          disabled={!lock && pending}
          aria-disabled={lock ? true : undefined}
          onClick={lock ? (event) => event.preventDefault() : undefined}
          aria-describedby={lock ? `${lockId} ${messageId}` : messageId}
          aria-label={iconOnly ? iconName : undefined}
          title={iconOnly ? (lock?.reason ?? text) : undefined}
          className={cn(
            look,
            !iconOnly && width,
            !iconOnly && "mb-1",
            "transition-[transform,box-shadow,opacity] disabled:cursor-not-allowed",
            lock
              ? "mb-0 cursor-not-allowed bg-muted text-muted-foreground"
              : variant === "primary"
                ? "bg-primary text-primary-foreground shadow-[0_4px_0_0_var(--primary-edge)] hover:shadow-[0_4px_0_0_var(--primary-edge),0_0_0_4px_var(--glow-soft)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--primary-edge)] disabled:translate-y-0 disabled:opacity-60"
                : "border border-border bg-card text-foreground hover:bg-muted disabled:opacity-60",
          )}
        >
          <Icon aria-hidden="true" className={cn("size-4", variant === "primary" && "fill-current stroke-none")} />
          {iconOnly ? null : pending ? t.start.starting : text}
        </button>
      </form>
      {variant === "primary" && !lock && <PhoneStartNote />}
      {lock && !reasonId && (
        <p id={lockId} className="text-xs leading-[1.4] font-medium text-muted-foreground">
          {lock.reason}
          {lock.attemptId && (
            <>
              {" "}
              <AttemptLink attemptId={lock.attemptId} />
            </>
          )}
        </p>
      )}
      <div id={messageId} role="alert" className={cn("text-xs leading-[1.4] font-medium", iconOnly ? "col-span-full" : "min-h-5", ON_PHONE_HIDDEN)}>
        {state.status === "error" && (
          <span className="text-destructive">{t.start.errors[state.error]}</span>
        )}
        {state.status === "refused" && (
          <span className="text-destructive">
            {state.reason === "test_locked"
              ? t.levels.testLocked(PRACTICE_COUNT, state.toGo ?? PRACTICE_COUNT)
              : t.start.refused[state.reason]}
          </span>
        )}
        {!lock && state.status === "blocked" && (
          <span>
            {t.start.blocked}
            {state.attemptId && (
              <>
                {" "}
                <AttemptLink attemptId={state.attemptId} />
              </>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/** "Ke percobaan itu": the exam screen of the attempt in progress. */
export function AttemptLink({ attemptId }: { attemptId: string }) {
  const t = useMessages();
  return (
    <a href={`/exam/${attemptId}`} className="font-bold text-primary underline-offset-4 hover:underline">
      {t.start.goToAttempt}
    </a>
  );
}
