/**
 * Per-device preferences (ARCHITECTURE-SPINE › Consistency Conventions ›
 * Preferences): Theme, Reduce motion and Language live in cookies the server
 * reads to set `data-theme` / `data-motion` / `lang` on <html> before first
 * paint. Pure: no IO,
 * no framework imports; the Server Actions in `preferences-actions.ts` and the
 * layouts wire it to `next/headers`.
 */

export const THEME_COOKIE = "theme";
export const REDUCE_MOTION_COOKIE = "reduce_motion";
export const LANG_COOKIE = "lang";

export const THEMES = ["dark", "light"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "dark";

/**
 * `on` adds reduction on top of the OS; `system` (default, also what turning
 * the switch off writes) leaves it to `prefers-reduced-motion`.
 */
export const REDUCE_MOTION_VALUES = ["on", "system"] as const;
export type ReduceMotion = (typeof REDUCE_MOTION_VALUES)[number];
export const DEFAULT_REDUCE_MOTION: ReduceMotion = "system";

/** The language of the app's own texts (9.9); learning content stays Indonesian. */
export const LANGS = ["id", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "id";

export type Preferences = { theme: Theme; reduceMotion: ReduceMotion; lang: Lang };

/** One year, in seconds. */
export const PREFERENCE_MAX_AGE = 60 * 60 * 24 * 365;

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

export function isReduceMotion(value: unknown): value is ReduceMotion {
  return typeof value === "string" && (REDUCE_MOTION_VALUES as readonly string[]).includes(value);
}

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}

/** The `theme` cookie value; anything missing or unknown is dark. */
export function parseTheme(raw: string | null | undefined): Theme {
  return isTheme(raw) ? raw : DEFAULT_THEME;
}

/** The `reduce_motion` cookie value; anything missing or unknown follows the OS. */
export function parseReduceMotion(raw: string | null | undefined): ReduceMotion {
  return isReduceMotion(raw) ? raw : DEFAULT_REDUCE_MOTION;
}

/** The `lang` cookie value; anything missing or unknown is Indonesian. */
export function parseLang(raw: string | null | undefined): Lang {
  return isLang(raw) ? raw : DEFAULT_LANG;
}

/** Every preference from a cookie lookup (e.g. `name => store.get(name)?.value`). */
export function parsePreferences(get: (name: string) => string | undefined): Preferences {
  return {
    theme: parseTheme(get(THEME_COOKIE)),
    reduceMotion: parseReduceMotion(get(REDUCE_MOTION_COOKIE)),
    lang: parseLang(get(LANG_COOKIE)),
  };
}

export type PreferenceCookie = {
  name: typeof THEME_COOKIE | typeof REDUCE_MOTION_COOKIE | typeof LANG_COOKIE;
  value: string;
  options: {
    path: "/";
    maxAge: number;
    sameSite: "lax";
    httpOnly: true;
    secure: boolean;
  };
};

function cookieOptions(secure: boolean): PreferenceCookie["options"] {
  // Only the server reads these, so the page script never needs them.
  return { path: "/", maxAge: PREFERENCE_MAX_AGE, sameSite: "lax", httpOnly: true, secure };
}

export function themeCookie(theme: Theme, secure: boolean): PreferenceCookie {
  return { name: THEME_COOKIE, value: theme, options: cookieOptions(secure) };
}

export function reduceMotionCookie(value: ReduceMotion, secure: boolean): PreferenceCookie {
  return { name: REDUCE_MOTION_COOKIE, value, options: cookieOptions(secure) };
}

export function langCookie(lang: Lang, secure: boolean): PreferenceCookie {
  return { name: LANG_COOKIE, value: lang, options: cookieOptions(secure) };
}

/** `data-theme` always; `data-motion="reduce"` only when the switch is on. */
export function htmlPreferenceAttributes(preferences: Preferences): {
  "data-theme": Theme;
  "data-motion"?: "reduce";
} {
  return preferences.reduceMotion === "on"
    ? { "data-theme": preferences.theme, "data-motion": "reduce" }
    : { "data-theme": preferences.theme };
}

/**
 * The client side of the same rule: writes `htmlPreferenceAttributes` onto
 * `<html>`'s dataset, removing `data-motion` when the switch is off.
 */
export function applyPreferenceAttributes(
  dataset: Record<string, string | undefined>,
  preferences: Preferences,
): void {
  const attributes = htmlPreferenceAttributes(preferences);
  dataset.theme = attributes["data-theme"];
  if (attributes["data-motion"]) dataset.motion = attributes["data-motion"];
  else delete dataset.motion;
}

export type SaveState = "idle" | "saving" | "saved" | "error";

/** Save status where only the most recently started save may report. */
export type SaveTracker = { latest: number; state: SaveState };

export const INITIAL_SAVE: SaveTracker = { latest: 0, state: "idle" };

/** A save starts: it gets the next ticket and the status becomes `saving`. */
export function startSave(tracker: SaveTracker): { tracker: SaveTracker; ticket: number } {
  const ticket = tracker.latest + 1;
  return { tracker: { latest: ticket, state: "saving" }, ticket };
}

/**
 * A save ends. An older ticket returns the tracker unchanged (same object),
 * so a slow earlier save cannot overwrite a newer status.
 */
export function finishSave(tracker: SaveTracker, ticket: number, outcome: "saved" | "error"): SaveTracker {
  if (ticket !== tracker.latest) return tracker;
  return { latest: tracker.latest, state: outcome };
}
