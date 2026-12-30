// @vitest-environment jsdom
import "@/test/dom";
import { screen, within } from "@testing-library/react";
import { prerender } from "react-dom/static";
import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ zone: vi.fn(), streak: vi.fn(), summary: vi.fn(), redirect: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("../progress", () => ({ loadProfileZone: mocks.zone, loadStreak: mocks.streak, loadCurriculumSummary: mocks.summary }));
// The cards' client controls have their own tests (`settings-preferences.dom.test.tsx`).
vi.mock("@/components/shell/settings-preferences", () => ({ ThemeCards: () => null, LangCards: () => null, MotionSettings: () => null }));

import { LogoutProvider } from "@/components/shell/logout";
import { AccountProvider } from "@/components/shell/user-name";
import { en } from "@/messages/en";
import SettingsPage from "./page";

const ZONE = { ok: true, timeZone: "Asia/Jakarta" };

/** Every Suspense boundary resolved, mounted as the document body. */
async function show({ zone = ZONE as unknown, streak = { count: 12, freezesLeft: 1 } as unknown, summary = { activeLevel: 6, passed: 5, total: 9 } as unknown } = {}) {
  mocks.zone.mockResolvedValue(zone);
  mocks.streak.mockResolvedValue(streak);
  mocks.summary.mockResolvedValue(summary);
  const { prelude } = await prerender(
    <AccountProvider account={{ name: "El Zavier", method: "google", owner: false }}>
      <LogoutProvider>
        <SettingsPage />
      </LogoutProvider>
    </AccountProvider>,
  );
  document.body.innerHTML = await new Response(prelude).text();
}

const card = (name: string) => screen.getByRole("region", { name });
const chips = () => [...document.querySelectorAll('[data-slot="profile-chips"] .st-pill')].map((chip) => chip.textContent);

afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

it("the profile, the streak rows and the account, without an email", async () => {
  await show();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("El Zavier");
  expect(chips()).toEqual(["Google account", "Level 6", "12-day streak"]);
  expect(card("Language").textContent).toContain(en.settings.languageIntro);
  const streak = within(card("Streak"));
  expect(streak.getByText("Asia/Jakarta").className).toContain("font-mono");
  expect(streak.getByText("1 of 2 left")).toBeTruthy();
  expect(streak.getByText(en.settings.freezesNew)).toBeTruthy();
  const account = within(card("Account"));
  expect(account.getByText("Signed in as El Zavier")).toBeTruthy();
  expect(account.getByRole("link", { name: "Setup Guide" }).getAttribute("href")).toBe("/setup-guide");
  expect(account.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("/privacy");
  expect(account.getByRole("button", { name: "Log out" })).toBeTruthy();
  expect(account.getByRole("button", { name: "Delete account" })).toBeTruthy();
  expect(document.querySelector("form")).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
});

it('no zone stored: "Not set" without an alert; no freezes row, no streak chip', async () => {
  await show({ zone: { ok: true, timeZone: null }, streak: "failed" });
  const notSet = within(card("Streak")).getByText("Not set");
  expect(notSet.className).toContain("text-muted-foreground");
  expect(within(card("Streak")).queryByText("Freezes")).toBeNull();
  expect(chips()).toEqual(["Google account", "Level 6"]);
  expect(screen.queryByRole("alert")).toBeNull();
});

it.each([
  ["the streak failed: the zone stays", ZONE, "failed", ["Streak time zone"]],
  ["the zone failed: the freezes stay", { ok: false }, { count: 3, freezesLeft: 2 }, ["Freezes"]],
  ["both failed", { ok: false }, "failed", [] as string[]],
])("%s, one alert and Try again, Log out still there", async (_name, zone, streak, rows) => {
  await show({ zone, streak, summary: null });
  const box = within(card("Streak"));
  expect(box.getByRole("alert").textContent).toBe(en.common.loadFailed);
  expect(box.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe("/settings");
  for (const row of ["Streak time zone", "Freezes"]) expect(box.queryByText(row) !== null).toBe(rows.includes(row));
  expect(chips()).not.toContain("Level 6");
  expect(screen.getByRole("button", { name: "Log out" })).toBeTruthy();
});

it("no session: Login, then back to Settings", async () => {
  await show({ zone: null, streak: null }).catch(() => undefined);
  expect(mocks.redirect).toHaveBeenCalledWith("/login?next=%2Fsettings");
});
