import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FIXTURE_LEVELS } from "@/core/content/__fixtures__/levels";
import { levelProgress } from "@/core/progress";
import { ScrollScene } from "./scroll-scene";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const css = read("../../globals.css");
const progress = levelProgress([], FIXTURE_LEVELS);

describe("ScrollScene", () => {
  it("replays every visit: two consecutive renders give the same full scene (nothing remembered)", () => {
    const first = renderToStaticMarkup(<ScrollScene progress={progress} />);
    const second = renderToStaticMarkup(<ScrollScene progress={progress} />);
    expect(first).toContain('data-scene="level-map"');
    expect(second).toBe(first);
  });

  it("the scene, the opener and the map client use no localStorage, sessionStorage or cookies", () => {
    for (const file of ["./scroll-scene.tsx", "./level-map-intro.tsx", "./level-map-client.tsx"]) {
      expect(read(file)).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
    }
  });

  it("every rendered data-scene / data-lm value has a matching selector in globals.css", () => {
    const markup = renderToStaticMarkup(<ScrollScene progress={progress} />);
    const scenes = [...markup.matchAll(/data-scene="([^"]+)"/g)].map((m) => m[1]);
    const parts = [...new Set([...markup.matchAll(/data-lm="([^"]+)"/g)].map((m) => m[1]))];
    expect(scenes).toEqual(["level-map"]);
    expect(parts.sort()).toEqual(["board", "laptop", "lid", "screen", "xl"]);
    for (const cls of new Set([...markup.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")))) {
      if (cls.startsWith("lucide")) continue; // the Excel tile's icon
      expect(css).toContain(`.${cls} {`);
    }
  });

  it("the mini board lights the passed levels and the active one; its trail runs through them", () => {
    const at = (itemId: string, score = 90) => ({ id: itemId, itemId, score, startedAt: "2026-11-02T01:00:00Z", receivedAt: "2026-11-02T01:10:00Z" });
    const passed = levelProgress([1, 2, 3, 4, 5].map((n) => at(`L01-P${n}`)).concat(at("L01-T")), FIXTURE_LEVELS);
    const markup = renderToStaticMarkup(<ScrollScene progress={passed} />);
    expect(markup.match(/data-lit="true"/g)).toHaveLength(2);
    expect(markup.match(/data-current="true"/g)).toHaveLength(1);
    expect(markup).toContain('data-lm="trail"');
    // A new account: one lit hex, nothing to join yet.
    expect(renderToStaticMarkup(<ScrollScene progress={progress} />)).not.toContain('data-lm="trail"');
  });

  it("the opener runs only while data-intro is \"play\" and only without a reduced-motion preference", () => {
    const opener = css.slice(css.indexOf("/* The opener (DESIGN.md › Motion table)"), css.indexOf("/* ---- end Level Map scene ---- */"));
    expect(opener).toContain("@media (prefers-reduced-motion: no-preference)");
    const rules = opener.slice(opener.indexOf("@media")).split("\n").filter((line) => line.includes("animation:"));
    expect(rules.length).toBeGreaterThan(10);
    for (const rule of rules) if (!rule.includes(".lm-chip { animation: lm-float")) expect(rule).toContain('[data-intro="play"]');
    for (const part of ["lm-scene", "lm-laptop", "lm-lid", "lm-xl", "lm-mini", "lm-board", "lm-node-btn", "lm-done", "lm-callout", "lm-panel-col"]) {
      expect(opener).toContain(`[data-intro="play"] .${part}`);
    }
  });

  it("reduced motion (OS or the Settings switch) stops every animation and leaves one still ring on the current node", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\*,\s*\*::before,\s*\*::after \{\s*animation: none !important;/);
    expect(css).toMatch(/:root\[data-motion="reduce"\] \*,[\s\S]*?animation: none !important;/);
    expect(css).toContain(':root[data-motion="reduce"] .hx[data-current] .hx-pl1 { opacity: 0.5; transform: scale(1.28); }');
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.hx\[data-current\] \.hx-pl1 \{ opacity: 0\.5; transform: scale\(1\.28\); \}/);
  });
});
