"use client";

import { ChevronDown, Keyboard, Lightbulb } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { HexNode } from "@/components/levels/hex-node";
import { Keys } from "@/components/materi/materi-cards";
import { EmptyBox } from "@/components/pages/empty-box";
import { ChipRow, FilterChip } from "@/components/pages/filter-chips";
import { PageHeader } from "@/components/pages/page-header";
import { SearchField } from "@/components/pages/search-field";
import { filterTips, tipGroups, tipShortcuts, type CollectedTip, type TipFilter } from "@/core/progress";
import { tipsMessages } from "@/messages/id";
import { TipCard, tipGroupLabel } from "./tip-card";

/** Cards shown at first, and added by each "Show more tips". */
export const TIPS_STEP = 24;

const NO_FILTER: TipFilter = { level: "all", shortcut: null, query: "" };

const tipCount = (count: number) => (count === 1 ? "1 tip" : `${count} tips`);

/** The header card of /tips, in every state of the page; `children` is the search row. */
export function TipsHeader({ children }: { children?: ReactNode }) {
  return (
    <PageHeader
      title="Tips & Tricks"
      intro={tipsMessages.intro}
      art={
        <>
          <HexNode state="passed">
            <Lightbulb className="size-5 stroke-[2.6]" />
          </HexNode>
          <HexNode state="active">
            <Keyboard className="size-[26px] stroke-[2.6]" />
          </HexNode>
        </>
      }
    >
      {children}
    </PageHeader>
  );
}

/**
 * Client part of `/tips` (9.5; DESIGN.md › Page patterns › Tips & Tricks):
 * search, level chips and one shortcut at a time over all collected Tips
 * (they combine), shown `TIPS_STEP` at a time; any other filter starts from
 * the first ones again. `featured` is the Tip of the day.
 */
export function TipsCollectionView({ tips, featured }: { tips: readonly CollectedTip[]; featured: ReactNode }) {
  const [filter, setFilter] = useState(NO_FILTER);
  const [limit, setLimit] = useState(TIPS_STEP);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const groups = useMemo(() => tipGroups(tips), [tips]);
  const shortcuts = useMemo(() => tipShortcuts(tips), [tips]);
  const found = useMemo(() => filterTips(tips, filter), [tips, filter]);
  const levels = groups.filter(({ group }) => group !== "final").length;

  const change = (next: Partial<TipFilter>) => {
    setFilter((current) => ({ ...current, ...next }));
    setLimit(TIPS_STEP);
  };

  return (
    <>
      <TipsHeader>
        <div className="pg-tools">
          <SearchField label="Search tips" value={filter.query} onChange={(query) => change({ query })} inputRef={searchRef} />
          <span className="pg-pill">
            {tipCount(tips.length)}
            {levels > 0 && ` · ${levels === 1 ? "1 level" : `${levels} levels`}`}
          </span>
        </div>
      </TipsHeader>
      {featured}
      <div className="flex min-w-0 flex-col gap-2.5">
        <ChipRow label="Filter by level">
          <FilterChip pressed={filter.level === "all"} onClick={() => change({ level: "all" })}>
            All levels
          </FilterChip>
          {groups.map(({ group, count }) => (
            <FilterChip key={group} pressed={filter.level === group} count={count} onClick={() => change({ level: group })}>
              <span lang={group === "final" ? "id" : undefined}>{tipGroupLabel(group)}</span>
            </FilterChip>
          ))}
        </ChipRow>
        {shortcuts.length > 0 && (
          <ChipRow label="Filter by shortcut">
            <span aria-hidden="true" className="st-label self-center">
              Shortcuts
            </span>
            {shortcuts.map((shortcut) => {
              const pressed = filter.shortcut === shortcut;
              return (
                <button key={shortcut} type="button" aria-pressed={pressed} onClick={() => change({ shortcut: pressed ? null : shortcut })} className="tp-key pg-tap">
                  <Keys shortcut={shortcut} className="px-[5px] font-semibold" />
                </button>
              );
            })}
          </ChipRow>
        )}
      </div>
      <p aria-live="polite" data-slot="tips-count" className="-mt-2 text-xs leading-[1.4] font-medium text-muted-foreground">
        {tipCount(found.length)}
      </p>
      {found.length === 0 ? (
        <EmptyBox
          message={tipsMessages.noMatch(filter.level === "all" ? null : tipGroupLabel(filter.level), filter.shortcut, filter.query)}
          data-slot="tips-no-match"
        >
          <button
            type="button"
            onClick={() => {
              change(NO_FILTER);
              searchRef.current?.focus();
            }}
            className="pg-link pg-tap"
          >
            Clear filters
          </button>
        </EmptyBox>
      ) : (
        <>
          <h2 className="sr-only">All tips</h2>
          <ul ref={gridRef} data-slot="tips-grid" className="tp-grid">
            {found.slice(0, limit).map((entry) => (
              <li key={entry.tip.id} className="min-w-0">
                <TipCard entry={entry} />
              </li>
            ))}
          </ul>
          {found.length > limit && (
            <button
              type="button"
              onClick={(event) => {
                // The first new card takes the focus: the button moves down or leaves, and the new Tips start there.
                flushSync(() => setLimit(limit + TIPS_STEP));
                gridRef.current?.children[limit]?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: event.detail > 0 });
              }}
              className="tp-more"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
              Show more tips
            </button>
          )}
        </>
      )}
    </>
  );
}
