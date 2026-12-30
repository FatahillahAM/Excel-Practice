// @vitest-environment jsdom
import "@/test/dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { en } from "@/messages/en";
import { DeleteAccount } from "./delete-account";
import { AccountProvider } from "./user-name";

const t = en.deleteAccount;
const assign = vi.fn();
const fetch = vi.fn();
const show = (owner = false, name = "Siti") =>
  render(
    <AccountProvider account={{ name, method: "email", owner }}>
      <DeleteAccount />
    </AccountProvider>,
  );
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const field = () => screen.getByLabelText<HTMLInputElement>(t.typeWord);

beforeEach(() => {
  vi.stubGlobal("location", { ...window.location, assign });
  vi.stubGlobal("fetch", fetch);
});
afterEach(() => {
  vi.unstubAllGlobals();
  assign.mockReset();
  fetch.mockReset();
});

it("is not on the owner's account, nor without a session", () => {
  show(true);
  show(false, "");
  expect(screen.queryByText(t.action)).toBeNull();
});

it("needs the word; then deletes and goes to Login", async () => {
  fetch.mockResolvedValue({ ok: true, status: 200 });
  show();
  await userEvent.click(button(t.action));
  expect(button(t.confirm).disabled).toBe(true);
  await userEvent.type(field(), "delet{Enter}");
  expect(fetch).not.toHaveBeenCalled();
  await userEvent.type(field(), "e");
  await userEvent.click(button(t.confirm));
  expect(fetch).toHaveBeenCalledWith("/api/account/delete", { method: "POST" });
  await waitFor(() => expect(assign).toHaveBeenCalledWith("/login?deleted=1"));
});

it.each([
  ["refused", () => fetch.mockResolvedValue({ ok: false, status: 500 })],
  ["offline", () => fetch.mockRejectedValue(new Error("offline"))],
])("%s: says so and can be tried again; Cancel forgets the word", async (_name, arrange) => {
  arrange();
  show();
  await userEvent.click(button(t.action));
  await userEvent.type(field(), "DELETE{Enter}");
  await waitFor(() => expect(screen.getByRole("alert").textContent).toBe(t.failed));
  expect(assign).not.toHaveBeenCalled();
  expect(button(t.confirm).disabled).toBe(false);
  await userEvent.click(button(en.logout.cancel));
  await userEvent.click(button(t.action));
  expect(field().value).toBe("");
  expect(screen.getByRole("alert").textContent).toBe("");
});

it("an ended session goes to Login", async () => {
  fetch.mockResolvedValue({ ok: false, status: 401 });
  show();
  await userEvent.click(button(t.action));
  await userEvent.type(field(), "DELETE{Enter}");
  await waitFor(() => expect(assign).toHaveBeenCalledWith("/login?next=/settings"));
});
