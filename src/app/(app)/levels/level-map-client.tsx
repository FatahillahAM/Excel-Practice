"use client";

import { Map as MapIcon, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useMessages } from "#messages";
import { HexNode } from "@/components/levels/hex-node";
import { LevelNode, type HexNodeData } from "@/components/levels/level-node";
import { Sheet, SheetOverlay, SheetPortal } from "@/components/ui/sheet";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { curveLength, mapLayout } from "./level-map-layout";
import { useDragToClose } from "./use-drag-to-close";

/** A Level Map node with what the server worked out for it. */
export interface MapNode extends HexNodeData {
  /** The key of the panel it opens (a Test node opens its level's). */
  panel: string;
  /** The id of the node's panel heading (focus target on open). */
  headingId: string;
  /** The id of the node's reason (locked), for `aria-describedby`. */
  reasonId?: string;
  reason?: string;
}

/**
 * Where the Level Detail Panel shows (DESIGN.md › Level Detail Panel): a
 * column beside the board from 1024 px, a sheet from the right from 640 px,
 * a bottom sheet below. By width only; Start's phone gate (`PHONE_QUERY`) is
 * its own thing.
 */
export type PanelPlacement = "column" | "right" | "bottom";
export const COLUMN_QUERY = "(min-width: 1024px)";
export const RIGHT_SHEET_QUERY = "(min-width: 640px)";

function readPlacement(): PanelPlacement {
  if (window.matchMedia(COLUMN_QUERY).matches) return "column";
  return window.matchMedia(RIGHT_SHEET_QUERY).matches ? "right" : "bottom";
}

function subscribePlacement(onChange: () => void): () => void {
  const queries = [COLUMN_QUERY, RIGHT_SHEET_QUERY].map((query) => window.matchMedia(query));
  for (const query of queries) query.addEventListener?.("change", onChange);
  return () => {
    for (const query of queries) query.removeEventListener?.("change", onChange);
  };
}

/** The column during server render and hydration (the server markup's), then the live width. */
function usePlacement(): PanelPlacement {
  return useSyncExternalStore(subscribePlacement, readPlacement, () => "column");
}

/** DESIGN.md › Motion: the panel opens this long after a node's pop starts. */
export const POP_TO_PANEL_MS = 170;
/** Switching level in the column: the old content slides out this long first. */
export const SWAP_OUT_MS = 140;
/** The column panel's way out before the empty state shows. */
export const PANEL_OUT_MS = 220;
/** A Test node's row is scrolled to once the panel has (nearly) landed. */
const TEST_ROW_DELAY_MS = 300;

/**
 * The column's panel animation (`globals.css` › Level Detail Panel): `in`
 * from empty, `swap` the old content leaving, `items` the new one's rows
 * coming in after a swap, `out` on close.
 */
type ColumnAnim = "in" | "swap" | "items" | "out";

/** The inline (desktop) panel column; below lg the sheets take over. */
export const INLINE_CLASS = "lm-panel-col flex flex-col gap-2 max-lg:hidden lg:sticky lg:top-[calc(var(--header-height)+16px)]";
/** The Level Detail Panel sheets (Sheet / radix Dialog: dialog role, focus trap, scrim, Escape, scroll lock, the rest inert). */
export const SHEET_CLASS: Record<Exclude<PanelPlacement, "column">, string> = {
  right: "lp-sheet fixed inset-y-0 right-0 z-50 flex w-[min(430px,92%)] flex-col overflow-hidden rounded-l-[20px] border-l border-border bg-card text-foreground shadow-lg outline-none",
  bottom:
    "lp-sheet fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[22px] border-t border-border bg-card text-foreground shadow-lg outline-none",
};

export const panelId = (key: string) => `level-panel-${key}`;
const nodeIdBase = (key: string) => `level-node-${key}`;

/** Over the panel head's top right corner (the head keeps room for it). */
const CLOSE_BUTTON =
  "lp-x absolute top-4 right-4 z-[1] grid size-10 place-items-center rounded-[10px] border border-border bg-card text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:size-11";

