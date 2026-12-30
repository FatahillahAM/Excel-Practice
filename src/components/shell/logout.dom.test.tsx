// @vitest-environment jsdom
import "@/test/dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/levels" }));

import { en } from "@/messages/en";
import { AvatarMenu } from "./avatar-menu";
import { LogoutButton, LogoutProvider } from "./logout";
import { MobileDrawer } from "./mobile-drawer";
import { SidebarContent } from "./sidebar-content";
import { AccountProvider } from "./user-name";

const show = (ui: ReactElement) => render(
    <AccountProvider account={{ name: "Siti Aminah", method: "google", owner: false }}>
      <LogoutProvider>{ui}</LogoutProvider>
    </AccountProvider>,
  );
const dialog = () => screen.findByRole("alertdialog", { name: "Log out?" });
const gone = () => waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
const button = (name: string) => screen.getByRole("button", { name });

/** Each place, how to get to its Log out, and what has focus after Cancel. */
const PLACES: [string, ReactElement, (user: ReturnType<typeof userEvent.setup>) => Promise<void>, () => HTMLElement][] = [
  ["sidebar", <SidebarContent key="s" idPrefix="t" />, (user) => user.click(button("Log out")), () => button("Log out")],
  ["Settings", <LogoutButton key="b" />, (user) => user.click(button("Log out")), () => button("Log out")],
  [
    "avatar menu",
    <AvatarMenu key="a" />,
    async (user) => {
      await user.click(button("Account menu, Siti Aminah"));
      await user.click(await screen.findByRole("menuitem", { name: "Log out" }));
    },
    () => button("Account menu, Siti Aminah"),
  ],
  [
    "drawer",
    <MobileDrawer key="d" />,
    async (user) => {
      await user.click(button("Open menu"));
      await user.click(within(await screen.findByRole("dialog", { name: "Menu" })).getByRole("button", { name: "Log out" }));
    },
    () => button("Open menu"),
  ],
];

describe.each(PLACES)("Log out from the %s", (_name, ui, open, back) => {
  it("asks first, with focus on Cancel; Cancel and Esc go back, a click outside does nothing", async () => {
    const user = userEvent.setup();
    show(ui);
    expect(document.querySelector("form")).toBeNull();
    await open(user);
    const box = within(await dialog());
    expect(box.getByText(en.logout.body)).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(box.getByRole("button", { name: "Cancel" })));
    expect(screen.queryByRole("dialog", { name: "Menu" })).toBeNull();
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.pointerDown(document.querySelector('[data-slot="alert-dialog-overlay"]')!);
    expect(await dialog()).toBeTruthy();
    await user.click(box.getByRole("button", { name: "Cancel" }));
    await gone();
    await waitFor(() => expect(document.activeElement).toBe(back()));

    await open(user);
    await dialog();
    await user.keyboard("{Escape}");
    await gone();
    await waitFor(() => expect(document.activeElement).toBe(back()));
  });
});

it("Log out posts to /auth/signout and locks the dialog; a page the browser brings back is usable again", async () => {
  const user = userEvent.setup();
  show(<LogoutButton />);
  await user.click(button("Log out"));
  const form = (await dialog()).querySelector("form")!;
  expect([form.getAttribute("action"), form.method]).toEqual(["/auth/signout", "post"]);
  form.addEventListener("submit", (event) => event.preventDefault()); // jsdom cannot navigate.
  await user.click(within(form).getByRole("button", { name: "Log out" }));
  expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Logging out…" }).disabled).toBe(true);
  expect(within(form).getByRole<HTMLButtonElement>("button", { name: "Cancel" }).disabled).toBe(true);
  await user.keyboard("{Escape}");
  expect(screen.getByRole("alertdialog")).toBeTruthy();

  fireEvent(window, Object.assign(new Event("pageshow"), { persisted: true }));
  await gone();
  await user.click(button("Log out"));
  expect(within(await dialog()).getByRole<HTMLButtonElement>("button", { name: "Log out" }).disabled).toBe(false);
});

it("nothing else in the app posts to /auth/signout", () => {
  const src = path.resolve(__dirname, "../..");
  const users = globSync("**/*.{ts,tsx}", { cwd: src }).filter((file) => !/\.test\.tsx?$/.test(file) && /["'`]\/auth\/signout/.test(readFileSync(path.join(src, file), "utf8")));
  expect(users.map((file) => file.replaceAll("\\", "/"))).toEqual(["components/shell/logout.tsx"]);
});
