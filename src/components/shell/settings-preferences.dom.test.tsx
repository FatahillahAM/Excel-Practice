// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ saveTheme: vi.fn(), saveReduceMotion: vi.fn(), saveLang: vi.fn() }));
vi.mock("@/lib/preferences-actions", () => mocks);

import { en } from "@/messages/en";
import { PreferencesProvider } from "./preferences-provider";
import { LangCards, MotionSettings, ThemeCards } from "./settings-preferences";
import { ThemeToggle } from "./theme-toggle";

const SAVED = "Saved on this device.";
const root = document.documentElement;
const line = (id: string) => within(screen.getByTestId(id)).getByRole("status").textContent;
const theme = (name: string) => within(screen.getByTestId("theme")).getByRole("button", { name });

beforeEach(() => {
  mocks.saveTheme.mockResolvedValue({ ok: true });
  mocks.saveReduceMotion.mockResolvedValue({ ok: true });
  mocks.saveLang.mockResolvedValue({ ok: true });
  render(
    <PreferencesProvider initial={{ theme: "dark", reduceMotion: "system", lang: "en" }}>
      <ThemeToggle />
      <div data-testid="theme">
        <ThemeCards />
      </div>
      <div data-testid="lang">
        <LangCards />
      </div>
      <div data-testid="motion">
        <MotionSettings />
      </div>
    </PreferencesProvider>,
  );
});
afterEach(() => {
  delete root.dataset.theme;
  delete root.dataset.motion;
});

it("a theme card switches at once, matches the header toggle and reports in its own card", async () => {
  expect(theme("Dark").getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(theme("Light"));
  expect(root.dataset.theme).toBe("light");
  for (const light of screen.getAllByRole("button", { name: "Light" })) expect(light.getAttribute("aria-pressed")).toBe("true");
  await waitFor(() => expect(line("theme")).toBe(SAVED));
  expect(line("motion")).toBe("");
});

it("Reduce motion: the switch sets data-motion; a failed save puts it back, with the message in the Motion card only", async () => {
  await userEvent.click(screen.getByRole("switch", { name: "Reduce motion" }));
  expect(root.dataset.motion).toBe("reduce");
  await waitFor(() => expect(line("motion")).toBe(SAVED));

  mocks.saveReduceMotion.mockResolvedValue({ ok: false, code: "SAVE_FAILED" });
  await userEvent.click(screen.getByRole("switch", { name: "Reduce motion" }));
  await waitFor(() => expect(line("motion")).toBe(en.settings.saveFailed));
  expect(screen.getByRole("switch", { name: "Reduce motion" }).getAttribute("aria-checked")).toBe("true");
  expect(root.dataset.motion).toBe("reduce");
  expect(line("theme")).toBe("");
});

const lang = (name: string) => within(screen.getByTestId("lang")).getByRole("button", { name });
const chosen = () => ["Indonesia", "English"].filter((name) => lang(name).getAttribute("aria-pressed") === "true");

it("Language: each in its own words; a choice is saved at once, keeps the focus and reports in its own card", async () => {
  expect(lang("Indonesia").lang).toBe("id");
  expect(lang("English").lang).toBe("en");
  expect(chosen()).toEqual(["English"]);
  await userEvent.click(lang("Indonesia"));
  expect(mocks.saveLang).toHaveBeenCalledWith("id");
  expect(chosen()).toEqual(["Indonesia"]);
  expect(document.activeElement).toBe(lang("Indonesia"));
  await waitFor(() => expect(line("lang")).toBe(SAVED));
  expect(line("theme")).toBe("");
});

it("Language: a failed save goes back to the language on screen", async () => {
  mocks.saveLang.mockResolvedValue({ ok: false, code: "SAVE_FAILED" });
  await userEvent.click(lang("Indonesia"));
  await waitFor(() => expect(line("lang")).toBe(en.settings.saveFailed));
  expect(chosen()).toEqual(["English"]);
});
