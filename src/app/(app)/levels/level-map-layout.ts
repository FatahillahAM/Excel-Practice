import type { LabelSide, MapNodeKind } from "@/components/levels/level-node";

/**
 * Where the Level Map's nodes sit (DESIGN.md › Level Map path), as a pure
 * function of the node kinds in path order, so the server renders the
 * finished map (no measuring). x is a percentage of the path's width,
 * `x = 50 + AMPLITUDE · f(i)`, `f(i) = −sin((i+2)·π/4)`; y is in px at full
 * size (CSS multiplies it by `--k`, 0.82 under 460 px). The road is drawn
 * in an SVG whose viewBox is `0 0 100 height` stretched over the path
 * (`preserveAspectRatio="none"`, strokes `non-scaling-stroke`), so the same
 * numbers place the nodes and the curve at every width.
 */

/** The swing of the path, in % of its width (DESIGN: A = W · 0.25). */
export const AMPLITUDE = 25;
/** The side track sits right of Level 8 at x = 50 + A · 1.12. */
export const SIDE_X = 50 + AMPLITUDE * 1.12;
const FIRST_Y = 70;
const STEP: Record<Exclude<MapNodeKind, "side">, number> = { level: 104, test: 92, final: 132 };
const BOTTOM = 130;
/**
 * Extra room before the node after Level 8 (its Test): the side track's
 * label sits below the side node, and at 360 px (× 0.82) it would run into
 * that node's label otherwise.
 */
export const SIDE_ROOM = 36;

export interface PathPoint {
  x: number;
  y: number;
  /** f(i) in −1…1: which way the path swings here. */
  f: number;
  side: LabelSide;
}

export interface MapLayout {
  /** One per main-path node, in order. */
  points: PathPoint[];
  /** The side track's node, joined to `spurFrom` by a dashed spur. */
  side: PathPoint | null;
  /** The path's height in px at full size (the SVG viewBox height). */
  height: number;
  /** The whole road through every main node. */
  road: string;
  /** The road up to `reached` (inclusive), or `null` before the second node. */
  done: string | null;
  /** The points `done` runs through (for `curveLength`). */
  donePoints: PathPoint[];
  /** The spur from Level 8 to the side track. */
  spur: string | null;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A smooth curve through the points (vertical cubic Béziers, as in the mockup). */
export function curve(points: readonly { x: number; y: number }[]): string {
  return points
    .map((point, index) => {
      if (index === 0) return `M${round(point.x)} ${round(point.y)}`;
      const prev = points[index - 1];
      const dy = (point.y - prev.y) * 0.55;
      return `C${round(prev.x)} ${round(prev.y + dy)} ${round(point.x)} ${round(point.y - dy)} ${round(point.x)} ${round(point.y)}`;
    })
    .join(" ");
}

/**
 * The on-screen length in px of `curve(points)` drawn `sx` px per x unit and
 * `sy` px per y unit (the stretched SVG). Strokes there are
 * `non-scaling-stroke`, whose dashes count screen px, so the done trail's
 * draw-in needs this, not `pathLength`.
 */
export function curveLength(points: readonly { x: number; y: number }[], sx: number, sy: number, steps = 24): number {
  let length = 0;
  for (let index = 1; index < points.length; index += 1) {
    const a = points[index - 1];
    const b = points[index];
    const dy = (b.y - a.y) * 0.55;
    const c1 = { x: a.x, y: a.y + dy };
    const c2 = { x: b.x, y: b.y - dy };
    let prev = a;
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const u = 1 - t;
      const point = {
        x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
        y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
      };
      length += Math.hypot((point.x - prev.x) * sx, (point.y - prev.y) * sy);
      prev = point;
    }
  }
  return length;
}

/**
 * `kinds`: the main path (levels, Tests, Ujian Akhir) in order; `reached`:
 * the index of the last node reached (passed or current), −1 for none;
 * `sideAfter`: the index of the main node the side track hangs from (Level 8).
 */
export function mapLayout(kinds: readonly Exclude<MapNodeKind, "side">[], reached: number, sideAfter?: number): MapLayout {
  const points: PathPoint[] = [];
  let y = FIRST_Y;
  kinds.forEach((kind, index) => {
    if (index > 0) y += STEP[kind] + (sideAfter !== undefined && index === sideAfter + 1 ? SIDE_ROOM : 0);
    const f = round(-Math.sin(((index + 2) * Math.PI) / 4) * 1000) / 1000;
    const x = 50 + AMPLITUDE * f;
    const side: LabelSide = kind === "final" ? "b" : f > 0.3 || index === sideAfter ? "l" : "r";
    points.push({ x: round(x), y, f, side });
  });
  const anchor = sideAfter !== undefined ? points[sideAfter] : undefined;
  const side: PathPoint | null = anchor ? { x: round(SIDE_X), y: anchor.y - 10, f: 1, side: "b" } : null;
  const reachedPoints = points.slice(0, reached + 1);
  return {
    points,
    side,
    height: y + BOTTOM,
    road: curve(points),
    done: reachedPoints.length > 1 ? curve(reachedPoints) : null,
    donePoints: reachedPoints,
    spur: anchor && side ? `M${anchor.x} ${anchor.y} L${side.x} ${side.y}` : null,
  };
}
