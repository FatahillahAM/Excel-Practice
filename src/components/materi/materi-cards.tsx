import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { useMessages } from "#messages";
import { shortcutKeys } from "@/components/results/outcome";
import { Kbd } from "@/components/ui/kbd";
import { lessonPath, materiSegments, resolveLessonRef, type MateriCard } from "@/core/content/level-module";
import { matchRanges } from "@/core/content/search";
import { ArrowRight } from "lucide-react";

const CODE = "rounded-[4px] bg-muted px-1 py-px font-mono text-[0.9em] [overflow-wrap:anywhere]";

/** A card's lesson page: a bare id is in the card's level, `<level>/<lesson>` in that level. */
function lessonLinkHref(lessonId: string, levelId: string): string {
  const ref = resolveLessonRef(lessonId, levelId);
  return lessonPath(ref.levelId, ref.lessonId);
}

/** A shortcut as its keys (`Ctrl+Shift+%` → Ctrl + Shift + %), as the Tips Card shows them. */
export function Keys({ shortcut, className }: { shortcut: string; className?: string }) {
  return (
    <>
      {shortcutKeys(shortcut).map((key, index) => (
        <Fragment key={`${index}-${key}`}>
          {index > 0 ? "+" : null}
          <Kbd className={className}>{key}</Kbd>
        </Fragment>
      ))}
    </>
  );
}

/** `text` with the parts in `marks` (`[start, end)` places counted from `offset`) as `<mark>`. */
function Marked({ text, offset, marks }: { text: string; offset: number; marks: readonly (readonly [number, number])[] }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const mark of marks) {
    const start = Math.max(mark[0] - offset, last);
    const end = Math.min(mark[1] - offset, text.length);
    if (end <= start) continue;
    parts.push(text.slice(last, start), <mark key={start}>{text.slice(start, end)}</mark>);
    last = end;
  }
  return (
    <>
      {parts}
      {text.slice(last)}
    </>
  );
}

/**
 * Materi text with its inline markup: `` `…` `` as `<code lang="en">`,
 * `[[…]]` as `<kbd>` keys. `query` marks what a search matched, across the
 * markup (a key is marked whole).
 */
export function MateriText({ text, query = "" }: { text: string; query?: string }) {
  const segments = materiSegments(text);
  const marks = matchRanges(segments.map((segment) => segment.value).join(""), query);
  return (
    <>
      {segments.map((segment, i) => {
        const offset = segments.slice(0, i).reduce((sum, before) => sum + before.value.length, 0);
        const value = <Marked text={segment.value} offset={offset} marks={marks} />;
        if (segment.kind === "text") return <Fragment key={i}>{value}</Fragment>;
        if (segment.kind === "code") {
          return (
            <code key={i} lang="en" className={CODE}>
              {value}
            </code>
          );
        }
        const keys = <Keys shortcut={segment.value} />;
        const hit = marks.some(([start, end]) => start < offset + segment.value.length && end > offset);
        return hit ? <mark key={i}>{keys}</mark> : <Fragment key={i}>{keys}</Fragment>;
      })}
    </>
  );
}

/**
 * The Materi cards of a Practice (5.7), in the Tips Card style (DESIGN.md ›
 * Tips Card): title, concept, an example formula with its note, the click
 * steps and the shortcuts. Indonesian (`lang="id"`), the app's own labels in the app's language; formulas, cells and
 * menus are `<code lang="en">`, keys `<kbd lang="en">`. Not a tab stop.
 * With `levelId`, a card with a `lessonId` links to its full lesson (5.8).
 */
export function MateriCards({ cards, levelId }: { cards: readonly MateriCard[]; levelId?: string }) {
  const t = useMessages();
  return (
    <ol data-slot="materi-cards" className="flex flex-col gap-3">
      {cards.map((card, index) => (
        <li key={card.id}>
          <article data-slot="materi-card" lang="id" aria-labelledby={`materi-${card.id}`} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <h3 id={`materi-${card.id}`} className="text-[16px] leading-[1.3] font-extrabold">
              <span className="mr-1.5 font-mono text-[12px] font-bold text-muted-foreground">{index + 1}.</span>
              <MateriText text={card.title} />
            </h3>
            <p className="text-[14px] [overflow-wrap:anywhere]">
              <MateriText text={card.concept} />
            </p>
            <p data-slot="materi-example" className="flex flex-col gap-1 rounded-md bg-muted/60 p-2.5 text-[13px]">
              <span className="text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase" lang={t.locale}>
                {t.materi.example}
              </span>
              <code lang="en" className="font-mono text-[14px] font-semibold [overflow-wrap:anywhere]">
                {card.example.formula}
              </code>
              <span className="text-muted-foreground">
                <MateriText text={card.example.note} />
              </span>
            </p>
            <ol lang={t.locale} aria-label={t.materi.steps} className="ml-5 list-decimal space-y-1 text-[14px] [overflow-wrap:anywhere]">
              {card.steps.map((step, i) => (
                <li key={i} lang="id">
                  <MateriText text={step} />
                </li>
              ))}
            </ol>
            {card.shortcuts.length > 0 ? (
              <ul lang={t.locale} aria-label={t.common.shortcuts} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1">
                {card.shortcuts.map((shortcut, i) => (
                  <li key={`${i}-${shortcut}`} data-shortcut={shortcut} className="flex items-center gap-1 text-[12px] text-muted-foreground">
                    <Keys shortcut={shortcut} className="px-[7px] text-[15px] leading-[1.5] font-semibold" />
                  </li>
                ))}
              </ul>
            ) : null}
            {levelId !== undefined && card.lessonId !== undefined ? (
              <Link
                href={lessonLinkHref(card.lessonId, levelId)}
                lang={t.locale}
                data-slot="materi-lesson-link"
                className="inline-flex min-h-8 items-center gap-1 self-start text-[13px] font-bold text-primary underline-offset-4 hover:underline"
              >
                {t.materi.readLesson}
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            ) : null}
          </article>
        </li>
      ))}
    </ol>
  );
}
