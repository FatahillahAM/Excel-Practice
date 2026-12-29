"use client";

import { Check } from "lucide-react";
import { HexNode } from "@/components/levels/hex-node";
import { Switch } from "@/components/ui/switch";
import type { SaveState, Theme } from "@/lib/preferences";
import { settingsMessages, shellMessages } from "@/messages/id";
import { usePreferences } from "./preferences-provider";

const THEME_CARDS: { value: Theme; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
];

/** A card's save line: always there, so the card does not grow when it fills. */
function SaveLine({ state }: { state: SaveState }) {
  return (
    <p role="status" className="min-h-[18px] text-xs leading-[1.4] font-medium text-muted-foreground">
      {state === "saved" && "Saved on this device."}
      {state === "error" && (
        <span lang="id" className="text-destructive">
          {shellMessages.preferenceSaveFailed}
        </span>
      )}
    </p>
  );
}

/** Settings › Appearance: Dark and Light as small previews of the app, the same value as the Header Bar's Theme Toggle. */
export function ThemeCards() {
  const { theme, setTheme, saveStates } = usePreferences();
  return (
    <>
      <div role="group" aria-label="Theme" className="se-themes">
        {THEME_CARDS.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className="se-theme">
            <span aria-hidden="true" data-preview={value} className="se-preview">
              <i />
              <span>
                <i />
                <i />
              </span>
            </span>
            <span className="se-theme-label">
              {label}
              <span aria-hidden="true" className="se-check">
                <Check strokeWidth={3} />
              </span>
            </span>
          </button>
        ))}
      </div>
      <SaveLine state={saveStates.theme} />
    </>
  );
}

/** Settings › Motion: the Reduce motion switch over a Level node that shows what it does. */
export function MotionSettings() {
  const { reduceMotion, setReduceMotion, saveStates } = usePreferences();
  return (
    <>
      <div className="se-row">
        <div className="min-w-0">
          <label htmlFor="settings-reduce-motion" className="font-bold">
            Reduce motion
          </label>
          <p id="settings-reduce-motion-hint" lang="id" className="se-cap">
            {settingsMessages.motionDevice}
          </p>
        </div>
        <Switch
          id="settings-reduce-motion"
          checked={reduceMotion === "on"}
          onCheckedChange={setReduceMotion}
          aria-describedby="settings-reduce-motion-hint"
        />
      </div>
      <div aria-hidden="true" className="se-motion">
        <HexNode state="active" current>
          <span className="hx-num">6</span>
        </HexNode>
        <span lang="id" className="se-cap">
          {settingsMessages.motionExample}
        </span>
      </div>
      <SaveLine state={saveStates.reduceMotion} />
    </>
  );
}
