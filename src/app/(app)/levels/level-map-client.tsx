"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LevelNode, type HexNodeData } from "@/components/levels/level-node";
import { Sheet, SheetOverlay, SheetPortal } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { curveLength, mapLayout } from "./level-map-layout";
import { PHONE_QUERY } from "./start-control";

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

/** The phone (coarse pointer below lg, as the Start gating). */
const PHONE = "[@media(pointer:coarse)_and_(max-width:1023px)]";
/** The inline (desktop) panel column; hidden on a phone, where the bottom sheet takes over. */
export const INLINE_CLASS = cn("lm-panel-col flex flex-col gap-2 lg:sticky lg:top-4", `${PHONE}:hidden`);
/** The phone bottom sheet (Sheet / radix Dialog: dialog role, focus trap, scrim, Escape, the rest inert). */
export const SHEET_CLASS =
  "fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col gap-2 overflow-y-auto rounded-t-2xl border-t border-border bg-background p-3 text-foreground shadow-lg outline-none";

export const panelId = (key: string) => `level-panel-${key}`;
const nodeIdBase = (key: string) => `level-node-${key}`;

const CLOSE_BUTTON =
  "ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-bold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return phone;
}

const COLUMNS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/**
 * The interactive part of the Level Map: the nodes (buttons) on a winding
 * road (9.2: 3D hex nodes, `mapLayout`) and the Level Detail Panels the
 * server rendered, one per level. A node's `panel` names the panel it opens
 * (a Test node opens its level's). On a laptop the panel of `defaultOpen`
 * (the active level) is open inline on arrival without moving focus, so
 * Start stays one click away (it slides in after the opener, in CSS);
 * opening a node moves focus to its panel heading, closing (Close or
 * `Escape` anywhere) returns it to the node that opened it. On a phone
 * nothing opens on arrival: a tapped node opens its panel in a bottom sheet
 * (the shell's Sheet), and closing it returns focus to the node. The side
 * track is last in DOM and tab order, drawn beside Level 8.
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
  const phone = usePhone();
  // The node whose panel is open (its trigger: focus goes back to it on close).
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [sheet, setSheet] = useState<string | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  // What to focus after the next render: a heading id, or a node key.
  const pending = useRef<{ heading: string } | { node: string } | null>(null);
  const byKey = new Map(nodes.map((node) => [node.key, node]));
  const panelOf = (key: string | null) => (key === null ? null : (byKey.get(key)?.panel ?? key));
  const openPanel = panelOf(open);
  const sheetPanel = panelOf(sheet);

  useEffect(() => {
    const target = pending.current;
    pending.current = null;
    if (!target) return;
    if ("heading" in target) document.getElementById(target.heading)?.focus();
    else buttons.current.get(target.node)?.focus();
  }, [open]);

  const close = () => {
    if (open === null) return;
    pending.current = { node: open };
    setOpen(null);
  };

  // Escape closes the inline panel wherever focus is (the sheet handles its own).
  useEffect(() => {
    if (open === null || sheet !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      pending.current = { node: open };
      setOpen(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, sheet]);

  const show = (key: string) => {
    if (phone) {
      setSheet(key);
      return;
    }
    const headingId = byKey.get(key)?.headingId;
    if (open === key) {
      // Already open: no re-render, so focus now.
      if (headingId) document.getElementById(headingId)?.focus();
      return;
    }
    if (headingId) pending.current = { heading: headingId };
    setOpen(key);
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

  const sheetNode = sheet !== null ? byKey.get(sheet) : undefined;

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
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-start">
      <nav id="level-path" tabIndex={-1} aria-label="Level path" className="lm-board">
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
                    expanded={(phone ? sheet : open) === entry.key}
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
        {Object.keys(panels).map((key) => (
          <div key={key} id={panelId(key)} hidden={openPanel !== key} data-inline={key} className="flex flex-col gap-2">
            <button type="button" onClick={close} className={CLOSE_BUTTON}>
              <X aria-hidden="true" className="size-4" />
              Close
            </button>
            {/* One copy of a panel at a time: the sheet's while it shows it. */}
            {sheetPanel !== key && panels[key]}
          </div>
        ))}
      </div>
      <Sheet open={sheetNode !== undefined} onOpenChange={(next) => !next && setSheet(null)}>
        {sheetNode && (
          <SheetPortal>
            <SheetOverlay />
            <Dialog.Content
              data-slot="level-sheet"
              data-sheet={sheetNode.panel}
              aria-describedby={undefined}
              className={SHEET_CLASS}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                document.getElementById(sheetNode.headingId)?.focus();
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                buttons.current.get(sheetNode.key)?.focus();
              }}
            >
              <Dialog.Title className="sr-only">{byKey.get(sheetNode.panel)?.name ?? sheetNode.name}</Dialog.Title>
              <Dialog.Close className={CLOSE_BUTTON}>
                <X aria-hidden="true" className="size-4" />
                Close
              </Dialog.Close>
              {panels[sheetNode.panel]}
            </Dialog.Content>
          </SheetPortal>
        )}
      </Sheet>
    </div>
  );
}
