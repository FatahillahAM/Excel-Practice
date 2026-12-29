import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMessages } from "#messages";
import type { Lesson, LessonExample } from "@/core/content/level-module";
import { Keys, MateriText } from "./materi-cards";

const SECTION_TITLE = "text-[20px] leading-[1.25] font-extrabold";
const LABEL = "text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase";
const CARD = "flex flex-col gap-3 rounded-lg border border-border bg-card p-4";

/** Column letters of a small example sheet: A, B, C, … */
function columnLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

/** An example's sheet: column letters, row numbers, row 1 the headers. Scrolls sideways inside its card on a phone. */
function ExampleTable({ table, labelledBy }: { table: LessonExample["table"]; labelledBy: string }) {
  const t = useMessages();
  return (
    <div data-slot="lesson-table" className="-mx-1 overflow-x-auto px-1" tabIndex={0} role="region" aria-labelledby={labelledBy}>
      <table aria-labelledby={labelledBy} className="min-w-full border-collapse font-mono text-[13px] whitespace-nowrap">
        <thead>
          <tr>
            <th scope="col" className="w-8 border border-border bg-muted px-2 py-1 text-muted-foreground">
              <span lang={t.locale} className="sr-only">
                {t.materi.rowNumber}
              </span>
            </th>
            {table.headers.map((_, c) => (
              <th key={c} scope="col" lang="en" className="border border-border bg-muted px-2 py-1 text-center font-semibold text-muted-foreground">
                {columnLetter(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="border border-border bg-muted px-2 py-1 text-center font-semibold text-muted-foreground">
              1
            </th>
            {table.headers.map((header, c) => (
              <td key={c} className={typeof header === "number" ? "border border-border px-2 py-1 text-right font-bold" : "border border-border px-2 py-1 font-bold"}>
                {String(header)}
              </td>
            ))}
          </tr>
          {table.rows.map((row, r) => (
            <tr key={r}>
              <th scope="row" className="border border-border bg-muted px-2 py-1 text-center font-semibold text-muted-foreground">
                {r + 2}
              </th>
              {row.map((cell, c) => (
                <td key={c} className={typeof cell === "number" ? "border border-border px-2 py-1 text-right" : "border border-border px-2 py-1"}>
                  {String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Neighbour = { href: string; title: string } | null;

/**
 * A full lesson (5.8): summary, sections, the syntax with its arguments,
 * worked examples (a small sheet, the formula, its result and why), common
 * mistakes, shortcuts, and previous/next. Indonesian (`lang="id"`);
 * formulas, cells and keys `lang="en"`, the app's own headings in the app's language. Static: no data, no tracking.
 */
export function LessonView({ lesson, prev, next }: { lesson: Lesson; prev: Neighbour; next: Neighbour }) {
  const t = useMessages();
  return (
    <article data-slot="lesson" lang="id" className="flex flex-col gap-8">
      <p className="text-[17px] leading-[1.55] [overflow-wrap:anywhere]">
        <MateriText text={lesson.summary} />
      </p>

      {lesson.sections.map((section, s) => (
        <section key={s} aria-labelledby={`lesson-section-${s}`} className="flex flex-col gap-3">
          <h2 id={`lesson-section-${s}`} className={SECTION_TITLE}>
            <MateriText text={section.heading} />
          </h2>
          {section.paragraphs.map((paragraph, p) => (
            <p key={p} className="text-[15px] leading-[1.6] [overflow-wrap:anywhere]">
              <MateriText text={paragraph} />
            </p>
          ))}
        </section>
      ))}

      <section aria-labelledby="lesson-syntax" className="flex flex-col gap-3">
        <h2 id="lesson-syntax" lang={t.locale} className={SECTION_TITLE}>
          {t.materi.syntax}
        </h2>
        <div className={CARD}>
          <code lang="en" data-slot="lesson-syntax-formula" className="rounded-md bg-muted/60 p-3 font-mono text-[15px] font-semibold [overflow-wrap:anywhere]">
            {lesson.syntax.formula}
          </code>
          <dl className="flex flex-col gap-2 text-[14px]">
            {lesson.syntax.args.map((arg) => (
              <div key={arg.name} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                <dt className="shrink-0 sm:w-44">
                  <code lang="en" className="font-mono font-bold [overflow-wrap:anywhere]">
                    {arg.name}
                  </code>
                </dt>
                <dd className="[overflow-wrap:anywhere]">
                  <MateriText text={arg.explain} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="lesson-examples" className="flex flex-col gap-3">
        <h2 id="lesson-examples" lang={t.locale} className={SECTION_TITLE}>
          {t.materi.example}
        </h2>
        <ol className="flex flex-col gap-4">
          {lesson.examples.map((example, e) => (
            <li key={e}>
              <div data-slot="lesson-example" className={CARD}>
                <h3 id={`lesson-example-${e}`} className="text-[16px] leading-[1.3] font-extrabold">
                  <span className="mr-1.5 font-mono text-[12px] font-bold text-muted-foreground">{e + 1}.</span>
                  <MateriText text={example.title} />
                </h3>
                <ExampleTable table={example.table} labelledBy={`lesson-example-${e}`} />
                <div className="flex flex-col gap-1 rounded-md bg-muted/60 p-2.5">
                  <span lang={t.locale} className={LABEL}>
                    {t.materi.formula}
                  </span>
                  <code lang="en" data-slot="lesson-formula" className="font-mono text-[14px] font-semibold [overflow-wrap:anywhere]">
                    {example.formula}
                  </code>
                </div>
                <p className="text-[14px] [overflow-wrap:anywhere]">
                  <span lang={t.locale} className={`${LABEL} mr-2`}>
                    {t.materi.result}
                  </span>
                  <span className="font-bold">
                    <MateriText text={example.result} />
                  </span>
                </p>
                <p className="text-[14px] text-muted-foreground [overflow-wrap:anywhere]">
                  <MateriText text={example.note} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="lesson-mistakes" className="flex flex-col gap-3">
        <h2 id="lesson-mistakes" lang={t.locale} className={SECTION_TITLE}>
          {t.materi.mistakes}
        </h2>
        <ul className="ml-5 list-disc space-y-1.5 text-[15px] leading-[1.55] [overflow-wrap:anywhere]">
          {lesson.mistakes.map((mistake, m) => (
            <li key={m}>
              <MateriText text={mistake} />
            </li>
          ))}
        </ul>
      </section>

      {lesson.shortcuts.length > 0 && (
        <section aria-labelledby="lesson-shortcuts" className="flex flex-col gap-3">
          <h2 id="lesson-shortcuts" lang={t.locale} className={SECTION_TITLE}>
            {t.materi.keyboard}
          </h2>
          <ul className="flex flex-col gap-2 text-[14px]">
            {lesson.shortcuts.map((shortcut) => (
              <li key={shortcut.keys} data-shortcut={shortcut.keys} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                <span className="flex shrink-0 items-center gap-1 sm:w-44">
                  <Keys shortcut={shortcut.keys} className="px-[7px] text-[13px] font-semibold" />
                </span>
                <span className="[overflow-wrap:anywhere]">
                  <MateriText text={shortcut.explain} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav lang={t.locale} aria-label={t.materi.otherTopics} className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
        {prev && (
          <Link href={prev.href} rel="prev" className="flex min-h-11 flex-col rounded-md border border-border px-3 py-2 hover:bg-muted sm:max-w-[48%]">
            <span className="flex items-center gap-1 text-[12px] font-bold text-muted-foreground">
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              {t.materi.previous}
            </span>
            <span lang="id" className="font-bold text-primary">
              <MateriText text={prev.title} />
            </span>
          </Link>
        )}
        {next ? (
          <Link href={next.href} rel="next" className="flex min-h-11 sm:ml-auto flex-col items-end rounded-md border border-border px-3 py-2 text-right hover:bg-muted sm:max-w-[48%]">
            <span className="flex items-center gap-1 text-[12px] font-bold text-muted-foreground">
              {t.materi.next}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </span>
            <span lang="id" className="font-bold text-primary">
              <MateriText text={next.title} />
            </span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
