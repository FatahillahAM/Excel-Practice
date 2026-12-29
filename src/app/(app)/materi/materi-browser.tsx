"use client";

import { ArrowRight, BookOpen, Check, ChevronRight, GraduationCap, Notebook } from "lucide-react";
import Link from "next/link";
import { Suspense, use, useMemo, useRef, useState } from "react";
import { HexNode } from "@/components/levels/hex-node";
import { STATE_LABEL } from "@/components/levels/level-node";
import { MINI_HEX_ICON } from "@/components/levels/mini-hex";
import { MateriText } from "@/components/materi/materi-cards";
import { EmptyBox } from "@/components/pages/empty-box";
import { ChipRow, FilterChip } from "@/components/pages/filter-chips";
import { PageHeader } from "@/components/pages/page-header";
import { SearchField } from "@/components/pages/search-field";
import type { LevelState } from "@/core/progress";
import { materiMessages } from "@/messages/id";
import { filterMateri, type MateriLevel, type ShownLevel } from "./materi-filter";
import type { MateriStatus } from "./materi-status";

/** Function names on a card before "+n". */
const FUNCTIONS_SHOWN = 5;

const topicCount = (count: number) => (count === 1 ? "1 topic" : `${count} topics`);

type StatusPromise = Promise<MateriStatus | null>;

/**
 * The Materi page (9.5; DESIGN.md › Page patterns › Materi): search, level
 * chips and one card per level with all its topics, open at any time (no
 * level gating). The topics come with the page; what depends on the user
 * (`status`: the strip, "Passed" / "Active") streams into its own places, so
 * the list never waits for it, remounts or loses the search. Without it
 * (`null`, a failed read) the list stays as it is.
 */
export function MateriBrowser({ levels, status }: { levels: readonly MateriLevel[]; status: StatusPromise }) {
  const [level, setLevel] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const shown = useMemo(() => filterMateri(levels, { level, query }), [levels, level, query]);
  const total = levels.reduce((sum, entry) => sum + entry.topics.length, 0);

  return (
    <>
      <PageHeader
        title={materiMessages.pageTitle}
        intro={materiMessages.intro}
        art={
          <>
            <HexNode state="passed">
              <BookOpen className="size-5 stroke-[2.6]" />
            </HexNode>
            <HexNode state="active" current>
              <GraduationCap className="size-[26px] stroke-[2.6]" />
            </HexNode>
            <HexNode state="locked">
              <Notebook className="size-5 stroke-[2.6]" />
            </HexNode>
          </>
        }
      >
        <div className="pg-tools" lang="en">
          <SearchField label="Search topics" value={query} onChange={setQuery} inputRef={searchRef} />
          <span className="pg-pill">{`${topicCount(total)} · ${levels.length} levels`}</span>
        </div>
      </PageHeader>
      <Suspense fallback={<div aria-hidden="true" data-slot="materi-strip-skeleton" className="mt-up mt-up-wait" />}>
        <Strip status={status} />
      </Suspense>
      <div lang="en">
        <ChipRow label="Filter by level">
          <FilterChip pressed={level === "all"} onClick={() => setLevel("all")}>
            All
          </FilterChip>
          {levels.map((entry) => (
            <FilterChip key={entry.id} pressed={level === entry.number} count={entry.topics.length} onClick={() => setLevel(entry.number)}>
              {`L${entry.number}`}
            </FilterChip>
          ))}
        </ChipRow>
        <p aria-live="polite" data-slot="materi-count" className="sr-only">
          {topicCount(shown.reduce((sum, entry) => sum + entry.topics.length, 0))}
        </p>
      </div>
      {shown.length === 0 ? (
        <EmptyBox message={materiMessages.noMatch} data-slot="materi-no-match">
          <button
            type="button"
            lang="en"
            onClick={() => {
              setLevel("all");
              setQuery("");
              searchRef.current?.focus();
            }}
            className="pg-link pg-tap"
          >
            Clear filters
          </button>
        </EmptyBox>
      ) : (
        <div className="mt-grid">
          {shown.map((entry) => (
            <LevelCard key={entry.level.id} shown={entry} query={query} status={status} />
          ))}
        </div>
      )}
    </>
  );
}

