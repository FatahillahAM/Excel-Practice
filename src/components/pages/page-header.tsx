import type { ReactNode } from "react";
import { PageTitle } from "@/components/shell/page-title";

/**
 * Page header card (9.5; DESIGN.md › Penyegaran UI › Page patterns): the
 * title, one Indonesian line, `children` below them (a search row, small
 * stats) and `art`, decorative hexes on the right that leave when the card is
 * too narrow for them.
 */
export function PageHeader({ title, intro, art, children }: { title: string; intro: string; art?: ReactNode; children?: ReactNode }) {
  return (
    <header className="pg-head">
      <PageTitle className="max-sm:text-[26px]">{title}</PageTitle>
      <p lang="id" className="mt-1.5 max-w-[560px] text-muted-foreground">
        {intro}
      </p>
      {art && (
        <div aria-hidden="true" className="pg-art">
          {art}
        </div>
      )}
      {children}
    </header>
  );
}
