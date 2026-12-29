"use client";

import { ArrowRight, Lightbulb, Sparkles } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";
import { useMessages } from "#messages";
import { shortcutKeys } from "@/components/results/outcome";
import { Kbd } from "@/components/ui/kbd";
import { RichText } from "@/components/ui/rich-text";
import type { Tip } from "@/core/grading/result";

export interface DailyTip {
  tip: Tip;
  /** "From Level 3 · Practice 2"; `null` when its item is not in the registry. */
  source: string | null;
}

/**
 * Tip of the day (DESIGN.md › Dashboard): one Tip from the user's collection,
 * the same all day (`dailyTips`); "Another tip" goes through the others the
 * server picked, then starts over. Without a collected Tip it says so.
 */
export function TipOfTheDay({ tips }: { tips: readonly DailyTip[] }) {
  const t = useMessages();
  const [index, setIndex] = useState(0);
  const current = tips.length > 0 ? tips[index % tips.length] : null;
  return (
    <section aria-labelledby="tip-title" className="db-card db-tip">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-warning-soft text-warning">
          <Lightbulb className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <h2 id="tip-title" className="st-label">
            {t.dashboard.tipOfTheDay}
          </h2>
          {current?.source && <p className="text-xs leading-[1.4] font-medium text-muted-foreground">{current.source}</p>}
        </div>
      </div>
      <div aria-live="polite" data-slot="daily-tip" className="min-w-0">
        {current === null ? (
          <p className="text-muted-foreground">{t.dashboard.noTips}</p>
        ) : (
          <>
            <h3 lang="id" className="mb-1 text-base leading-[1.3] font-extrabold">
              <RichText text={current.tip.title} />
            </h3>
            <p lang="id" className="text-[13.5px] [overflow-wrap:anywhere]">
              <RichText text={current.tip.body} />
            </p>
            {current.tip.shortcuts.length > 0 && (
              <ul aria-label={t.common.shortcuts} className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                {current.tip.shortcuts.map((shortcut) => (
                  <li key={shortcut} className="flex items-center gap-1">
                    {shortcutKeys(shortcut).map((key, i) => (
                      <Fragment key={`${i}-${key}`}>
                        {i > 0 && "+"}
                        <Kbd className="font-semibold">{key}</Kbd>
                      </Fragment>
                    ))}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      {current !== null && (
        <div className="db-tip-foot">
          {tips.length > 1 && (
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % tips.length)}
              className="inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-[10px] px-3 text-[13px] font-bold hover:bg-muted max-sm:h-11"
            >
              <Sparkles aria-hidden="true" className="size-4" />
              {t.dashboard.anotherTip}
            </button>
          )}
          <Link href="/tips" className="inline-flex min-h-8 items-center gap-1 px-3 font-bold text-primary underline-offset-4 hover:underline max-sm:min-h-11">
            {t.dashboard.allTips}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