/** Scrolls a panel's Test row into view (a Test node opened it); CSS highlights it. */
function revealTestRow(container: HTMLElement | null, smooth: boolean) {
  container?.querySelector('[data-slot="test-row"]')?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
}

const COLUMNS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/**
 * The interactive part of the Level Map: the nodes (buttons) on a winding
 * road (9.2: 3D hex nodes, `mapLayout`) and the Level Detail Panels the
 * server rendered, one per level. A node's `panel` names the panel it opens
 * (a Test node opens its level's, its Test row highlighted and scrolled to).
 * Where the panel shows follows the width (`usePlacement`, 9.3): from 1024 px
 * a column beside the board, where the panel of `defaultOpen` (the active
 * level) is open on arrival without moving focus, so Start stays one click
 * away (it slides in after the opener, in CSS), and the empty state shows
 * once it is closed; below, a sheet from the right (640 px up) or the bottom
 * (the shell's Sheet: scrim, scroll lock, focus trapped), nothing open on
 * arrival; the bottom one also closes by dragging its head down (9.8).
 * Opening a node moves focus to its panel heading; closing (Close,
 * `Escape`, the scrim) returns it to the node that opened it.
 * Motion (DESIGN.md › Motion): the panel opens `POP_TO_PANEL_MS` after the
 * node's pop, slides in, its parts staggered; switching level in the column
 * swaps the content out first; closing slides it out. Reduced motion (OS or
 * the Settings switch): no delay, no slide, it just appears. The side track
 * is last in DOM and tab order, drawn beside Level 8.
 */
