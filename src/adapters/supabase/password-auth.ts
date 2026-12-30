import type { AuthError } from "@supabase/supabase-js";
import type { LoginError } from "@/messages";
import { NOT_ALLOWLISTED_MARKER } from "./auth-rules";
import { finishSignIn } from "./auth";
import { createClient } from "./server";

/**
 * Sign-up, sign-in and password reset with an email address (11.1), on the
 * server like the Google flow (AD-9). An address is proven with the 6-digit
 * code Supabase Auth mails (`{{ .Token }}` in the templates), so the mail may
 * be opened on another device. No answer says whether an address has an
 * account.
 */
export type PasswordAuthResult =
  /** Signed in: the session cookie is set. */
  | { status: "ok" }
  /** A code was asked for; the next step is to type it. */
  | { status: "code" }
  | { status: "error"; error: LoginError };

export interface Credentials {
  email: string;
  password: string;
}

const failed = (error: LoginError): PasswordAuthResult => ({ status: "error", error });

/** Known refusals to their message; anything else is logged and reads as a connection problem. */
function refusal(event: string, error: AuthError): PasswordAuthResult {
  // The Before User Created hook, while sign-up is closed (`supabase/README.md`).
  if (error.message?.includes(NOT_ALLOWLISTED_MARKER) || error.code === "signup_disabled" || error.code === "email_provider_disabled") {
    return failed("closed");
  }
  switch (error.code) {
    case "invalid_credentials":
      return failed("credentials");
    case "otp_expired":
      return failed("code");
    case "captcha_failed":
      return failed("captcha");
    case "weak_password":
      return failed("passwordRefused");
    case "email_address_invalid":
      return failed("email");
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return failed("tooMany");
  }
  console.error(JSON.stringify({ event, code: error.code ?? "unknown", status: error.status }));
  return failed("network");
}

export async function signInWithPassword({ email, password }: Credentials, captchaToken: string, timeZone: string | null): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
  // Only said when the password is right: the address still waits for its code.
  if (error?.code === "email_not_confirmed") return { status: "code" };
  if (error) return refusal("auth.password_sign_in_failed", error);
  return (await finishSignIn(supabase, data.user.id, timeZone)) ? { status: "ok" } : failed("network");
}

export async function signUp({ email, password, name }: Credentials & { name: string }, captchaToken: string): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken, data: { full_name: name } } });
  // With "Confirm email" on, Supabase answers a taken address like a new one; this is the same answer should it not.
  if (error?.code === "user_already_exists" || error?.code === "email_exists") return { status: "code" };
  if (error) return refusal("auth.sign_up_failed", error);
  if (data.session) {
    // "Confirm email" is off: the address was never proven, so no account may come of it.
    await supabase.auth.signOut({ scope: "local" });
    console.error(JSON.stringify({ event: "auth.confirm_email_is_off" }));
    return failed("network");
  }
  return { status: "code" };
}

/**
 * The code from the sign-up mail. Someone else may have signed up with this
 * address before, and Supabase keeps that first password and name: the ones
 * typed here, by whoever holds the mailbox, replace them.
 */
export async function confirmSignUp(
  { email, password, name }: Credentials & { name: string },
  code: string,
  timeZone: string | null,
): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error || !data.user) return error ? refusal("auth.confirm_failed", error) : failed("network");
  const set = await setPassword(supabase, password, name === "" ? undefined : name);
  if (set !== "ok") return failed(set);
  return (await finishSignIn(supabase, data.user.id, timeZone)) ? { status: "ok" } : failed("network");
}

export async function resendSignUpCode(email: string, captchaToken: string): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email, options: { captchaToken } });
  return error ? refusal("auth.resend_failed", error) : { status: "code" };
}

export async function requestPasswordReset(email: string, captchaToken: string): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken });
  return error ? refusal("auth.reset_request_failed", error) : { status: "code" };
}

export async function resetPassword({ email, password }: Credentials, code: string, timeZone: string | null): Promise<PasswordAuthResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (error || !data.user) return error ? refusal("auth.reset_failed", error) : failed("network");
  const set = await setPassword(supabase, password);
  if (set !== "ok") return failed(set);
  return (await finishSignIn(supabase, data.user.id, timeZone)) ? { status: "ok" } : failed("network");
}

/** Sets the password (and name) of the user whose code was just accepted, and ends their other sessions; on failure this one ends too. */
async function setPassword(supabase: Awaited<ReturnType<typeof createClient>>, password: string, name?: string): Promise<"ok" | LoginError> {
  const { error } = await supabase.auth.updateUser({ password, ...(name === undefined ? {} : { data: { full_name: name } }) });
  // Supabase refuses the password the account already has: then there is nothing to change.
  if (error && error.code !== "same_password") {
    await supabase.auth.signOut({ scope: "local" });
    if (error.code === "weak_password") return "passwordRefused";
    console.error(JSON.stringify({ event: "auth.set_password_failed", code: error.code ?? "unknown" }));
    return "network";
  }
  const { error: othersError } = await supabase.auth.signOut({ scope: "others" });
  if (othersError) console.error(JSON.stringify({ event: "auth.end_other_sessions_failed", code: othersError.code ?? "unknown" }));
  return "ok";
}
