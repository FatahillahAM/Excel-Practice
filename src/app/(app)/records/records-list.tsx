import { Flag, Star } from "lucide-react";
import type { ReactNode } from "react";
import { useMessages } from "#messages";
import { getMessages } from "@/messages/server";
import { HexNode } from "@/components/levels/hex-node";
import { LEVEL_HEX, LevelMiniHex, MINI_HEX_ICON } from "@/components/levels/mini-hex";
import { EmptyBox } from "@/components/pages/empty-box";
import { FINAL_EXAM, levels } from "@/content/levels";
import type { LevelModule } from "@/core/content/level-module";
import { isPassingScore } from "@/core/grading";
import {
  addDays,
  canStart,
  canStartFinalExam,
  fastestRecord,
  finalExamState,
  localDate,
  type ItemRecord,
  type LevelProgress,
  type NewestRecord,
  type StartCheck,
} from "@/core/progress";
import { formatElapsed } from "@/core/services/attempts/elapsed";
import { FALLBACK_ZONE, knownZone } from "@/lib/known-zone";
import { requestNow } from "@/lib/request-now";
import { cn } from "@/lib/utils";
import { SectionFailed } from "../dashboard/section-failed";
import { AttemptLink, StartControl } from "../levels/start-control";
import type { StartLock } from "../levels/start-lock";
import { loadOpenAttempt } from "../open-attempt";
import { loadRecords } from "../progress";
import { RecordsHeader, RecordsStats } from "./records-hero";

const fastestPassing = (list: readonly ItemRecord[]) => fastestRecord(list.filter((record) => isPassingScore(record.score)));

/** The lock notice every Practice again points at. */
const LOCK_ID = "records-lock";

/**
 * Server part of `/records`: the records read, the open attempt (Start lock;
 * a failed read locks too, fail closed: the database would refuse a second
 * attempt anyway), and the
 * failed state.
 */
export async function RecordsList() {
  const [loaded, open, t] = await Promise.all([loadRecords(), loadOpenAttempt(), getMessages()]);
  if (loaded === "failed") {
    return (
      <>
        <RecordsHeader />
        <SectionFailed href="/records" />
      </>
    );
  }
  const startLock: StartLock | undefined =
    open === "failed" ? { reason: t.start.unknownAttempt } : open !== null ? { reason: t.start.blocked, attemptId: open.attempt.id } : undefined;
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
  timeZone = FALLBACK_ZONE,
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
  const t = useMessages();
  if (records.size === 0) {
    return (
      <>
        <RecordsHeader />
        <EmptyBox message={t.records.empty} data-slot="records-empty">
          <a href="/dashboard" className="pg-link pg-tap">
            {t.common.goToDashboard}
          </a>
        </EmptyBox>
      </>
    );
  }

  const zone = knownZone(timeZone);
  const format = new Intl.DateTimeFormat(t.locale, { timeZone: zone, dateStyle: "medium" });
  const dateOf = (iso: string) => format.format(new Date(iso));
  const today = localDate(now, zone);
  const dayOf = (iso: string) => {
    const day = localDate(new Date(iso), zone);
    if (day === today) return t.common.today;
    return day === addDays(today, -1) ? t.common.yesterday : dateOf(iso);
  };
  const nameOf = (itemId: string): string => {
    for (const mod of modules) {
      const item = mod.items.find((candidate) => candidate.id === itemId);
      if (item) return `Level ${mod.number} · ${t.item.of(item)}`;
    }
    return t.finalExam.name;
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
              name={t.item.levelName(mod.name)}
              count={rows.length}
            >
              <ul className="p-1.5">
                {rows.map(({ item, record, check }) => (
                  <Row
                    key={item.id}
                    record={record}
                    name={t.item.of(item)}
                    date={dateOf(record.receivedAt)}
                    best={record === best}
                    test={item.kind === "test"}
                    check={check}
                    again={check.ok && !check.practiceAgain ? t.start.testAgain : t.start.practiceAgain}
                    label={`Level ${mod.number} ${t.item.of(item)}`}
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
          label={t.records.finalExamLabel}
          name={t.finalExam.name}
          count={finalRecord ? 1 : 0}
          dashed={!finalRecord && finalState !== "active"}
        >
          {finalRecord ? (
            <ul className="p-1.5">
              <Row
                record={finalRecord}
                name={t.finalExam.name}
                date={dateOf(finalRecord.receivedAt)}
                check={finalCheck}
                again={t.start.finalExam}
                startLock={startLock}
              />
            </ul>
          ) : (
            <p className="p-4 text-xs leading-[1.4] font-medium text-muted-foreground">{t.records.finalExam[finalState]}</p>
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
  const t = useMessages();
  return (
    <section aria-labelledby={`${id}-label ${id}`} className={cn("db-card", dashed && "border-dashed")}>
      <header className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        {hex}
        <div className="min-w-0 flex-1">
          <p id={`${id}-label`} className="st-label">
            {label}
          </p>
          <h2 id={id} className="text-[15px] font-bold">
            {name}
          </h2>
        </div>
        {count > 0 && <span className="text-xs leading-[1.4] font-medium whitespace-nowrap text-muted-foreground">{t.records.count(count)}</span>}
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
  name: string;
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
  const t = useMessages();
  return (
    <li data-slot="record-row" data-item={record.itemId} data-best={best ? "" : undefined} data-test={test ? "" : undefined} className="rc-row">
      <span className="min-w-0">
        <b className="block text-[13.5px]">
          {name}
          {best && (
            <>
              {" "}
              <Star aria-hidden="true" className="inline size-3 align-[-1px] text-primary" />
              <span className="sr-only">{t.records.fastestInLevel}</span>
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
