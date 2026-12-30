"use client";

import { useCallback, useEffect, useRef } from "react";

/** Cloudflare Turnstile (11.1). Without a site key (local, Preview) there is no check and the token is empty. */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const WAIT_MS = 10_000;

interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}
type WithTurnstile = Window & { turnstile?: Turnstile };

let loading: Promise<Turnstile | null> | null = null;

function load(): Promise<Turnstile | null> {
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as WithTurnstile).turnstile ?? null);
    script.onerror = () => {
      // Blocked or offline: the next visit to the form tries again.
      loading = null;
      resolve(null);
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * The widget in `container` (visible only when Cloudflare wants a click) and
 * `takeToken`: a fresh single-use token, waited for up to 10 s; empty when
 * there is none, which Supabase then refuses.
 */
export function useTurnstile(language: string, siteKey: string = SITE_KEY) {
  const container = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const waiting = useRef<((token: string) => void) | null>(null);
  const reset = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (siteKey === "") return;
    let widget: string | null = null;
    let gone = false;
    let api: Turnstile | null = null;
    void load().then((turnstile) => {
      if (gone || turnstile === null || container.current === null) return;
      api = turnstile;
      widget = turnstile.render(container.current, {
        sitekey: siteKey,
        size: "flexible",
        appearance: "interaction-only",
        language,
        callback: (value: string) => {
          if (waiting.current) waiting.current(value);
          else token.current = value;
        },
        "expired-callback": () => {
          token.current = "";
        },
      });
      reset.current = () => turnstile.reset(widget!);
    });
    return () => {
      gone = true;
      reset.current = null;
      if (widget !== null) api?.remove(widget);
    };
  }, [siteKey, language]);

  const takeToken = useCallback(async (): Promise<string> => {
    if (siteKey === "") return "";
    let value = token.current;
    if (value === "") {
      value = await new Promise<string>((resolve) => {
        const timer = window.setTimeout(() => done(""), WAIT_MS);
        const done = (result: string) => {
          window.clearTimeout(timer);
          waiting.current = null;
          resolve(result);
        };
        waiting.current = done;
      });
    }
    token.current = "";
    // The next submission needs its own token; ask for it now.
    reset.current?.();
    return value;
  }, [siteKey]);

  return { container, takeToken };
}
