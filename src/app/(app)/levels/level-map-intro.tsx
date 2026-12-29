"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useMessages } from "#messages";
import { readMotionPreference, useMotionPreference } from "@/hooks/use-motion-preference";

/** The opener's length (DESIGN.md › Motion › Opener ≈ 3 s; the callout settles at 3.0 s). */
export const INTRO_MS = 3100;

/**
 * Any of these ends the opener at once (its end frame is the static map).
 * `click`, not `pointerdown`: skipping moves things (nodes mid-pop, the
 * panel mid-slide), and a jump between press and release would send the
 * click somewhere else or nowhere; on `click` it has already landed on what
 * the user pressed. A touch scroll skips on `touchmove` (a tap is a click).
 */
export const SKIP_EVENTS = ["keydown", "click", "wheel", "touchmove"] as const;

export type IntroPhase = "play" | "done";

/**
 * The Level Map opener (9.2): holds `data-intro` over the Scroll Scene and
 * the map, which `globals.css` keys the opener on (laptop, Excel tile, mini
 * board, then the real board tilting in, nodes popping, the done trail
 * drawing, the callout, and the active panel sliding in last). It plays on
 * every visit from first paint (server markup says "play"; nothing is
 * remembered), and any key, click, wheel or touch scroll skips to the end
 * frame (`SKIP_EVENTS`).
 * Reduced motion (OS, the Settings switch, or Save-Data / low memory for a
 * scene) ends it at once and hides "Replay intro"; CSS already shows the
 * static frame for the first two before any JS runs.
 */
export function LevelMapIntro({ scene, children }: { scene: ReactNode; children: ReactNode }) {
  const t = useMessages();
  const [phase, setPhase] = useState<IntroPhase>("play");
  const motion = useMotionPreference({ scene: true });

  useEffect(() => {
    if (phase !== "play") return;
    const end = () => setPhase("done");
    if (readMotionPreference({ scene: true }) === "reduce") {
      end();
      return;
    }
    const timer = window.setTimeout(end, INTRO_MS);
    for (const type of SKIP_EVENTS) window.addEventListener(type, end, { capture: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const type of SKIP_EVENTS) window.removeEventListener(type, end, { capture: true });
    };
  }, [phase]);

  const replay = () => {
    setPhase("done");
    // Two frames: the end frame is painted, so every CSS animation starts over.
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("play")));
  };

  return (
    // Clipped sideways only while it plays (the board tilting in and the panel sliding in reach past
    // the edge); after that nothing is cut, so focus rings at the edge (the panel's Close) show whole.
    <div data-slot="level-map-intro" data-intro={phase} className="flex flex-col gap-6 data-[intro=play]:overflow-x-clip">
      <div className="lm-scene-wrap">
        {scene}
        {motion === "full" && (
          <button type="button" data-slot="replay-intro" aria-label={t.levels.replayIntro} onClick={replay} className="lm-replay">
            <RotateCcw aria-hidden="true" className="size-4" />
            <span className="lm-replay-label">{t.levels.replayIntro}</span>
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
