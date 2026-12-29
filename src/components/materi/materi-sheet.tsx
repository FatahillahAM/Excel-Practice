"use client";

import { BookOpen, ChevronRight } from "lucide-react";
import { useMessages } from "#messages";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { MateriCard } from "@/core/content/level-module";
import { cn } from "@/lib/utils";
import { MateriCards } from "./materi-cards";

/**
 * The Materi Sheet (5.7): a trigger ("Materi · N kartu") that opens the
 * Practice's cards in a Sheet (from the right; a bottom sheet on a phone).
 * The same sheet on the Level Detail Panel and the Exam screen. Free to read,
 * never tracked and never gating Start. Renders nothing without cards.
 */
export function MateriSheet({
  itemLabel,
  cards,
  prominent = false,
  levelId,
  className,
}: {
  /** "Latihan 1": the sheet's title is "Materi Latihan 1". */
  itemLabel: string;
  cards: readonly MateriCard[];
  /** The next Practice's row above Start: a full-width outlined row with a short note (9.8) instead of a link-style button. */
  prominent?: boolean;
  /** The level's id: cards with a `lessonId` link to their full lesson (5.8). */
  levelId?: string;
  className?: string;
}) {
  const t = useMessages();
  if (cards.length === 0) return null;
  return (
    <Sheet>
      <SheetTrigger
        data-slot="materi-trigger"
        aria-label={`${t.materi.row(cards.length)}, ${itemLabel}`}
        className={cn(
          "inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4",
          prominent
            ? "min-h-11 w-full gap-3 rounded-[14px] border border-border bg-background px-3 py-2.5 text-left text-[14px] transition-colors hover:bg-muted"
            : "min-h-8 text-[13px] hover:underline",
          className,
        )}
      >
        <BookOpen aria-hidden="true" className="size-4 shrink-0" />
        {prominent ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block text-foreground">{t.materi.row(cards.length)}</span>
              <span className="block text-xs leading-[1.4] font-medium text-muted-foreground">{t.materi.beforeStart}</span>
            </span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </>
        ) : (
          <span>{t.materi.row(cards.length)}</span>
        )}
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t.materi.close}>
        <SheetHeader className="border-b border-border p-4 pr-14">
          <SheetTitle className="text-[20px] leading-[1.2] font-extrabold">
            {t.materi.sheetTitle(itemLabel)}
          </SheetTitle>
          <SheetDescription>{t.materi.helper}</SheetDescription>
        </SheetHeader>
        <div data-slot="materi-sheet-body" className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
          <MateriCards cards={cards} levelId={levelId} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
