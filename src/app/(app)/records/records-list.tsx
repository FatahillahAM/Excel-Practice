import { Flag, Star } from "lucide-react";
import type { ReactNode } from "react";
import { HexNode } from "@/components/levels/hex-node";
import { LEVEL_HEX, LevelMiniHex, MINI_HEX_ICON } from "@/components/levels/mini-hex";
import { EmptyBox } from "@/components/pages/empty-box";
import { FINAL_EXAM, levels } from "@/content/levels";
import { itemLabel, type LevelModule } from "@/core/content/level-module";
import { isPassingScore } from "@/core/grading";
import {
  addDays,
  canStart,
  canStartFinalExam,
  fastestRecord,
  FINAL_EXAM_NAME,
  finalExamState,
  localDate,
  type ItemRecord,
  type LevelProgress,
  type NewestRecord,
  type StartCheck,
} from "@/core/progress";
import { formatElapsed } from "@/core/services/attempts/elapsed";
import { requestNow } from "@/lib/request-now";
import { cn } from "@/lib/utils";
import { recordsMessages, shellMessages } from "@/messages/id";
import { SectionFailed } from "../dashboard/section-failed";
import { AttemptLink, StartControl } from "../levels/start-control";
import { BLOCKED_MESSAGE, type StartLock } from "../levels/start-lock";
import { loadOpenAttempt } from "../open-attempt";
import { loadRecords, RECORDS_FALLBACK_ZONE } from "../progress";
import { RecordsHeader, RecordsStats } from "./records-hero";

/** Start lock when the open-attempt read failed: fail closed (the database would refuse a second attempt anyway). */
export const OPEN_ATTEMPT_UNKNOWN = "Couldn't check for an attempt in progress. Reload the page to try again.";

const fastestPassing = (list: readonly ItemRecord[]) => fastestRecord(list.filter((record) => isPassingScore(record.score)));

/** The lock notice every Practice again points at. */
const LOCK_ID = "records-lock";

/** `zone`, or the History zone for one this server does not know. */
function knownZone(zone: string): string {
  try {
    new Intl.DateTimeFormat("id-ID", { timeZone: zone });
    return zone;
  } catch {
    return RECORDS_FALLBACK_ZONE;
  }
}

/**
 * Server part of `/records`: the records read, the open attempt (Start lock;
 * a failed read locks with `OPEN_ATTEMPT_UNKNOWN`, fail closed), and the
 * failed state.
 */
export async function RecordsList() {
  const [loaded, open] = await Promise.all([loadRecords(), loadOpenAttempt()]);
  if (loaded === "failed") {
    return (
      <>
        <RecordsHeader />
        <SectionFailed href="/records" />
      </>
    );
  }
  const startLock: StartLock | undefined =
    open === "failed" ? { reason: OPEN_ATTEMPT_UNKNOWN } : open !== null ? { reason: BLOCKED_MESSAGE, attemptId: open.attempt.id } : undefined;
  return <RecordsView {...loaded} modules={levels} startLock={startLock} now={requestNow()} />;
}

/**
 * Records (CAP-11, 9.5; DESIGN.md › Page patterns › Records): the hero's
 * numbers, then one card per level with a record, the highest level first,
 * its rows in curriculum order (Practice 1–5, then the Test), and the Ujian
 * Akhir last (R6). A row is the item's best time with that attempt's score
 * and date; the star marks the fastest passing one of its level. Practice again goes
 * through the same Start (`canStart`); a refused item has no button, and
 * while Start is locked one notice says why for all of them. "Fastest" and
 * the star only look at passing scores; the records themselves count any score.
 */
