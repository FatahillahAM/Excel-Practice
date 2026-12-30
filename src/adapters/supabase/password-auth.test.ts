import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  verifyOtp: vi.fn(),
  updateUser: vi.fn(),
  resend: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  signOut: vi.fn(),
}));
const ensureProfile = vi.hoisted(() => vi.fn());
vi.mock("./server", () => ({ createClient: async () => ({ auth }) }));
vi.mock("./profiles", () => ({ ensureProfile }));

import { confirmSignUp, requestPasswordReset, resendSignUpCode, resetPassword, signInWithPassword, signUp } from "./password-auth";

const WHO = { email: "siti@example.test", password: "rahasia-123" };
const NEW = { ...WHO, name: "Siti Aminah" };
const ZONE = "Asia/Jakarta";
const refused = (code?: string, message = "x") => ({ data: { user: null, session: null }, error: { code, message, status: 400 } });
const user = { data: { user: { id: "user-9" }, session: {} }, error: null };
const error = (name: string) => ({ status: "error", error: name });

beforeEach(() => {
  auth.signInWithPassword.mockResolvedValue(user);
  auth.signUp.mockResolvedValue({ data: { user: { id: "user-9" }, session: null }, error: null });
  auth.verifyOtp.mockResolvedValue(user);
  auth.updateUser.mockResolvedValue({ data: {}, error: null });
  auth.resend.mockResolvedValue({ data: {}, error: null });
  auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
  auth.signOut.mockResolvedValue({ error: null });
  ensureProfile.mockResolvedValue("created");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("sign in", () => {
  it("passes the captcha token on and creates a missing profile", async () => {
    expect(await signInWithPassword(WHO, "token", ZONE)).toEqual({ status: "ok" });
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ ...WHO, options: { captchaToken: "token" } });
    expect(ensureProfile).toHaveBeenCalledWith(expect.anything(), "user-9", ZONE);
  });

  it.each([
    ["invalid_credentials", error("credentials")],
    ["email_not_confirmed", { status: "code" }],
    ["captcha_failed", error("captcha")],
    ["over_request_rate_limit", error("tooMany")],
    ["email_provider_disabled", error("closed")],
    [undefined, error("network")],
  ])("%s", async (code, expected) => {
    auth.signInWithPassword.mockResolvedValue(refused(code));
    expect(await signInWithPassword(WHO, "", ZONE)).toEqual(expected);
    expect(ensureProfile).not.toHaveBeenCalled();
  });

  it("ends the session again when the profile cannot be written", async () => {
    ensureProfile.mockResolvedValue("failed");
    expect(await signInWithPassword(WHO, "", ZONE)).toEqual(error("network"));
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
});

describe("sign up", () => {
  it("a new and a taken address get the same answer", async () => {
    expect(await signUp(NEW, "token")).toEqual({ status: "code" });
    expect(auth.signUp).toHaveBeenCalledWith({ ...WHO, options: { captchaToken: "token", data: { full_name: "Siti Aminah" } } });
    auth.signUp.mockResolvedValue(refused("user_already_exists"));
    expect(await signUp(NEW, "token")).toEqual({ status: "code" });
  });

  it("is closed while the hook refuses new accounts", async () => {
    auth.signUp.mockResolvedValue(refused(undefined, "not_allowlisted: this account is not allowed to sign up"));
    expect(await signUp(NEW, "")).toEqual(error("closed"));
  });

  it('gives no session to an unproven address ("Confirm email" off)', async () => {
    auth.signUp.mockResolvedValue(user);
    expect(await signUp(NEW, "")).toEqual(error("network"));
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(ensureProfile).not.toHaveBeenCalled();
  });
});

describe("the code from the mail", () => {
  it("sign-up: the password and name typed now replace the stored ones, other sessions end", async () => {
    expect(await confirmSignUp(NEW, "123456", ZONE)).toEqual({ status: "ok" });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: WHO.email, token: "123456", type: "email" });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: WHO.password, data: { full_name: "Siti Aminah" } });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "others" });
  });

  it("the same password again is fine; coming from sign-in there is no name to set", async () => {
    auth.updateUser.mockResolvedValue({ error: { code: "same_password" } });
    expect(await confirmSignUp({ ...WHO, name: "" }, "123456", ZONE)).toEqual({ status: "ok" });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: WHO.password });
  });

  it("reset: a wrong code changes nothing", async () => {
    auth.verifyOtp.mockResolvedValue(refused("otp_expired"));
    expect(await resetPassword(WHO, "000000", ZONE)).toEqual(error("code"));
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("reset: a refused password leaves no session", async () => {
    auth.updateUser.mockResolvedValue({ error: { code: "weak_password" } });
    expect(await resetPassword(WHO, "123456", ZONE)).toEqual(error("passwordRefused"));
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: WHO.email, token: "123456", type: "recovery" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(ensureProfile).not.toHaveBeenCalled();
  });

  it("asking for a code", async () => {
    expect(await resendSignUpCode(WHO.email, "t")).toEqual({ status: "code" });
    expect(await requestPasswordReset(WHO.email, "t")).toEqual({ status: "code" });
    auth.resetPasswordForEmail.mockResolvedValue(refused("over_email_send_rate_limit"));
    expect(await requestPasswordReset(WHO.email, "t")).toEqual(error("tooMany"));
  });
});
