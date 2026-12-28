import { Sheet } from "lucide-react";
import type { CSSProperties } from "react";
import { CURRICULUM, type LevelProgress } from "@/core/progress";

/** px per % of the desktop mini board (280 × 118): its trail's on-screen length for the draw-in (a phone's is shorter, so it only draws a little faster). */
const MINI_PX = { x: 2.8, y: 1.18 };
/** The mini board's nine hexes, in % of the board (a gentle wave, as in the mockup). */
const MINI = CURRICULUM.map((_, index) => ({ x: 6 + index * 11, y: Math.round((50 + Math.sin(index * 1.1) * 26) * 10) / 10 }));
/** The laptop screen's five tiny hexes (three lit). */
const SCREEN = [0, 1, 2, 3, 4].map((index) => ({ x: 10 + index * 18, y: index % 2 ? 30 : 56, on: index < 3 }));
/** Formula chips drifting around the stage (hidden on a phone). */
const CHIPS: { text: string; green?: boolean; style: CSSProperties }[] = [
  { text: "=UNIQUE(", green: true, style: { left: "7%", top: "18%" } },
  { text: "A1", style: { left: "12%", bottom: "16%" } },
  { text: "fx", style: { right: "16%", top: "14%" } },
  { text: "=LET(", green: true, style: { right: "22%", bottom: "14%" } },
];

/**
 * The Level Map's opener scene (D3, AD-12; 9.2 per DESIGN.md › Motion ›
 * Opener): a decorative copy of the map (`aria-hidden`, `inert`) — a laptop
 * opening with the map on its screen, the Excel tile flipping in, a mini
 * board rising with its trail drawn through the passed levels to the active
 * one, formula chips drifting in, a light sweep. CSS only (`globals.css` ›
 * Level Map scene), timed by `LevelMapIntro`'s `data-intro`; the markup's
 * own styles are the static end frame (reduced motion shows only that).
 * Rendered after the progress read, so it never blocks the data; the real
 * map stays in the DOM after it ("Skip intro" jumps there).
 */
export function ScrollScene({ progress }: { progress: readonly LevelProgress[] }) {
  const lit = new Set(progress.filter((entry) => entry.state === "passed" || entry.state === "active").map((entry) => entry.number));
  const current = progress.find((entry) => entry.state === "active")?.number;
  // The trail runs through every lit hex (passed levels, then the active one).
  const trail = MINI.filter((_, index) => lit.has(CURRICULUM[index].number));
  const trailLength = Math.ceil(
    trail.slice(1).reduce((sum, point, index) => sum + Math.hypot((point.x - trail[index].x) * MINI_PX.x, (point.y - trail[index].y) * MINI_PX.y), 0),
  );
  const points = (list: readonly { x: number; y: number }[]) => list.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <div aria-hidden="true" inert data-scene="level-map" className="lm-scene">
      <div className="lm-stage">
        <div data-lm="laptop" className="lm-laptop">
          <div data-lm="lid" className="lm-lid">
            <div data-lm="screen" className="lm-screen">
              <b className="lm-screen-bar" />
              {SCREEN.map((dot, index) => (
                <i key={index} data-on={dot.on ? "true" : "false"} className="lm-screen-hex" style={{ left: `${dot.x}%`, top: `${dot.y}%` }} />
              ))}
            </div>
          </div>
          <div className="lm-deck" />
        </div>
        <div data-lm="board" className="lm-mini">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lm-mini-svg">
            <polyline className="lm-mini-road" points={points(MINI)} vectorEffect="non-scaling-stroke" />
            {trail.length > 1 && (
              <polyline
                data-lm="trail"
                className="lm-mini-trail"
                points={points(trail)}
                vectorEffect="non-scaling-stroke"
                style={{ "--len": trailLength } as CSSProperties}
              />
            )}
          </svg>
          {CURRICULUM.map(({ number }, index) => (
            <i
              key={number}
              data-lit={lit.has(number) ? "true" : "false"}
              data-current={number === current ? "true" : undefined}
              className="lm-mini-hex"
              style={{ left: `${MINI[index].x}%`, top: `${MINI[index].y}%`, "--i": index } as CSSProperties}
            />
          ))}
        </div>
        <div data-lm="xl" className="lm-xl">
          <Sheet className="lm-xl-icon" />
        </div>
      </div>
      {CHIPS.map((chip, index) => (
        <span key={chip.text} data-tone={chip.green ? "green" : undefined} className="lm-chip" style={{ ...chip.style, "--i": index } as CSSProperties}>
          {chip.text}
        </span>
      ))}
      <span className="lm-sweep" />
    </div>
  );
}
