import { Check, Construction, Flag, Flame, Lock, Trophy } from "lucide-react";
import type { MouseEvent, PointerEvent, Ref } from "react";
import type { LevelState } from "@/core/progress";
import { cn } from "@/lib/utils";
import { HexNode, type HexState } from "./hex-node";

/**
 * Level Node (EXPERIENCE.md › Level Node): the Dashboard's Level Path row
 * (`LevelNodeRow`: state icon, "Level N", the Indonesian name, the state
 * label) and the Level Map's 3D hex node (`LevelNode`, 9.2: a button named
 * by its visible spans (`aria-labelledby`), `aria-current="step"` when
 * active and the locked reason in `aria-describedby`).
 */

export const STATE_LABEL: Record<LevelState, string> = {
  passed: "Passed",
  active: "Active",
  locked: "Locked",
  under_construction: "Under Construction",
};

export const STATE_ICON = { passed: Check, active: Flame, locked: Lock, under_construction: Construction } as const;

const LABEL = "font-mono text-[10.5px] leading-[1.2] font-bold tracking-[0.1em] uppercase";

export interface LevelNodeData {
  /** Unique per node: "1"…"9", "final", "side". */
  key: string;
  /** The curriculum number; `null` for Ujian Akhir and the side track. */
  number: number | null;
  name: string;
  state: LevelState;
  /** Ujian Akhir shows a flag instead of the state icon. */
  final?: boolean;
  /** A visible caption under the row, part of the node's name (the active node's "x/5 practices done"). */
  detail?: string;
  /** Replaces the state label (the Ujian Akhir's "Lulus" once reached, 7.5); Indonesian. */
  stateLabel?: string;
}

/** The visible row; `idBase` gives its spans ids for `aria-labelledby`. */
export function LevelNodeRow({ node, idBase }: { node: LevelNodeData; idBase?: string }) {
  const Icon = node.final ? Flag : STATE_ICON[node.state];
  const muted = node.state === "locked" || node.state === "under_construction";
  const id = (part: string) => (idBase ? `${idBase}-${part}` : undefined);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Icon aria-hidden="true" className={cn("size-4 shrink-0", !muted && "text-primary")} />
      <span className="min-w-0 flex-1 truncate">
        {node.number !== null && (
          <>
            <span id={id("number")} className="font-bold">
              Level {node.number}
            </span>{" "}
          </>
        )}
        <span id={id("name")} lang="id" className={cn(node.number === null && "font-bold")}>
          {node.name}
        </span>
      </span>
      <span id={id("state")} lang={node.stateLabel !== undefined ? "id" : undefined} className={cn(LABEL, "shrink-0", node.stateLabel !== undefined && "text-primary")}>
        {node.stateLabel ?? STATE_LABEL[node.state]}
      </span>
    </div>
  );
}

/** A Level Map node's place on the path: a level, its Test, the Ujian Akhir, or the side track. */
export type MapNodeKind = "level" | "test" | "final" | "side";

/** Which side of the hex its label sits on (DESIGN.md › Hex node › Labels). */
export type LabelSide = "l" | "r" | "b";

/** A Level Map node: the row's data plus how its hex looks. */
export interface HexNodeData extends LevelNodeData {
  kind: MapNodeKind;
  /** The top face (DESIGN.md › Hex node › States). */
  hex: HexState;
  /** The next thing to do: glow + pulse rings and the callout above. */
  current?: boolean;
  /** The bobbing callout above the current node (decorative; the panel says the same). */
  callout?: string;
  /** A Test node's status line ("Passed · 96", "Ready", "2 to go", "Locked"), in place of the state label. */
  caption?: string;
  /** The Ujian Akhir's passes in a row, as five dots under its counter. */
  counter?: number;
}

const HEX_ICON = "size-[calc(var(--s)*0.34)] stroke-[2.6]";

/** What the top face holds: a check, the level number, a trophy, a flag, a lock or the construction sign. */
function HexContent({ node }: { node: HexNodeData }) {
  if (node.kind === "final") return <Flag className={HEX_ICON} />;
  if (node.kind === "test") return <Trophy className={HEX_ICON} />;
  if (node.hex === "uc") return <Construction className={HEX_ICON} />;
  if (node.hex === "passed") return <Check className={HEX_ICON} />;
  if (node.hex === "locked") return <Lock className={HEX_ICON} />;
  return <span className="hx-num">{node.number}</span>;
}

const CAP_ICON = "size-3 shrink-0";

