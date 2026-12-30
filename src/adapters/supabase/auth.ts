import { isOwner, userDisplayName, type AuthStatus } from "./auth-rules";
import { ensureProfile } from "./profiles";
import { createClient } from "./server";

/**
 * Google sign-in through Supabase Auth, server-side with PKCE (AD-9): the
 * code verifier and the session live in `@supabase/ssr` cookies; the browser
 * never talks to Supabase directly.
 */

/**
 * The Google authorization URL for this sign-in, or `null` when Supabase
 * refuses to start the flow. `callbackUrl` is the absolute `/auth/callback`
 * URL (with `next` and `tz`); it must match the project's Redirect URLs.
 */
export async function startGoogleSignIn(callbackUrl: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl,
      skipBrowserRedirect: true,
      // Always show the account chooser, so another account can be picked after a rejection.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) {
    console.error(JSON.stringify({ event: "auth.start_failed", code: error?.code ?? "no_url" }));
    return null;
  }
  return data.url;
}

/**
 * Exchanges the OAuth code for a session and creates the profile on first
 * sign-in. Who may have an account is Supabase Auth's decision (the Before
 * User Created hook closes sign-up), not this function's.
 */
export async function completeGoogleSignIn(code: string, timeZone: string | null): Promise<AuthStatus> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.error(JSON.stringify({ event: "auth.exchange_failed", code: error?.code ?? "no_user" }));
    return "error";
  }
  return (await finishSignIn(supabase, data.user.id, timeZone)) ? "success" : "error";
}

/** The last step of every sign-in: the profile exists, or waits for a zone. `false`: it could not be written and the session is ended again. */
export async function finishSignIn(supabase: ServerClient, userId: string, timeZone: string | null): Promise<boolean> {
  const profile = await ensureProfile(supabase, userId, timeZone);
  if (profile === "failed") {
    await supabase.auth.signOut({ scope: "local" });
    console.error(JSON.stringify({ event: "auth.profile_failed" }));
    return false;
  }
  if (profile === "skipped" && timeZone === null) {
    console.warn(JSON.stringify({ event: "auth.profile_skipped_invalid_tz" }));
  }
  return true;
}

/** Ends this device's session (other devices keep theirs). */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
}

export type SessionUser = { id: string; email: string | null };

type ServerClient = Awaited<ReturnType<typeof createClient>>;

async function verifiedClaims(supabase: ServerClient) {
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims || typeof claims.sub !== "string" || claims.sub.length === 0) return null;
  return claims;
}

async function userFromClaims(supabase: ServerClient): Promise<SessionUser | null> {
  const claims = await verifiedClaims(supabase);
  if (!claims) return null;
  // An empty claim is no address: treat it like a missing one.
  const email = typeof claims.email === "string" && claims.email.trim().length > 0 ? claims.email : null;
  return { id: claims.sub, email };
}

/**
 * The signed-in user from this request's session cookie (verified claims), or
 * `null` without a session. Server Actions call it before acting
 * (Consistency Conventions › Auth & session).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  return userFromClaims(await createClient());
}

export interface Account {
  /** `userDisplayName`; empty without a session. */
  name: string;
  /** How the account signs in; Google once it is linked. */
  method: "google" | "email";
  /** The owner's account cannot be deleted. */
  owner: boolean;
}

/** The signed-in account for the app shell. Display only: a user can change their own metadata. */
export async function getAccount(): Promise<Account> {
  const claims = await verifiedClaims(await createClient());
  if (!claims) return { name: "", method: "email", owner: false };
  const email = typeof claims.email === "string" ? claims.email : null;
  const ownerEmail = process.env.ALLOWED_EMAIL;
  const { provider, providers } = claims.app_metadata ?? {};
  return {
    name: userDisplayName({ email, fullName: claims.user_metadata?.full_name ?? claims.user_metadata?.name }, ownerEmail),
    method: provider === "google" || providers?.includes("google") ? "google" : "email",
    owner: isOwner(email, ownerEmail),
  };
}
