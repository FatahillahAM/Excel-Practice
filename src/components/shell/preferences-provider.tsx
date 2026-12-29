"use client";

import { createContext, startTransition, useContext, useRef, useState } from "react";
import { UNAUTHENTICATED, loginRedirectPath } from "@/adapters/supabase/auth-rules";
import {
  INITIAL_SAVE,
  applyPreferenceAttributes,
  finishSave,
  startSave,
  type Lang,
  type Preferences,
  type ReduceMotion,
  type SaveState,
  type SaveTracker,
  type Theme,
} from "@/lib/preferences";
import { saveLang, saveReduceMotion, saveTheme, type PreferenceResult } from "@/lib/preferences-actions";

export type { SaveState };

type Key = keyof Preferences;

type PreferencesContextValue = {
  theme: Theme;
  reduceMotion: ReduceMotion;
  /** The language chosen; the texts follow once the save has rendered the page again. */
  lang: Lang;
  /** How the last save of each preference went, for the Settings card it belongs to. */
  saveStates: Record<Key, SaveState>;
  setTheme: (theme: Theme) => void;
  setReduceMotion: (on: boolean) => void;
  setLang: (lang: Lang) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

/**
 * One source for the Header Bar Theme Toggle and Settings, so both always
 * show the same value. A change applies instantly on <html> and is then
 * stored in the device cookie by a Server Action; the next server render
 * reads the same value before first paint (no inline script). A failed save
 * puts the last stored value back; a lost session goes to Login.
 */
export function PreferencesProvider({ initial, children }: { initial: Preferences; children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(initial);
  const [saveStates, setSaveStates] = useState<Record<Key, SaveState>>({ theme: "idle", reduceMotion: "idle", lang: "idle" });
  /** What <html> shows now (read by async callbacks). */
  const current = useRef<Preferences>(initial);
  /** What the cookie holds: the value a failed save reverts to. */
  const stored = useRef<Preferences>(initial);
  const perKey = useRef<Record<Key, SaveTracker>>({ theme: INITIAL_SAVE, reduceMotion: INITIAL_SAVE, lang: INITIAL_SAVE });

  function show(next: Preferences) {
    current.current = next;
    applyPreferenceAttributes(document.documentElement.dataset, next);
    setPreferences(next);
  }

  function change<K extends Key>(key: K, value: Preferences[K], save: () => Promise<PreferenceResult>) {
    if (current.current[key] === value) return;
    show({ ...current.current, [key]: value });

    const started = startSave(perKey.current[key]);
    perKey.current[key] = started.tracker;
    setSaveStates((states) => ({ ...states, [key]: started.tracker.state }));

    startTransition(async () => {
      let result: PreferenceResult | null = null;
      try {
        result = await save();
      } catch {
        result = null;
      }
      if (result && !result.ok && result.code === UNAUTHENTICATED) {
        window.location.assign(loginRedirectPath(window.location.pathname, window.location.search));
        return;
      }
      const outcome = result?.ok ? "saved" : "error";

      // Only the latest change of this preference may keep or revert it, and report.
      const after = finishSave(perKey.current[key], started.ticket, outcome);
      if (after === perKey.current[key]) return;
      perKey.current[key] = after;
      if (outcome === "saved") stored.current = { ...stored.current, [key]: value };
      else show({ ...current.current, [key]: stored.current[key] });
      setSaveStates((states) => ({ ...states, [key]: after.state }));
    });
  }

  const value: PreferencesContextValue = {
    theme: preferences.theme,
    reduceMotion: preferences.reduceMotion,
    lang: preferences.lang,
    saveStates,
    setTheme: (theme) => change("theme", theme, () => saveTheme(theme)),
    // `system` (switch off) writes no attribute: the OS media query decides alone.
    setReduceMotion: (on) => {
      const next: ReduceMotion = on ? "on" : "system";
      change("reduceMotion", next, () => saveReduceMotion(next));
    },
    setLang: (lang) => change("lang", lang, () => saveLang(lang)),
  };

  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): PreferencesContextValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return value;
}