export function LevelMapClient({
  nodes,
  panels,
  defaultOpen,
}: {
  nodes: readonly MapNode[];
  panels: Readonly<Record<string, ReactNode>>;
  defaultOpen: string | null;
}) {
  const t = useMessages();
  const placement = usePlacement();
  const full = useMotionPreference() === "full";
  // The column: the node whose panel is open (its trigger: focus goes back to it on close) and its animation.
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [anim, setAnim] = useState<ColumnAnim | null>(null);
  // The sheets: the node whose panel is open, and the one shown (kept while the sheet slides out).
  const [sheet, setSheet] = useState<string | null>(null);
  const [sheetShown, setSheetShown] = useState<string | null>(null);
  // Back to the column (window widened): a sheet's panel carries on there.
  const [seenPlacement, setSeenPlacement] = useState(placement);
  if (seenPlacement !== placement) {
    setSeenPlacement(placement);
    setAnim(null);
    if (placement === "column") {
      if (sheet !== null) setOpen(sheet);
      setSheet(null);
      setSheetShown(null);
    }
  }
  const dragToClose = useDragToClose(() => setSheet(null), full);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  // What to focus after `open` changes: a heading id, and the panel whose Test row to show.
  const pending = useRef<{ heading: string; testRowOf: string | null } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const revealTimer = useRef<number | undefined>(undefined);
  const byKey = new Map(nodes.map((node) => [node.key, node]));
  const panelOf = (key: string | null) => (key === null ? null : (byKey.get(key)?.panel ?? key));
  const openPanel = panelOf(open);
  const sheetNode = sheetShown !== null ? byKey.get(sheetShown) : undefined;
  // The latest state for timers and listeners set up in an earlier render.
  const live = useRef({ open, anim, placement, full });
  useEffect(() => {
    live.current = { open, anim, placement, full };
  });

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(revealTimer.current);
    },
    [],
  );

  const reveal = (panel: string) => {
    window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(
      () => revealTestRow(document.getElementById(panelId(panel)), live.current.full),
      live.current.full ? TEST_ROW_DELAY_MS : 0,
    );
  };

  useEffect(() => {
    const target = pending.current;
    pending.current = null;
    if (!target) return;
    document.getElementById(target.heading)?.focus();
    if (target.testRowOf !== null) reveal(target.testRowOf);
  }, [open]);

  const close = () => {
    const { open: current, anim: now, full: animate } = live.current;
    if (current === null || now === "out") return;
    window.clearTimeout(timer.current);
    buttons.current.get(current)?.focus();
    if (!animate) {
      setOpen(null);
      setAnim(null);
      return;
    }
    setAnim("out");
    timer.current = window.setTimeout(() => {
      setOpen(null);
      setAnim(null);
    }, PANEL_OUT_MS);
  };

  // Escape closes the column's panel wherever focus is (the sheets handle their own).
  useEffect(() => {
    if (open === null || placement !== "column") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, placement]);

  const show = (key: string) => {
    const node = byKey.get(key);
    if (!node) return;
    window.clearTimeout(timer.current);
    const testRowOf = node.kind === "test" ? node.panel : null;
    // Opens `key` and moves focus to its heading: now when it is already the open one (no render to wait for).
    const land = () => {
      if (live.current.open === key) {
        document.getElementById(node.headingId)?.focus();
        if (testRowOf !== null) reveal(testRowOf);
        return;
      }
      pending.current = { heading: node.headingId, testRowOf };
      setOpen(key);
    };
    const run = () => {
      const { open: current, anim: now, placement: where, full: animate } = live.current;
      if (where !== "column") {
        setSheet(key);
        setSheetShown(key);
        return;
      }
      const showing = current !== null && now !== "out" ? panelOf(current) : null;
      if (showing === node.panel) {
        // The same panel (a level and its Test): no new entrance.
        if (now === "swap") setAnim("items");
        land();
        return;
      }
      if (showing !== null && animate) {
        // Switching level: the old content leaves to the left, then the new rows come in.
        setAnim("swap");
        timer.current = window.setTimeout(() => {
          land();
          setAnim("items");
        }, SWAP_OUT_MS);
        return;
      }
      // From empty, or the same node again while it slides out (then the panel is still there to focus).
      land();
      setAnim(animate ? "in" : null);
    };
    if (live.current.full) timer.current = window.setTimeout(run, POP_TO_PANEL_MS);
    else run();
  };

  const { main, side, layout } = useMemo(() => {
    const main = nodes.filter((node) => node.kind !== "side");
    const side = nodes.find((node) => node.kind === "side");
    const reached = main.findLastIndex((node) => node.hex === "passed" || node.current);
    const sideAfter = main.findIndex((node) => node.kind === "level" && node.number === 8);
    const layout = mapLayout(
      main.map((node) => node.kind as Exclude<MapNode["kind"], "side">),
      reached,
      side && sideAfter >= 0 ? sideAfter : undefined,
    );
    return { main, side, layout };
  }, [nodes]);
  const placed = [
    ...main.map((node, index) => ({ node, point: layout.points[index] })),
    ...(side && layout.side ? [{ node: side, point: layout.side }] : []),
  ];

  // The done trail's on-screen length (`--done-len`) for its draw-in; re-measured when the path resizes.
  const inner = useRef<HTMLDivElement>(null);
  const donePoints = layout.donePoints;
  useEffect(() => {
    const element = inner.current;
    if (!element || donePoints.length < 2) return;
    const update = () => {
      const k = Number.parseFloat(getComputedStyle(element).getPropertyValue("--k")) || 1;
      element.style.setProperty("--done-len", String(Math.ceil(curveLength(donePoints, element.clientWidth / 100, k))));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [donePoints]);

  return (
    // Clipped sideways from lg (up to the page padding): the column's panel slides in from 48 px right of its place.
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-start lg:overflow-x-clip lg:[overflow-clip-margin:2rem]">
      <nav id="level-path" tabIndex={-1} aria-label={t.levels.path} className="lm-board">
        <div aria-hidden="true" className="lm-cols">
          {COLUMNS.map((column) => (
            <span key={column}>{column}</span>
          ))}
        </div>
        <div className="lm-path">
          <div ref={inner} className="lm-path-inner" style={{ "--h": layout.height } as CSSProperties}>
            <svg aria-hidden="true" className="lm-road" viewBox={`0 0 100 ${layout.height}`} preserveAspectRatio="none">
              <path className="lm-road-side" d={layout.road} vectorEffect="non-scaling-stroke" />
              <path className="lm-road-top" d={layout.road} vectorEffect="non-scaling-stroke" />
              <path className="lm-road-dots" d={layout.road} vectorEffect="non-scaling-stroke" />
              {layout.done && (
                <>
                  <path data-road="done" className="lm-done-side" d={layout.done} vectorEffect="non-scaling-stroke" />
                  <path data-road="done" className="lm-done" d={layout.done} vectorEffect="non-scaling-stroke" />
                </>
              )}
              {layout.spur && <path className="lm-spur" d={layout.spur} vectorEffect="non-scaling-stroke" />}
            </svg>
            <ol className="lm-nodes">
              {placed.map(({ node: entry, point }, index) => (
                <li
                  key={entry.key}
                  data-state={entry.state}
                  data-kind={entry.kind}
                  data-slot={entry.kind === "side" ? "side-track" : undefined}
                  className="lm-node"
                  style={{ "--x": point.x, "--y": point.y, "--i": index } as CSSProperties}
                >
                  <LevelNode
                    node={entry}
                    idBase={nodeIdBase(entry.key)}
                    describedBy={entry.reasonId}
                    expanded={placement === "column" ? open === entry.key && anim !== "out" : sheet === entry.key}
                    controls={panelId(entry.panel)}
                    onOpen={() => show(entry.key)}
                    labelSide={point.side}
                    buttonRef={(element) => {
                      if (element) buttons.current.set(entry.key, element);
                      else buttons.current.delete(entry.key);
                    }}
                  />
                  {entry.reasonId && (
                    <span id={entry.reasonId} className="sr-only">
                      {entry.reason}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </nav>
      <div className={INLINE_CLASS}>
        <div data-slot="panel-empty" hidden={openPanel !== null} className="lp-empty">
          <HexNode state="locked" className="lp-empty-hex">
            <MapIcon className="size-[22px] stroke-[2.4]" />
          </HexNode>
          <b className="text-foreground">{t.levels.noneSelected}</b>
          <span>{t.levels.noneSelectedHint}</span>
        </div>
        {Object.keys(panels).map((key) => {
          const shown = openPanel === key;
          return (
            <div
              key={key}
              id={placement === "column" ? panelId(key) : undefined}
              hidden={!shown}
              data-inline={key}
              data-anim={shown ? (anim ?? undefined) : undefined}
              data-focus-row={shown && byKey.get(open!)?.kind === "test" ? "test" : undefined}
              className="lp-frame"
            >
              <button type="button" onClick={close} aria-label={t.levels.closePanel} className={CLOSE_BUTTON}>
                <X aria-hidden="true" className="size-[18px]" />
              </button>
              {/* One copy of a panel at a time: the sheet's while it shows it. */}
              {(placement === "column" || sheetNode?.panel !== key) && panels[key]}
            </div>
          );
        })}
      </div>
      <Sheet open={sheet !== null && placement !== "column"} onOpenChange={(next) => !next && setSheet(null)}>
        {sheetNode && placement !== "column" && (
          <SheetPortal>
            <SheetOverlay className="lp-scrim" />
            <Dialog.Content
              id={panelId(sheetNode.panel)}
              data-slot="level-sheet"
              data-side={placement}
              data-sheet={sheetNode.panel}
              data-focus-row={sheetNode.kind === "test" ? "test" : undefined}
              aria-describedby={undefined}
              className={SHEET_CLASS[placement]}
              {...(placement === "bottom" ? dragToClose : undefined)}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                document.getElementById(sheetNode.headingId)?.focus();
                if (sheetNode.kind === "test") reveal(sheetNode.panel);
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                buttons.current.get(sheetNode.key)?.focus();
              }}
            >
              {placement === "bottom" && <span aria-hidden="true" className="lp-grab" />}
              <Dialog.Title className="sr-only">{byKey.get(sheetNode.panel)?.name ?? sheetNode.name}</Dialog.Title>
              <div className="lp-frame">
                <Dialog.Close aria-label={t.levels.closePanel} className={CLOSE_BUTTON}>
                  <X aria-hidden="true" className="size-[18px]" />
                </Dialog.Close>
                {panels[sheetNode.panel]}
              </div>
            </Dialog.Content>
          </SheetPortal>
        )}
      </Sheet>
    </div>
  );
}
