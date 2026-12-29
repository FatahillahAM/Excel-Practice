"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMessages } from "#messages";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CurriculumSummary } from "@/core/progress";
import { useLogout } from "./logout";
import { SidebarContent } from "./sidebar-content";

/**
 * Mobile Drawer (< lg): "Open menu" opens the App Sidebar contents in a left
 * Sheet (286px). Closes on scrim, `Esc` or navigation; focus goes to the
 * first item on open and back to the menu button on close, trapped while open.
 * Log out closes the drawer and opens the confirm dialog.
 */
export function MobileDrawer({ summary = null }: { summary?: CurriculumSummary | null }) {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [shownPath, setShownPath] = useState(pathname);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openLogout = useLogout();

  // Reaching the desktop width (sidebar shown) closes the drawer.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  // Any navigation (also back/forward) closes the drawer.
  if (pathname !== shownPath) {
    setShownPath(pathname);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        ref={triggerRef}
        aria-label={t.nav.openMenu}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-border bg-card text-foreground lg:hidden"
      >
        <Menu aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
      </SheetTrigger>
      <SheetContent
        ref={contentRef}
        aria-describedby={undefined}
        className="w-(--drawer-width) max-w-[calc(100vw-3rem)]"
        onOpenAutoFocus={(event) => {
          const first = contentRef.current?.querySelector<HTMLElement>("nav a");
          if (!first) return;
          event.preventDefault();
          first.focus();
        }}
      >
        <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
        {/* Scrolls inside, so the panel itself does not clip its overshoot strip. */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-[22px]">
          <SidebarContent
            idPrefix="drawer"
            touch
            summary={summary}
            onNavigate={() => setOpen(false)}
            onLogout={() => {
              setOpen(false);
              openLogout(triggerRef.current);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
