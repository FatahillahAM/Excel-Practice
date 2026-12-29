import {
  BookOpen,
  GraduationCap,
  History,
  LayoutGrid,
  Lightbulb,
  Map as MapIcon,
  Settings,
  Trophy,
  type LucideIcon,
} from "lucide-react";

/**
 * Sidebar groups (EXPERIENCE.md › Information Architecture). Menu: Dashboard,
 * Level Map, Materi (5.8), History, Records, Tips & Tricks, Setup Guide. General: Settings
 * (Log out is a form, not a route). `name` is the label's key in `Messages.nav`.
 * URL segments are kebab-case.
 */
export type NavItem = { href: string; name: "dashboard" | "levels" | "materi" | "history" | "records" | "tips" | "setup" | "settings"; icon: LucideIcon };

export const MENU_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", name: "dashboard", icon: LayoutGrid },
  { href: "/levels", name: "levels", icon: MapIcon },
  { href: "/materi", name: "materi", icon: GraduationCap },
  { href: "/history", name: "history", icon: History },
  { href: "/records", name: "records", icon: Trophy },
  { href: "/tips", name: "tips", icon: Lightbulb },
  { href: "/setup-guide", name: "setup", icon: BookOpen },
];

export const GENERAL_ITEMS: readonly NavItem[] = [{ href: "/settings", name: "settings", icon: Settings }];

export const NAV_ITEMS: readonly NavItem[] = [...MENU_ITEMS, ...GENERAL_ITEMS];

export const APP_NAME = "WORKING HARD with EXCEL";

/** A surface's document `<title>`: "History · WORKING HARD with EXCEL". */
export function surfaceTitle(label: string): string {
  return `${label} · ${APP_NAME}`;
}

/**
 * The item for the current surface: its own path or a path below it
 * (`/history/<id>`). Surfaces that are not menu items (Exam in progress,
 * Results) get `null`, so nothing is marked active there.
 */
export function activeNavItem(pathname: string | null | undefined): NavItem | null {
  if (!pathname) return null;
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return NAV_ITEMS.find((item) => path === item.href || path.startsWith(`${item.href}/`)) ?? null;
}
