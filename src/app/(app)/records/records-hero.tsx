import { Trophy } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { PageTitle } from "@/components/shell/page-title";
import type { ItemRecord, NewestRecord } from "@/core/progress";
import { formatElapsed } from "@/core/services/attempts/elapsed";
import { recordsMessages } from "@/messages/id";

/** The Records header (DESIGN.md › Page patterns › Records; always dark, as the Records Card), in every state of the page. */
export function RecordsHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="rc-hero">
      <Trophy aria-hidden="true" className="rc-trophy" />
      <p className="st-label">Personal bests</p>
      <PageTitle className="mt-1 max-sm:text-[26px]">Records</PageTitle>
      <p lang="id" className="rc-intro">
        {recordsMessages.intro}
      </p>
      {children}
    </header>
  );
}

/** `05:48` with its colons in the accent colour. */
function Time({ seconds }: { seconds: number }) {
  return formatElapsed(seconds)
    .split(":")
    .map((part, i) => (
      <Fragment key={i}>
        {i > 0 && <i>:</i>}
        {part}
      </Fragment>
    ));
}

/** A difference in time as the mockup writes it: "1:12", "0:05". */
const shortTime = (seconds: number) => formatElapsed(seconds).replace(/^0(?=\d:)/, "");

/** The hero's numbers: the newest record and what it beat, how many items have one, and the fastest (left out when `null`). */
export function RecordsStats({
  newest,
  count,
  fastest,
  nameOf,
  dayOf,
}: {
  newest: NewestRecord | null;
  count: number;
  fastest: ItemRecord | null;
  /** "Level 6 · Practice 3". */
  nameOf: (itemId: string) => ReactNode;
  /** When, in Indonesian: "Hari ini", "22 Des 2026". */
  dayOf: (iso: string) => string;
}) {
  return (
    <div className="rc-stats">
      {newest && (
        <div data-slot="newest-record" className="rc-cell">
          <span>Newest record · {nameOf(newest.record.itemId)}</span>
          <b className="rc-big" data-long={newest.record.seconds >= 3600 ? "" : undefined}>
            <Time seconds={newest.record.seconds} />
          </b>
          <span lang="id">
            {newest.previousSeconds === null
              ? recordsMessages.newestFirst(dayOf(newest.record.receivedAt))
              : recordsMessages.newestFaster(dayOf(newest.record.receivedAt), shortTime(newest.previousSeconds - newest.record.seconds))}
          </span>
        </div>
      )}
      <div data-slot="record-count" className="rc-cell">
        <b>{count}</b>
        <span>{count === 1 ? "Item with a record" : "Items with a record"}</span>
      </div>
      {fastest && (
        <div data-slot="fastest-record" className="rc-cell">
          <b>
            <Time seconds={fastest.seconds} />
          </b>
          <span>Fastest (80+) · {nameOf(fastest.itemId)}</span>
        </div>
      )}
    </div>
  );
}