export function RecordsView({
  records,
  newest,
  progress,
  modules,
  startLock,
  now,
  timeZone = RECORDS_FALLBACK_ZONE,
  finalExamUnderConstruction = FINAL_EXAM.underConstruction,
}: {
  records: ReadonlyMap<string, ItemRecord>;
  newest: NewestRecord | null;
  progress: readonly LevelProgress[];
  modules: readonly LevelModule[];
  startLock?: StartLock;
  /** The server's clock, for "Hari ini" and "Kemarin". */
  now: Date;
  /** The profile's zone for the dates (fallback Asia/Jakarta). */
  timeZone?: string;
  /** The Ujian Akhir's Under Construction flag (the registry's by default). */
  finalExamUnderConstruction?: boolean;
}) {
  if (records.size === 0) {
    return (
      <>
        <RecordsHeader />
        <EmptyBox message={shellMessages.recordsEmpty} data-slot="records-empty">
          <a href="/dashboard" className="pg-link pg-tap">
            Go to Dashboard
          </a>
        </EmptyBox>
      </>
    );
  }

  const zone = knownZone(timeZone);
  const format = new Intl.DateTimeFormat("id-ID", { timeZone: zone, dateStyle: "medium" });
  const dateOf = (iso: string) => format.format(new Date(iso));
  const today = localDate(now, zone);
  const dayOf = (iso: string) => {
    const day = localDate(new Date(iso), zone);
    if (day === today) return recordsMessages.today;
    return day === addDays(today, -1) ? recordsMessages.yesterday : dateOf(iso);
  };
  const nameOf = (itemId: string): ReactNode => {
    for (const mod of modules) {
      const item = mod.items.find((candidate) => candidate.id === itemId);
      if (item) return `Level ${mod.number} · ${itemLabel(item)}`;
    }
    return <span lang="id">{FINAL_EXAM_NAME}</span>;
  };

  const groups = modules
    .map((mod) => ({
      mod,
      level: progress.find((entry) => entry.number === mod.number),
      rows: mod.items.flatMap((item) => {
        const record = records.get(item.id);
        return record ? [{ item, record, check: canStart(progress, modules, item.id) }] : [];
      }),
    }))
    .filter((group) => group.rows.length > 0)
    .reverse();
  const finalRecord = records.get(FINAL_EXAM.itemId);
  const finalCheck = canStartFinalExam(progress, finalExamUnderConstruction);
  const finalState = finalExamState(progress, finalExamUnderConstruction);
  const startable = groups.some((group) => group.rows.some((row) => row.check.ok)) || (finalRecord !== undefined && finalCheck.ok);

  return (
    <>
      <RecordsHeader>
        <RecordsStats
          newest={newest}
          count={records.size}
          fastest={fastestPassing([...records.values()])}
          nameOf={nameOf}
          dayOf={dayOf}
        />
      </RecordsHeader>
      {startLock && startable && (
        <p id={LOCK_ID} className="rc-lock">
          {startLock.reason}
          {startLock.attemptId && (
            <>
              {" "}
              <AttemptLink attemptId={startLock.attemptId} />
            </>
          )}
        </p>
      )}
      <div className="rc-grid">
        {groups.map(({ mod, level, rows }) => {
          const best = rows.length > 1 ? fastestPassing(rows.map((row) => row.record)) : null;
          return (
            <Card
              key={mod.number}
              id={`records-level-${mod.number}`}
              hex={level && <LevelMiniHex level={level} />}
              label={`Level ${mod.number}`}
              name={mod.name}
              count={rows.length}
            >
              <ul className="p-1.5">
                {rows.map(({ item, record, check }) => (
                  <Row
                    key={item.id}
                    record={record}
                    name={itemLabel(item)}
                    date={dateOf(record.receivedAt)}
                    best={record === best}
                    test={item.kind === "test"}
                    check={check}
                    again={check.ok && !check.practiceAgain ? "Try the Test again" : "Practice again"}
                    label={`Level ${mod.number} ${itemLabel(item)}`}
                    startLock={startLock}
                  />
                ))}
              </ul>
            </Card>
          );
        })}
        <Card
          id="records-final-exam"
          hex={
            <HexNode state={LEVEL_HEX[finalState]} size="mini" final>
              <Flag className={MINI_HEX_ICON} />
            </HexNode>
          }
          label="Final exam"
          name={FINAL_EXAM_NAME}
          count={finalRecord ? 1 : 0}
          dashed={!finalRecord && finalState !== "active"}
        >
          {finalRecord ? (
            <ul className="p-1.5">
              <Row
                record={finalRecord}
                name={<span lang="id">{FINAL_EXAM_NAME}</span>}
                date={dateOf(finalRecord.receivedAt)}
                check={finalCheck}
                again={`Start ${FINAL_EXAM_NAME}`}
                startLock={startLock}
              />
            </ul>
          ) : (
            <p lang="id" className="p-4 text-xs leading-[1.4] font-medium text-muted-foreground">
              {recordsMessages.finalExam[finalState]}
            </p>
          )}
        </Card>
      </div>
    </>
  );
}

function Card({
  id,
  hex,
  label,
  name,
  count,
  dashed = false,
  children,
}: {
  id: string;
  hex: ReactNode;
  label: string;
  name: string;
  count: number;
  dashed?: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-label ${id}`} className={cn("db-card", dashed && "border-dashed")}>
      <header className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        {hex}
        <div className="min-w-0 flex-1">
          <p id={`${id}-label`} className="st-label">
            {label}
          </p>
          <h2 id={id} lang="id" className="text-[15px] font-bold">
            {name}
          </h2>
        </div>
        {count > 0 && <span className="text-xs leading-[1.4] font-medium whitespace-nowrap text-muted-foreground">{count === 1 ? "1 record" : `${count} records`}</span>}
      </header>
      {children}
    </section>
  );
}

function Row({
  record,
  name,
  date,
  best = false,
  test = false,
  check,
  again,
  label,
  startLock,
}: {
  record: ItemRecord;
  name: ReactNode;
  date: string;
  /** The best time of its level. */
  best?: boolean;
  test?: boolean;
  check: StartCheck;
  /** The Start's name, and the item it is for. */
  again: string;
  label?: string;
  startLock?: StartLock;
}) {
  return (
    <li data-slot="record-row" data-item={record.itemId} data-best={best ? "" : undefined} data-test={test ? "" : undefined} className="rc-row">
      <span className="min-w-0">
        <b className="block text-[13.5px]">
          {name}
          {best && (
            <>
              {" "}
              <Star aria-hidden="true" className="inline size-3 align-[-1px] text-primary" />
              <span className="sr-only">Fastest in this level (80+)</span>
            </>
          )}
        </b>
        <span className="block text-[11.5px] text-muted-foreground">
          <span data-slot="record-score">{`${record.score}/100`}</span> · <span data-slot="record-date">{date}</span>
        </span>
      </span>
      <span data-slot="record-time" className="rc-time">
        {formatElapsed(record.seconds)}
      </span>
      {check.ok && (
        <StartControl itemId={record.itemId} label={label} variant="icon" text={again} lock={startLock} reasonId={startLock ? LOCK_ID : undefined} />
      )}
    </li>
  );
}

export function RecordsSkeleton() {
  return (
    <>
      <RecordsHeader>
        <div aria-hidden="true" className="rc-stats">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rc-cell min-h-24 sm:min-h-[131px]" />
          ))}
        </div>
      </RecordsHeader>
      <div aria-hidden="true" data-slot="records-skeleton" className="rc-grid">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[416px] rounded-lg bg-muted" />
        ))}
      </div>
    </>
  );
}
