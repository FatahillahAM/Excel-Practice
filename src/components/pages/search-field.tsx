import { Search } from "lucide-react";
import type { Ref } from "react";

/** The search box of a page header; `label` is its name and its placeholder. */
export function SearchField({ label, value, onChange, inputRef }: { label: string; value: string; onChange: (value: string) => void; inputRef?: Ref<HTMLInputElement> }) {
  return (
    <label className="pg-search">
      <Search aria-hidden="true" className="size-[18px] shrink-0 text-muted-foreground" />
      <span className="sr-only">{label}</span>
      <input ref={inputRef} type="search" placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
