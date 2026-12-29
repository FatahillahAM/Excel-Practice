import type { ReactNode } from "react";

/** A row of filter chips (DESIGN.md › Page patterns); on a phone it scrolls sideways, the page never does. */
export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="pg-chips">
      {children}
    </div>
  );
}

/** One filter: a toggle button, inverted while pressed, with how many entries it shows. */
export function FilterChip({ pressed, count, onClick, children }: { pressed: boolean; count?: number; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className="pg-chip pg-tap">
      {children}
      {count !== undefined && <span className="pg-chip-n">{count}</span>}
    </button>
  );
}
