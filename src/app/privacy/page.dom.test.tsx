// @vitest-environment jsdom
import "@/test/dom";
import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { isPublicPath } from "@/adapters/supabase/auth-rules";
import { en } from "@/messages/en";
import { id } from "@/messages/id";
import PrivacyPage from "./page";

afterEach(() => vi.unstubAllEnvs());

it("is public and shows every section, the contact only when it is set", () => {
  expect(isPublicPath("/privacy")).toBe(true);
  vi.stubEnv("CONTACT_EMAIL", "");
  const { unmount } = render(<PrivacyPage />);
  expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(en.privacy.sections.map((s) => s.title));
  unmount();
  vi.stubEnv("CONTACT_EMAIL", "app@example.test");
  render(<PrivacyPage />);
  expect(screen.getByRole("link", { name: "app@example.test" }).getAttribute("href")).toBe("mailto:app@example.test");
});

it("both languages say the same number of things", () => {
  const shape = (m: typeof id | typeof en) => m.privacy.sections.map((s) => (typeof s.body === "string" ? 1 : s.body.length));
  expect(shape(en)).toEqual(shape(id));
});
