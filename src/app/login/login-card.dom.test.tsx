// @vitest-environment jsdom
import "@/test/dom";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ submit: vi.fn(), params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => mocks.params }));
vi.mock("./actions", () => ({ submitLogin: mocks.submit }));

import { en } from "@/messages/en";
import { LoginCard } from "./login-card";

const t = en.login;
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const alert = () => screen.getByRole("alert").textContent;
const sent = () => mocks.submit.mock.lastCall![0];
const assign = vi.fn();

beforeEach(() => {
  mocks.params = new URLSearchParams();
  vi.stubGlobal("location", { ...window.location, origin: window.location.origin, href: window.location.href, assign, replace: vi.fn() });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  mocks.submit.mockReset();
  assign.mockReset();
});

async function signUp() {
  mocks.submit.mockResolvedValueOnce({ status: "code" });
  render(<LoginCard />);
  await press(t.signUp.submit);
  await userEvent.type(field(t.name), "Siti Aminah");
  await userEvent.type(field(t.email), "Siti@Example.test");
  await userEvent.type(field(t.password), "rahasia-123");
  await press(t.signUp.submit);
  await screen.findByRole("heading", { name: t.confirm.title });
}

it("signs in with Enter and goes to the page asked for", async () => {
  mocks.params = new URLSearchParams("next=/history");
  mocks.submit.mockResolvedValue({ status: "ok" });
  render(<LoginCard />);
  await userEvent.type(field(t.email), "siti@example.test");
  await userEvent.type(field(t.password), "rahasia-123{Enter}");
  await waitFor(() => expect(assign).toHaveBeenCalledWith("/history"));
  expect(sent()).toMatchObject({ kind: "signIn", fields: { email: "siti@example.test", password: "rahasia-123" }, captchaToken: "" });
});

it("a wrong password: the message, tied to the field, which gets focus; the address stays", async () => {
  mocks.submit.mockResolvedValue({ status: "error", error: "credentials" });
  render(<LoginCard />);
  await userEvent.type(field(t.email), "siti@example.test");
  await userEvent.type(field(t.password), "salah");
  await press(t.submit);
  await waitFor(() => expect(alert()).toBe(t.errors.credentials));
  expect(document.activeElement).toBe(field(t.password));
  expect(field(t.password).getAttribute("aria-describedby")).toBe("login-error");
  expect(field(t.email).value).toBe("siti@example.test");
});

it("checks the sign-up fields before anything is sent", async () => {
  render(<LoginCard />);
  await press(t.signUp.submit);
  expect(document.activeElement).toBe(field(t.name));
  await press(t.signUp.submit);
  expect(alert()).toBe(t.errors.name);
  await userEvent.type(field(t.name), "Siti");
  await press(t.signUp.submit);
  expect(alert()).toBe(t.errors.email);
  await userEvent.type(field(t.email), "siti@example.test");
  await userEvent.type(field(t.password), "pendek");
  await press(t.signUp.submit);
  expect(alert()).toBe(t.errors.passwordShort);
  expect(mocks.submit).not.toHaveBeenCalled();
});

it("sign-up, then the code: digits only, sent with the password and name typed before", async () => {
  await signUp();
  expect(screen.getByText(t.confirm.body("siti@example.test"))).toBeTruthy();
  expect(document.activeElement).toBe(field(t.confirm.code));
  mocks.submit.mockResolvedValue({ status: "error", error: "code" });
  await userEvent.type(field(t.confirm.code), "12 34-567");
  expect(field(t.confirm.code).value).toBe("123456");
  await press(t.confirm.submit);
  await waitFor(() => expect(alert()).toBe(t.errors.code));
  expect(sent()).toMatchObject({ kind: "confirm", fields: { name: "Siti Aminah", email: "siti@example.test", password: "rahasia-123", code: "123456" } });
});

it("the code can be asked for again after a minute", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  await signUp();
  const again = () => screen.getByRole<HTMLButtonElement>("button", { name: /Send the code again/ });
  expect(again().disabled).toBe(true);
  for (let s = 0; s < 61; s++) act(() => void vi.advanceTimersByTime(1000));
  expect(again().disabled).toBe(false);
  mocks.submit.mockResolvedValue({ status: "code" });
  await press(t.confirm.resend);
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe(t.confirm.resent));
  expect(sent().kind).toBe("resend");
  expect(again().disabled).toBe(true);
});

it("a forgotten password: the address is kept, then code and new password", async () => {
  mocks.submit.mockResolvedValue({ status: "code" });
  render(<LoginCard />);
  await userEvent.type(field(t.email), "siti@example.test");
  await press(t.forgot);
  expect(field(t.email).value).toBe("siti@example.test");
  await press(t.reset.submit);
  await screen.findByText(t.reset.codeBody("siti@example.test"));
  await userEvent.type(field(t.confirm.code), "654321");
  await userEvent.type(field(t.reset.newPassword), "baru-sekali");
  mocks.submit.mockResolvedValue({ status: "ok" });
  await press(t.reset.save);
  await waitFor(() => expect(assign).toHaveBeenCalledWith("/dashboard"));
  expect(sent()).toMatchObject({ kind: "reset", fields: { code: "654321", password: "baru-sekali" } });
});

it("shows a password on request, and why Google sent the visitor back", async () => {
  mocks.params = new URLSearchParams("error=not_allowed");
  render(<LoginCard />);
  expect(alert()).toBe(t.errors.closed);
  expect(field(t.password).type).toBe("password");
  await press(t.showPassword);
  expect(field(t.password).type).toBe("text");
});

it("an action that never answers is a message, and the form works again", async () => {
  mocks.submit.mockRejectedValue(new Error("offline"));
  render(<LoginCard />);
  await userEvent.type(field(t.email), "siti@example.test");
  await userEvent.type(field(t.password), "rahasia-123");
  await press(t.submit);
  await waitFor(() => expect(alert()).toBe(t.errors.network));
  expect(screen.getByRole<HTMLButtonElement>("button", { name: t.submit }).disabled).toBe(false);
});

it("a native submit (before hydration) never puts the password in the address", () => {
  const { container } = render(<LoginCard />);
  expect(container.querySelector("form")!.method).toBe("post");
});

it("says once that the account was deleted", () => {
  mocks.params = new URLSearchParams("deleted=1");
  render(<LoginCard />);
  expect(screen.getByRole("status").textContent).toBe(t.accountDeleted);
  expect(alert()).toBe("");
});
