import { Fragment } from "react";
import { reasonSegments, richSegments, type RichSegment } from "@/core/content/rich-text";

/** The inline code style of Excel terms (as Materi's). */
export const RICH_CODE = "rounded-[4px] bg-muted px-1 py-px font-mono text-[0.9em] [overflow-wrap:anywhere]";

function Segments({ segments }: { segments: RichSegment[] }) {
  return (
    <>
      {segments.map((segment, i) =>
        segment.kind === "text" ? (
          <Fragment key={i}>{segment.value}</Fragment>
        ) : (
          <code key={i} lang="en" className={RICH_CODE}>
            {segment.value}
          </code>
        ),
      )}
    </>
  );
}

/** Hint or Tip text: `` `SUMIFS` `` as `<code lang="en">SUMIFS</code>`, the rest as text (never raw HTML). */
export function RichText({ text }: { text: string }) {
  return <Segments segments={richSegments(text)} />;
}

/** A reason (or text stored without markup): its cells, functions and error values as `<code lang="en">`. */
export function ReasonText({ text }: { text: string }) {
  return <Segments segments={reasonSegments(text)} />;
}
