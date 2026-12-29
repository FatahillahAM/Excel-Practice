"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMessages } from "#messages";

const MINUTE = 60_000;

/**
 * The time left in the "Not yet today" pill: the server's time left until
 * 00:00 local, then counted down once a minute in place; at 0 (local
 * midnight) the page is refreshed from the server, which decides the new day.
 * Not a live region: the countdown is never announced.
 */
export function RiskCountdown({ msLeft }: { msLeft: number }) {
  const t = useMessages();
  const router = useRouter();
  const [left, setLeft] = useState(msLeft);
  useEffect(() => {
    const started = Date.now();
    let refreshed = false;
    const tick = () => {
      const next = Math.max(0, msLeft - (Date.now() - started));
      setLeft(next);
      if (next === 0 && !refreshed) {
        refreshed = true;
        window.clearInterval(interval);
        router.refresh();
      }
    };
    const interval = window.setInterval(tick, MINUTE);
    // The last stretch ends exactly at midnight, not at the next whole minute.
    const rollover = window.setTimeout(tick, msLeft);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(rollover);
    };
  }, [msLeft, router]);
  return <>{t.streak.timeLeft(Math.floor(left / MINUTE))}</>;
}
