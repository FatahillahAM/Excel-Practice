"use client";

import { ArrowRight, Flame, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { useEffect, useId, useRef, useState } from "react";
import { FreezePill, MilestoneBar, StreakFacts, StreakStatusPill, WeekRow, daysLabel } from "@/components/streak/streak-parts";
import { nextMilestone, streakState, type StreakOverview, type StreakState } from "@/core/progress/streak";
import { streakMessages } from "@/messages/id";

const TODAY: Record<StreakState, string> = { safe: "done today", frozen: "frozen today", at_risk: "not yet today", zero: "not yet today" };

/**
 * Streak Chip (Header Bar, every signed-in page): the flame and the count,
 * with a dot while today is not covered. Opens the streak popover, a compact
 * copy of the Dashboard's streak card (radix Popover: `aria-expanded`, `Esc`,
 * a click outside, focus on Close when it opens and back on the chip when it
 * closes). The countdown goes on from when the chip got its data. At local
 * midnight the page is refreshed once, or when the tab comes back after it
 * (a sleeping laptop stops the timer), so the chip never shows yesterday.
 */
export function StreakChip({ view }: { view: StreakOverview }) {
  const [open, setOpen] = useState(false);
  // The time left when the popover opened; for that `view` only (a refresh while it is open brings a new one).
  const [opened, setOpened] = useState({ view, msLeft: view.msLeft });
  const msLeft = opened.view === view ? opened.msLeft : view.msLeft;
  const midnight = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const titleId = useId();

  useEffect(() => {
    const end = Date.now() + view.msLeft;
    midnight.current = end;
    let refreshed = false;
    const refresh = () => {
      if (refreshed) return;
      refreshed = true;
      router.refresh();
    };
    const onVisible = () => {
      if (Date.now() >= end) refresh();
    };
    const rollover = window.setTimeout(refresh, view.msLeft);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(rollover);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [view, router]);

  const state = streakState(view);
  const milestone = nextMilestone(view.count);
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next && midnight.current !== null) setOpened({ view, msLeft: Math.max(0, midnight.current - Date.now()) });
        setOpen(next);
      }}
    >
      <Popover.Trigger
        data-slot="streak-chip"
        aria-label={`Streak: ${daysLabel(view.count)}, ${TODAY[state]}. Open streak details`}
        className="st-chip"
      >
        {(state === "at_risk" || state === "zero") && <span aria-hidden="true" className="st-chip-dot" />}
        <Flame aria-hidden="true" className="st-flame size-4" />
        <span>{view.count}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-slot="streak-popover"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-labelledby={titleId}
          className="st-pop menu-panel"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeRef.current?.focus();
          }}
        >
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="st-pop-flame">
              <Flame className="st-flame size-[30px]" />
            </span>
            <p id={titleId} className="min-w-0 flex-1 font-extrabold">
              <span className="st-num st-num-pop">{view.count}</span> <span className="block">day streak</span>
            </p>
            <Popover.Close
              ref={closeRef}
              aria-label="Close streak details"
              className="grid size-9 cursor-pointer place-items-center self-start rounded-md border border-border bg-card max-sm:size-11"
            >
              <X aria-hidden="true" className="size-[18px]" />
            </Popover.Close>
          </div>
          <div className="mt-3 mb-3.5">
            <StreakStatusPill view={{ ...view, msLeft }} />
          </div>
          <p className="st-label mb-2">This week</p>
          <WeekRow week={view.week} today={view.today} />
          <div className="mt-3.5">
            <StreakFacts view={view} />
          </div>
          <div className="mt-3.5">
            <MilestoneBar count={view.count} />
            <p lang="id" className="mt-2 text-xs leading-[1.4] font-medium text-muted-foreground">
              {state === "zero" ? streakMessages.noStreak : streakMessages.milestone(milestone.toGo, milestone.target)}
            </p>
          </div>
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <FreezePill left={view.freezesLeft} />
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-8 items-center gap-1 font-bold text-primary underline-offset-4 hover:underline"
            >
              Open Dashboard
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
