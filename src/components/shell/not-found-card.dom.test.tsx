// @vitest-environment jsdom
import "@/test/dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LangProvider } from "@/messages/client";
import { NotFoundCard } from "./not-found-card";

describe("404 page", () => {
  it.each([
    ["id", "Halaman tidak ditemukan", "Ke Beranda"],
    ["en", "Page not found", "Go to Dashboard"],
  ] as const)("%s: title, and a way back", (lang, title, back) => {
    render(
      <LangProvider lang={lang}>
        <NotFoundCard />
      </LangProvider>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(title);
    expect(document.title).toContain(title);
    expect(screen.getByRole("link", { name: back }).getAttribute("href")).toBe("/dashboard");
  });
});
