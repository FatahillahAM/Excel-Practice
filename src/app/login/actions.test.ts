import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  resendSignUpCode: vi.fn(),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
}));
vi.mock("@/adapters/supabase/password-auth", () => auth);

import { submitLogin, type LoginRequest } from "./actions";
import { checkEmail, checkPassword, cleanName } from "./login-fields";

const GOOD = { name: "Siti", email: "siti@example.test", password: "rahasia-123", code: "123456" };
const send = (kind: string, fields: object = {}) =>
  submitLogin({ kind, fields: { ...GOOD, ...fields }, captchaToken: "t", timeZone: "Asia/Jakarta" } as LoginRequest);

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

it.each([
  ["signUp", { name: "  " }, "name"],
  ["signUp", { email: "siti@" }, "email"],
  ["signUp", { password: "pendek" }, "passwordShort"],
  ["confirm", { code: "12345" }, "codeLength"],
  ["confirm", { password: "" }, "passwordShort"],
  ["reset", { password: "x".repeat(73) }, "passwordLong"],
  ["requestReset", { email: { evil: 1 } }, "email"],
])("%s with %j never reaches Supabase", async (kind, fields, error) => {
  expect(await send(kind, fields)).toEqual({ status: "error", error });
  for (const call of Object.values(auth)) expect(call).not.toHaveBeenCalled();
});

it("cleans the address and the name; a password is passed on as typed", async () => {
  auth.signUp.mockResolvedValue({ status: "code" });
  expect(await send("signUp", { email: "  Siti@Example.TEST ", name: " Siti   A ", password: " spasi di tepi " })).toEqual({ status: "code" });
  expect(auth.signUp).toHaveBeenCalledWith({ email: "siti@example.test", name: "Siti A", password: " spasi di tepi " }, "t");
});

it("sign-in does not judge the password's length", async () => {
  auth.signInWithPassword.mockResolvedValue({ status: "ok" });
  expect(await send("signIn", { password: "x" })).toEqual({ status: "ok" });
});

it("anything thrown, or an unknown request, is a message", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  auth.resetPassword.mockRejectedValue(new Error("down"));
  expect(await send("reset")).toEqual({ status: "error", error: "network" });
  expect(await send("dropTables")).toEqual({ status: "error", error: "network" });
});

describe("the field checks", () => {
  it.each(["a@b.co", "first.last+tag@sub.example.test"])("accepts %s", (email) => expect(checkEmail(email)).toBeNull());
  it.each(["", "a", "a@b", "a b@c.co", "@b.co", `${"a".repeat(250)}@b.co`])("refuses %j", (email) => expect(checkEmail(email)).toBe("email"));
  it("counts characters for the minimum and bytes for the maximum", () => {
    expect(checkPassword("1234567")).toBe("passwordShort");
    expect(checkPassword("12345678")).toBeNull();
    expect(checkPassword("é".repeat(37))).toBe("passwordLong");
  });
  it("cuts a long name", () => expect(cleanName("x".repeat(60))).toHaveLength(40));
});