function Strip({ status }: { status: StatusPromise }) {
  const strip = use(status)?.strip;
  if (!strip) return null;
  return (
    <Link href={strip.href} data-slot="materi-strip" className="mt-up">
      <HexNode state={strip.kind === "next" ? "active" : "passed"}>
        {strip.kind === "next" ? <span className="hx-num">{strip.level}</span> : <Check className="size-[18px] stroke-3" />}
      </HexNode>
      <span className="min-w-0">
        <span lang="en" className="st-label block text-primary">
          {`${strip.kind === "next" ? "Up next" : "Review today"} · Level ${strip.level}`}
        </span>
        <b className="mt-0.5 block text-base leading-[1.4]">
          <MateriText text={strip.title} />
        </b>
        <span className="block text-xs leading-[1.4] font-medium text-muted-foreground">{strip.note}</span>
      </span>
      <span lang="en" className="mt-read">
        Read
        <ArrowRight aria-hidden="true" className="size-4" />
      </span>
    </Link>
  );
}

function LevelCard({ shown: { level, topics, byFunction }, query, status }: { shown: ShownLevel; query: string; status: StatusPromise }) {
  const id = `materi-level-${level.number}`;
  const functions = byFunction ? level.functions : level.functions.slice(0, FUNCTIONS_SHOWN);
  const more = level.functions.length - functions.length;
  return (
    <section aria-labelledby={`${id}-number ${id}`} className="db-card mt-card">
      <header className="mt-head">
        <Suspense fallback={<LevelHex number={level.number} state={null} />}>
          <LiveLevelHex number={level.number} status={status} />
        </Suspense>
        <div className="min-w-0 flex-1">
          <p lang="en" className="st-label">
            <span id={`${id}-number`}>{`Level ${level.number}`}</span>
            <Suspense fallback={null}>
              <LevelStateText number={level.number} status={status} />
            </Suspense>
          </p>
          <h2 id={id} className="mt-0.5 mb-1.5 text-lg leading-[1.2] font-extrabold">
            <MateriText text={level.name} query={query} />
          </h2>
          <p lang="en" className="mt-fns">
            {functions.map((name) => (
              <code key={name}>
                <MateriText text={name} query={byFunction ? query : ""} />
              </code>
            ))}
            {more > 0 && <code>{`+${more}`}</code>}
          </p>
        </div>
        <span lang="en" className="text-xs leading-[1.4] font-medium whitespace-nowrap text-muted-foreground max-sm:hidden">
          {topicCount(level.topics.length)}
        </span>
      </header>
      <ol className="p-1.5">
        {topics.map((topic) => (
          <li key={topic.id}>
            <Link href={topic.href} data-slot="materi-topic" className="mt-topic">
              <span className="mt-no">{topic.number}</span>
              <span className="min-w-0 font-[650]">
                <MateriText text={topic.title} query={query} />
              </span>
              <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The level's mini hex. Its number unless passed: a lock would say its topics are closed, and they never are. */
function LevelHex({ number, state }: { number: number; state: LevelState | null }) {
  return (
    <HexNode state={state === "passed" || state === "active" ? state : "locked"} size="mini">
      {state === "passed" ? <Check className={MINI_HEX_ICON} /> : <span className="hx-num">{number}</span>}
    </HexNode>
  );
}

function LiveLevelHex({ number, status }: { number: number; status: StatusPromise }) {
  return <LevelHex number={number} state={use(status)?.states[number] ?? null} />;
}

function LevelStateText({ number, status }: { number: number; status: StatusPromise }) {
  const state = use(status)?.states[number];
  if (state !== "passed" && state !== "active") return null;
  return (
    <>
      {" · "}
      <span className={state === "active" ? "text-primary" : undefined}>{STATE_LABEL[state]}</span>
    </>
  );
}
