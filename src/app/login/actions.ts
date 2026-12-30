"use server";

import { normalizeTimeZone } from "@/adapters/supabase/auth-rules";
import {
  confirmSignUp,
  requestPasswordReset,
  resendSignUpCode,
  resetPassword,
  signInWithPassword,
  signUp,
  type PasswordAuthResult,
} from "@/adapters/supabase/password-auth";
import { checkCode, checkEmail, checkName, checkPassword, cleanEmail, cleanName, type LoginFields } from "./login-fields";

export type LoginRequest =
  | { kind: "signIn" | "signUp" | "confirm" | "resend" | "requestReset" | "reset"; fields: LoginFields; captchaToken: string; timeZone: string };

const text = (value: unknown) => (typeof value === "string" ? value : "");

/** Every form of the Login card (11.1). The browser's checks run again here: an action can be called with anything. */
export async function submitLogin(request: LoginRequest): Promise<PasswordAuthResult> {
  const { kind } = request;
  const email = cleanEmail(text(request.fields?.email));
  const password = text(request.fields?.password);
  const name = cleanName(text(request.fields?.name));
  const code = text(request.fields?.code).trim();
  const captchaToken = text(request.captchaToken);
  const timeZone = normalizeTimeZone(text(request.timeZone));

  const setsPassword = kind === "signUp" || kind === "reset" || kind === "confirm";
  const error =
    checkEmail(email) ??
    (kind === "signUp" ? checkName(name) : null) ??
    (kind === "confirm" || kind === "reset" ? checkCode(code) : null) ??
    (setsPassword ? checkPassword(password) : null);
  if (error) return { status: "error", error };

  try {
    switch (kind) {
      case "signIn":
        return await signInWithPassword({ email, password }, captchaToken, timeZone);
      case "signUp":
        return await signUp({ email, password, name }, captchaToken);
      case "confirm":
        return await confirmSignUp({ email, password, name }, code, timeZone);
      case "resend":
        return await resendSignUpCode(email, captchaToken);
      case "requestReset":
        return await requestPasswordReset(email, captchaToken);
      case "reset":
        return await resetPassword({ email, password }, code, timeZone);
      default:
        return { status: "error", error: "network" };
    }
  } catch (thrown) {
    console.error(JSON.stringify({ event: "auth.login_threw", kind, name: thrown instanceof Error ? thrown.name : typeof thrown }));
    return { status: "error", error: "network" };
  }
}
