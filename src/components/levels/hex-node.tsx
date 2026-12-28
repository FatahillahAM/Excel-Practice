import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Hex Node (DESIGN.md › Penyegaran UI › Hex node): a rounded flat-top
 * hexagon in CSS 3D — one `clip-path` (`--hex`) shared by every layer:
 * focus ring, glow, ground shadow, two pulse rings, the side (offset by
 * `--d`), the top face with its content, the click burst and the sparks.
 * Decorative (`aria-hidden`): the control around it carries the name.
 * Styles: `globals.css` › Hex node. Size comes from `--s` / `--d` (set by
 * the parent, or by a `size` class).
 */

/** The look of a node's top face (DESIGN.md › Hex node › States). */
export type HexState = "passed" | "active" | "open" | "locked" | "uc";

export type HexSize = "level" | "test" | "final" | "side" | "mini";

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

export function HexNode({
  state,
  size,
  final = false,
  current = false,
  sparks = false,
  className,
  style,
  children,
}: {
  state: HexState;
  /** A size class; omit when the parent sets `--s` / `--d`. */
  size?: HexSize;
  /** The Ujian Akhir island (`records-surface`). */
  final?: boolean;
  /** The current node: glow and the pulse rings (a still ring under reduced motion). */
  current?: boolean;
  /** The six sparks of the click pop (Level Map nodes only). */
  sparks?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      data-hex={state}
      data-final={final ? "" : undefined}
      data-current={current ? "" : undefined}
      className={cn("hx", size && `hx-${size}`, className)}
      style={style}
    >
      <span className="hx-fr" />
      <span className="hx-gl" />
      <span className="hx-g" />
      <span className="hx-pl hx-pl1" />
      <span className="hx-pl" />
      <span className="hx-sd" />
      <span className="hx-tp">
        <span className="hx-ic">{children}</span>
      </span>
      <span className="hx-fx" />
      {sparks && SPARK_ANGLES.map((angle) => <span key={angle} className="hx-sp" style={{ "--a": `${angle}deg` } as CSSProperties} />)}
    </span>
  );
}
