"use client";

import { Moon, Sun } from "lucide-react";
import { useMessages } from "#messages";
import type { Theme } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { usePreferences } from "./preferences-provider";

const OPTIONS: { value: Theme; Icon: typeof Sun }[] = [
  { value: "light", Icon: Sun },
  { value: "dark", Icon: Moon },
];

/**
 * Theme Toggle (DESIGN.md / EXPERIENCE.md): two `aria-pressed` buttons in a
 * `card` well; the selected one has a filled icon and a 2px primary ring.
 * 32px segments, 44px on phones.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useMessages();
  const { theme, setTheme } = usePreferences();
  return (
    <div role="group" aria-label={t.theme.label} className={cn("flex gap-0.5 rounded-md border border-border bg-card p-[3px]", className)}>
      {OPTIONS.map(({ value, Icon }) => {
        const selected = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            aria-label={t.theme[value]}
            title={t.theme[value]}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-11 cursor-pointer place-items-center rounded-[9px] transition-colors sm:size-8",
              selected
                ? "bg-muted text-foreground shadow-[inset_0_0_0_2px_var(--primary)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.9} fill={selected ? "currentColor" : "none"} />
          </button>
        );
      })}
    </div>
  );
}
