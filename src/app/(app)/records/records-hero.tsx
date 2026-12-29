import { Trophy } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { useMessages } from "#messages";
import { PageTitle } from "@/components/shell/page-title";
import type { ItemRecord, NewestRecord } from "@/core/progress";
import { formatElapsed } from "@/core/services/attempts/elapsed";

/** The Records header (DESIGN.md › Page patterns › Records; always dark, as the Records Card), in every state of the page. */
export function RecordsHeader({ children }: { children?: ReactNode }) {
  const t = useMessages();
  return (
    <header className="rc-hero">
      <Trophy aria-hidden="true" className="rc-trophy" />
      <p className="st-label">{t.records.eyebrow}</p>
      <PageTitle className="mt-1 max-sm:text-[26px]">{t.nav.records}</PageTitle>
      <p className="rc-intro">{t.records.intro}</p>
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
  /** "Level 6 · Latihan 3". */
  nameOf: (itemId: string) => string;
  /** When: "Hari ini", "22 Des 2026". */
  dayOf: (iso: string) => string;
}) {
  const t = useMessages();
  return (
    <div className="rc-stats">
      {newest && (
        <div data-slot="newest-record" className="rc-cell">
          <span>{t.records.newest} · {nameOf(newest.record.itemId)}</span>
          <b className="rc-big" data-long={newest.record.seconds >= 3600 ? "" : undefined}>
            <Time seconds={newest.record.seconds} />
          </b>
          <span>
            {newest.previousSeconds === null
              ? t.records.newestFirst(dayOf(newest.record.receivedAt))
              : t.records.newestFaster(dayOf(newest.record.receivedAt), shortTime(newest.previousSeconds - newest.record.seconds))}
          </span>
        </div>
      )}
      <div data-slot="record-count" className="rc-cell">
        <b>{count}</b>
        <span>{t.records.itemsWithRecord(count)}</span>
      </div>
      {fastest && (
        <div data-slot="fastest-record" className="rc-cell">
          <b>
            <Time seconds={fastest.seconds} />
          </b>
          <span>{t.records.fastest} · {nameOf(fastest.itemId)}</span>
        </div>
      )}
    </div>
  );
}