/** The status line under the name: icon + state, or the active node's progress. */
function Caption({ node, id }: { node: HexNodeData; id: (part: string) => string }) {
  if (node.caption !== undefined) {
    return (
      <span className="lm-cap">
        <span id={id("state")}>{node.caption}</span>
      </span>
    );
  }
  const label = STATE_LABEL[node.state];
  if (node.state === "active") {
    return (
      <>
        {node.stateLabel !== undefined ? (
          <span className="lm-cap">
            <span id={id("state")} lang="id" className="lm-tag">
              {node.stateLabel}
            </span>
          </span>
        ) : (
          <span id={id("state")} className="sr-only">
            {label}
          </span>
        )}
        {node.detail && (
          <span id={id("detail")} className="lm-cap" data-tone="current">
            {node.detail}
          </span>
        )}
        {node.counter !== undefined && (
          <span className="lm-counter" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((index) => (
              <i key={index} data-on={index < node.counter! ? "" : undefined} />
            ))}
          </span>
        )}
      </>
    );
  }
  const Icon = STATE_ICON[node.state];
  return (
    <span className="lm-cap" data-tone={node.state === "under_construction" ? "uc" : undefined}>
      <Icon aria-hidden="true" className={CAP_ICON} />
      <span id={id("state")}>{label}</span>
    </span>
  );
}

/** Press / pop / shake (DESIGN.md › Motion); set on the hex outside React, so a re-render keeps it. */
const effects = new WeakMap<HTMLElement, object>();
function playEffect(hex: HTMLElement, effect: "pop" | "shake") {
  const token = {};
  effects.set(hex, token);
  delete hex.dataset.fx;
  void hex.offsetWidth; // restart the animation on a repeated click
  hex.dataset.fx = effect;
  window.setTimeout(() => {
    if (effects.get(hex) === token) delete hex.dataset.fx;
  }, 600);
}
const hexOf = (event: MouseEvent<HTMLElement> | PointerEvent<HTMLElement>) => event.currentTarget.querySelector<HTMLElement>(".hx");
const release = (event: PointerEvent<HTMLElement>) => {
  const hex = hexOf(event);
  if (hex) delete hex.dataset.press;
};

/**
 * The Level Map's node (9.2): a button around a 3D hex and its label that
 * opens the Level Detail Panel (`Enter` / click). Pointer down sinks the top
 * face; a click pops a reachable node (burst + sparks) and shakes a locked or
 * Under Construction one; the panel opens either way. Reduced motion (OS or
 * the Settings switch) stops all of it in CSS (`globals.css`).
 */
export function LevelNode({
  node,
  idBase,
  describedBy,
  expanded,
  controls,
  onOpen,
  buttonRef,
  labelSide,
  className,
}: {
  node: HexNodeData;
  idBase: string;
  describedBy?: string;
  expanded: boolean;
  controls: string;
  onOpen: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  labelSide: LabelSide;
  className?: string;
}) {
  const id = (part: string) => `${idBase}-${part}`;
  const test = node.kind === "test";
  const labelledBy = (
    test
      ? [id("name"), id("number"), id("state")]
      : [node.number !== null ? id("number") : null, id("name"), id("state"), node.detail ? id("detail") : null]
  )
    .filter(Boolean)
    .join(" ");
  const reachable = node.hex !== "locked" && node.hex !== "uc";
  return (
    <button
      ref={buttonRef}
      type="button"
      data-state={node.state}
      data-node={node.key}
      data-kind={node.kind}
      data-current={node.current ? "" : undefined}
      aria-current={node.state === "active" && !test ? "step" : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-expanded={expanded}
      aria-controls={controls}
      onPointerDown={(event) => {
        const hex = hexOf(event);
        if (hex) hex.dataset.press = "";
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={(event) => {
        const hex = hexOf(event);
        if (hex) {
          delete hex.dataset.press;
          playEffect(hex, reachable ? "pop" : "shake");
        }
        onOpen();
      }}
      className={cn("lm-node-btn", className)}
    >
      <HexNode state={node.hex} final={node.final} current={node.current} sparks>
        <HexContent node={node} />
      </HexNode>
      {node.callout && (
        <span className="lm-callout" aria-hidden="true">
          {node.callout}
        </span>
      )}
      <span className="lm-label" data-side={labelSide}>
        {node.kind === "level" && (
          <span id={id("number")} className="lm-eb">
            Level {node.number}
          </span>
        )}
        {node.kind === "side" && <span className="lm-eb">Side track</span>}
        <span id={id("name")} lang={test ? undefined : "id"} className="lm-name">
          {test ? "Test" : node.name}
        </span>
        {test && (
          <span id={id("number")} className="sr-only">
            Level {node.number}
          </span>
        )}
        <Caption node={node} id={id} />
      </span>
    </button>
  );
}
