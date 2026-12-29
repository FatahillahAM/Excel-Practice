"use client";

import { Globe, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { localTime } from "@/core/progress/streak";
import { dashboardMessages } from "@/messages/id";
import type { DashboardLine } from "./dashboard-view";

const MINUTE = 60_000;
/** The user is always shown as El Zavier (as the avatar menu). */
const NAME = "El Zavier";

/** Every whole minute, and at once when the tab comes back (a hidden tab's timers are throttled). */
function subscribeMinute(onChange: () => void): () => void {
  let timer: number;
  const plan = () => {
    timer = window.setTimeout(() => {
      onChange();
      plan();
    }, MINUTE - (Date.now() % MINUTE));
  };
  plan();
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** The current minute (ms). The server's `serverNow` while hydrating, so the first client render matches the HTML; `null` without one. */
function useMinute(serverNow: number | null): number | null {
  const minute = useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / MINUTE),
    () => (serverNow === null ? null : Math.floor(serverNow / MINUTE)),
  );
  return minute === null ? null : minute * MINUTE;
}

/** The zone, or the device's own when there is none or this browser does not know it. */
function usableZone(zone: string | null): string {
  try {
    if (zone !== null) {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      return zone;
    }
  } catch {
    // Falls through to the device's zone.
  }
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** DESIGN.md › Greeting row: before 04 "Still up", before 11 morning, before 18 afternoon, else evening. */
export function greetingFor(hour: number): { text: string; day: boolean } {
  if (hour < 4) return { text: "Still up", day: false };
  if (hour < 11) return { text: "Good morning", day: true };
  if (hour < 18) return { text: "Good afternoon", day: true };
  return { text: "Good evening", day: false };
}

/** The part of the day in the Indonesian line. */
export function dayPart(hour: number): string {
  if (hour < 11) return "pagi ini";
  if (hour < 15) return "siang ini";
  if (hour < 18) return "sore ini";
  return "malam ini";
}

export interface ClockProps {
  /** The profile's (streak) time zone; `null` when there is none or it could not be read: the device's time. */
  zone: string | null;
  /** The server's time at render; `null` without a zone (the server cannot know the device's). */
  serverNow: number | null;
}

/** "Good evening, El Zavier", by the hour in the streak's zone. */
export function Greeting({ zone, serverNow }: ClockProps) {
  const now = useMinute(serverNow);
  if (now === null) return <p className="db-greet" />;
  const { text, day } = greetingFor(localTime(new Date(now), usableZone(zone)).hour);
  const Icon = day ? Sun : Moon;
  return (
    <p className="db-greet">
      <Icon aria-hidden="true" className="size-4 text-warning" />
      {text}, {NAME}
    </p>
  );
}

/** The live clock (minute tick), the date, and the streak's time zone. */
export function ClockCard({ zone, serverNow, zoneLabel }: ClockProps & { zoneLabel: string | null }) {
  const now = useMinute(serverNow);
  const instant = now === null ? null : new Date(now);
  const timeZone = instant === null ? undefined : usableZone(zone);
  const time = instant === null ? null : localTime(instant, timeZone!);
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    <div role="group" aria-label="Local time" className="db-clock">
      <time className="db-clock-t">{time === null ? "--:--" : `${pad(time.hour)}:${pad(time.minute)}`}</time>
      <div className="flex min-w-0 flex-col items-start gap-[5px]">
        <b lang="id" className="text-[13px]">
          {instant === null
            ? "\u00a0"
            : new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone }).format(instant)}
        </b>
        {zoneLabel !== null && (
          <span title="Streak time zone (Settings)" className="db-tag">
            <Globe aria-hidden="true" className="size-3" />
            {zoneLabel}
          </span>
        )}
      </div>
    </div>
  );
}

/** The Indonesian line under the title (`dashboardLine`), with the part of the day. */
export function StatusLine({ line, zone, serverNow }: ClockProps & { line: DashboardLine }) {
  const now = useMinute(serverNow);
  const { line: text } = dashboardMessages;
  if (now === null) return <>{"\u00a0"}</>;
  const part = dayPart(localTime(new Date(now), usableZone(zone)).hour);
  switch (line.kind) {
    case "welcome":
      return <>{text.welcome(part)}</>;
    case "keep":
      return <>{text.keepStreak(part, line.days)}</>;
    case "startAgain":
      return <>{text.startAgain(part)}</>;
    case "frozen":
      return <>{text.frozen}</>;
    case "done":
      return <>{text.done(line.next)}</>;
    case "finalExam":
      return <>{text.finalExam}</>;
  }
}
