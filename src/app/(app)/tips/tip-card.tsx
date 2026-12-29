"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useMessages } from "#messages";
import { Keys } from "@/components/materi/materi-cards";
import { RichText } from "@/components/ui/rich-text";
import { tipGroup, type CollectedTip } from "@/core/progress";
import { tipGroupLabel } from "./tip-group";

/** A Tip's shortcuts as keys; nothing without one. */
export function TipShortcuts({ shortcuts }: { shortcuts: readonly string[] }) {
  const t = useMessages();
  if (shortcuts.length === 0) return null;
  return (
    <ul aria-label={t.common.shortcuts} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
      {shortcuts.map((shortcut, i) => (
        <li key={`${i}-${shortcut}`} data-shortcut={shortcut} className="flex items-center gap-1">
          <Keys shortcut={shortcut} className="px-[7px] text-xs font-semibold" />
        </li>
      ))}
    </ul>
  );
}

/**
 * One card of the Tips & Tricks collection (DESIGN.md › Page patterns):
 * level tag, title, the body cut after four lines and its shortcuts. The
 * button for the rest is there only while the body does not fit. Results has its own card
 * (`TipsCard`). The title can take the focus (more Tips shown).
 */
export function TipCard({ entry }: { entry: CollectedTip }) {
  const t = useMessages();
  const { tip } = entry;
  const group = tipGroup(entry);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const titleId = useId();

  useEffect(() => {
    const body = bodyRef.current;
    if (open || body === null || typeof ResizeObserver === "undefined") return;
    let live = true;
    const measure = () => {
      if (live) setCut(body.scrollHeight > body.clientHeight + 1);
    };
    // Observing reports once at the start, then on every width change.
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    // The web font can wrap the text into more lines while the cut box keeps its size.
    void document.fonts?.ready.then(measure);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [open]);

  return (
    <article data-slot="tip" className="db-card tp-card">
      {group !== null && (
        <span className="db-tag self-start">{tipGroupLabel(t, group)}</span>
      )}
      <h3 id={titleId} lang="id" tabIndex={-1} className="text-[15.5px] leading-[1.3] font-extrabold">
        <RichText text={tip.title} />
      </h3>
      <p ref={bodyRef} lang="id" data-open={open ? "" : undefined} className="tp-body">
        <RichText text={tip.body} />
      </p>
      {(tip.shortcuts.length > 0 || cut) && (
        <div className="tp-foot">
          <TipShortcuts shortcuts={tip.shortcuts} />
          {cut && (
            <button type="button" aria-describedby={titleId} onClick={() => setOpen(!open)} className="pg-link pg-tap ml-auto text-[12.5px]">
              {open ? t.tips.less : t.tips.more}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
