"use client";

import { Check } from "lucide-react";
import { useMessages } from "#messages";
import { HexNode } from "@/components/levels/hex-node";
import { Switch } from "@/components/ui/switch";
import type { Lang, SaveState, Theme } from "@/lib/preferences";
import { usePreferences } from "./preferences-provider";

const THEMES: readonly Theme[] = ["dark", "light"];

/** Each language in its own words, whichever is on. */
const LANG_CARDS: readonly { value: Lang; label: string }[] = [
  { value: "id", label: "Indonesia" },
  { value: "en", label: "English" },
];

/** A card's save line: always there, so the card does not grow when it fills. */
function SaveLine({ state }: { state: SaveState }) {
  const t = useMessages();
  return (
    <p role="status" className="min-h-[18px] text-xs leading-[1.4] font-medium text-muted-foreground">
      {state === "saved" && t.settings.saved}
      {state === "error" && (
        <span className="text-destructive">{t.settings.saveFailed}</span>
      )}
    </p>
  );
}

/** Settings › Appearance: Dark and Light as small previews of the app, the same value as the Header Bar's Theme Toggle. */
export function ThemeCards() {
  const t = useMessages();
  const { theme, setTheme, saveStates } = usePreferences();
  return (
    <>
      <div role="group" aria-label={t.theme.label} className="se-themes">
        {THEMES.map((value) => (
          <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className="se-theme">
            <span aria-hidden="true" data-preview={value} className="se-preview">
              <i />
              <span>
                <i />
                <i />
              </span>
            </span>
            <span className="se-theme-label">
              {t.theme[value]}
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

/** Settings › Language (9.9): the save makes Next render the page again, in the chosen language. */
export function LangCards() {
  const t = useMessages();
  const { lang, setLang, saveStates } = usePreferences();
  return (
    <>
      <div role="group" aria-label={t.settings.language} className="se-themes">
        {LANG_CARDS.map(({ value, label }) => (
          <button key={value} type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)} className="se-theme se-lang">
            <span className="se-theme-label">
              {label}
              <span aria-hidden="true" className="se-check">
                <Check strokeWidth={3} />
              </span>
            </span>
          </button>
        ))}
      </div>
      <SaveLine state={saveStates.lang} />
    </>
  );
}

/** Settings › Motion: the Reduce motion switch over a Level node that shows what it does. */
export function MotionSettings() {
  const t = useMessages();
  const { reduceMotion, setReduceMotion, saveStates } = usePreferences();
  return (
    <>
      <div className="se-row">
        <div className="min-w-0">
          <label htmlFor="settings-reduce-motion" className="font-bold">
            {t.settings.reduceMotion}
          </label>
          <p id="settings-reduce-motion-hint" className="se-cap">
            {t.settings.motionDevice}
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
        <span className="se-cap">{t.settings.motionExample}</span>
      </div>
      <SaveLine state={saveStates.reduceMotion} />
    </>
  );
}
