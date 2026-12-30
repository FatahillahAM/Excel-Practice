import { describe, expect, it } from "vitest";
import {
  callbackFallbackUrl,
  callbackPageHtml,
  classifyOAuthError,
  googleSignInPath,
  isAllowedEmail,
  isApiPath,
  isPublicPath,
  jsonForScript,
  loginErrorFromParam,
  loginRedirectPath,
  normalizeTimeZone,
  safeNext,
  userDisplayName,
} from "./auth-rules";

describe("safeNext", () => {
  it.each([
    ["/", "/"],
    ["/levels", "/levels"],
    ["/levels/03?tab=tips#t2", "/levels/03?tab=tips#t2"],
    ["/history/", "/history/"],
  ])("keeps the relative path %s", (raw, expected) => {
    expect(safeNext(raw)).toBe(expected);
  });

  it.each([
    [null],
    [undefined],
    [""],
    ["//evil.com"],
    ["//evil.com/path"],
    ["/\\evil.com"],
    ["/\\/evil.com"],
    ["https://evil.com"],
    ["http://localhost:3000/levels"],
    ["javascript:alert(1)"],
    ["levels"],
    ["/\tevil"],
    ["/\n/evil.com"],
    [" /levels"],
    ["/" + "a".repeat(3000)],
  ])("replaces %j with /dashboard", (raw) => {
    expect(safeNext(raw)).toBe("/dashboard");
  });

  it("never sends sign-in back to Login or the OAuth routes", () => {
    expect(safeNext("/login")).toBe("/dashboard");
    expect(safeNext("/login?next=/x")).toBe("/dashboard");
    expect(safeNext("/auth/callback?code=1")).toBe("/dashboard");
    expect(safeNext("/auth")).toBe("/dashboard");
    expect(safeNext("/authors")).toBe("/authors");
  });

  it("resolves dot segments without leaving the origin", () => {
    expect(safeNext("/a/../levels")).toBe("/levels");
    expect(safeNext("/../../evil.com")).toBe("/evil.com");
  });
});

describe("isAllowedEmail", () => {
  it("matches case-insensitively and ignores surrounding whitespace", () => {
    expect(isAllowedEmail("Someone@Gmail.com", "someone@gmail.com")).toBe(true);
    expect(isAllowedEmail("someone@gmail.com", "  SOMEONE@gmail.com \n")).toBe(true);
  });

  it("rejects any other email", () => {
    expect(isAllowedEmail("other@gmail.com", "someone@gmail.com")).toBe(false);
    expect(isAllowedEmail("someone@gmail.com.evil", "someone@gmail.com")).toBe(false);
  });

  it("allows nobody when either side is missing or empty", () => {
    expect(isAllowedEmail("someone@gmail.com", undefined)).toBe(false);
    expect(isAllowedEmail("someone@gmail.com", "")).toBe(false);
    expect(isAllowedEmail("someone@gmail.com", "   ")).toBe(false);
    expect(isAllowedEmail(undefined, "someone@gmail.com")).toBe(false);
    expect(isAllowedEmail("", "")).toBe(false);
  });
});

describe("several allowed accounts", () => {
  const list = "Owner@Gmail.com, friend@gmail.com;third@gmail.com\n fourth@gmail.com,";

  it.each(["owner@gmail.com", "Friend@gmail.com", "third@gmail.com", "fourth@gmail.com"])("lets %s in", (email) => {
    expect(isAllowedEmail(email, list)).toBe(true);
  });

  it.each(["other@gmail.com", "friend@gmail.co", "owner@gmail.com, friend@gmail.com", ",", " "])("rejects %j", (email) => {
    expect(isAllowedEmail(email, list)).toBe(false);
  });

  it("names the owner El Zavier and anyone else by their Google name", () => {
    expect(userDisplayName({ email: "OWNER@gmail.com", googleName: "Someone" }, list)).toBe("El Zavier");
    expect(userDisplayName({ email: "friend@gmail.com", googleName: "  Siti   Aminah " }, list)).toBe("Siti Aminah");
    expect(userDisplayName({ email: "friend@gmail.com", googleName: "x".repeat(90) }, list)).toHaveLength(40);
  });

  it("falls back to the part before the @, and to nothing without an address", () => {
    expect(userDisplayName({ email: "friend@gmail.com", googleName: undefined }, list)).toBe("friend");
    expect(userDisplayName({ email: "friend@gmail.com", googleName: { evil: 1 } }, list)).toBe("friend");
    expect(userDisplayName({ email: null, googleName: null }, undefined)).toBe("");
  });
});

describe("classifyOAuthError", () => {
  const none = { error: null, errorCode: null, errorDescription: null };

  it("is null without error parameters", () => {
    expect(classifyOAuthError(none)).toBeNull();
  });

  it("maps the allowlist hook's rejection to not_allowed", () => {
    expect(
      classifyOAuthError({
        error: "server_error",
        errorCode: "unexpected_failure",
        errorDescription: "not_allowlisted: this account is not allowed to sign up",
      }),
    ).toBe("not_allowed");
    expect(
      classifyOAuthError({ error: "access_denied", errorCode: null, errorDescription: "Not_Allowlisted" }),
    ).toBe("not_allowed");
  });

  it("maps Google's consent cancel (bare access_denied) to cancelled", () => {
    expect(classifyOAuthError({ ...none, error: "access_denied" })).toBe("cancelled");
    expect(
      classifyOAuthError({ ...none, error: "access_denied", errorDescription: "The user denied the request" }),
    ).toBe("cancelled");
  });

  it("maps access_denied with a Supabase error_code to error, unless it carries the marker", () => {
    expect(
      classifyOAuthError({ error: "access_denied", errorCode: "signup_disabled", errorDescription: "Signups not allowed" }),
    ).toBe("error");
    expect(
      classifyOAuthError({ error: "access_denied", errorCode: "unexpected_failure", errorDescription: "not_allowlisted" }),
    ).toBe("not_allowed");
  });

  it("maps anything else to error", () => {
    expect(classifyOAuthError({ ...none, error: "server_error", errorDescription: "Unable to exchange" })).toBe(
      "error",
    );
    expect(classifyOAuthError({ ...none, errorCode: "bad_oauth_state" })).toBe("error");
  });
});

describe("normalizeTimeZone", () => {
  it("accepts IANA zones", () => {
    expect(normalizeTimeZone("Asia/Jakarta")).toBe("Asia/Jakarta");
    expect(normalizeTimeZone("America/Argentina/Buenos_Aires")).toBe("America/Argentina/Buenos_Aires");
    expect(normalizeTimeZone("UTC")).toBe("UTC");
    expect(normalizeTimeZone(" Europe/Berlin ")).toBe("Europe/Berlin");
  });

  it.each([[null], [undefined], [""], ["Mars/Olympus"], ["Asia/Jakarta; drop table"], ["x".repeat(65)]])(
    "rejects %j",
    (raw) => {
      expect(normalizeTimeZone(raw)).toBeNull();
    },
  );
});

describe("callback result mapping", () => {
  it("lands on next after success", () => {
    expect(callbackFallbackUrl("success", "/levels")).toBe("/levels");
    expect(callbackFallbackUrl("success", "/")).toBe("/");
  });

  it("lands on Login with the reason after a failure", () => {
    expect(callbackFallbackUrl("not_allowed", "/dashboard")).toBe("/login?error=not_allowed");
    expect(callbackFallbackUrl("error", "/levels")).toBe("/login?error=error&next=%2Flevels");
  });

  it("lands on Login without an error after a cancel", () => {
    expect(callbackFallbackUrl("cancelled", "/dashboard")).toBe("/login");
    expect(callbackFallbackUrl("cancelled", "/levels")).toBe("/login?next=%2Flevels");
  });

  it.each([
    ["success", null],
    ["not_allowed", "notAllowed"],
    ["error", "network"],
    ["cancelled", null],
  ] as const)("round-trips %s through the fallback URL to the Login error %s", (status, expected) => {
    const url = new URL(callbackFallbackUrl(status, "/levels"), "http://app.test");
    expect(loginErrorFromParam(url.searchParams.get("error"))).toBe(expected);
  });

  it("ignores unknown or missing ?error= values", () => {
    expect(loginErrorFromParam(null)).toBeNull();
    expect(loginErrorFromParam("<script>")).toBeNull();
  });

  it("builds the /auth/google link with a safe next and the zone", () => {
    expect(googleSignInPath("/levels?x=1")).toBe("/auth/google?next=%2Flevels%3Fx%3D1");
    expect(googleSignInPath("//evil.com", "Asia/Jakarta")).toBe("/auth/google?next=%2Fdashboard&tz=Asia%2FJakarta");
  });

  it("posts the result to a same-origin opener only, then closes", () => {
    const html = callbackPageHtml("not_allowed", "/levels", { lang: "id", text: "Sedang masuk…" });
    expect(html).toContain('<html lang="id">');
    expect(html).toContain("Sedang masuk…");
    expect(html).toContain('"type":"whe-auth"');
    expect(html).toContain('"status":"not_allowed"');
    expect(html).toContain("postMessage(p.message, window.location.origin)");
    expect(html).toContain("window.close()");
    expect(html).toContain('"fallback":"/login?error=not_allowed\\u0026next=%2Flevels"');
  });

  it("cannot be broken out of the inline script", () => {
    const html = callbackPageHtml("success", "/</script><script>alert(1)</script>", { lang: "en", text: "Signing in…" });
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(jsonForScript({ a: "</script>\u2028" })).toBe('{"a":"\\u003c/script\\u003e\\u2028"}');
  });
});

describe("public paths", () => {
  it.each([
    "/login",
    "/auth/google",
    "/auth/callback",
    "/auth/signout",
    "/api/submissions/macro",
    "/api/submissions/macro/",
    "/health",
    "/favicon.ico",
    "/_next/static/chunks/main.js",
    "/logo.svg",
    "/inter.woff2",
  ])("%s needs no session", (path) => {
    expect(isPublicPath(path)).toBe(true);
  });

  it.each([
    "/",
    "/levels",
    "/history",
    "/healthz",
    "/health/details",
    "/authors",
    "/login-help",
    "/api/submissions/upload",
    "/api/submissions/macro-v2",
    "/api/attempts/1/status",
    "/api/export.json",
    "/exam/1",
    "/exam/1/download",
    "/levels/03.js",
    "/history/2026.txt",
    "/a/b/logo.svg",
    "/fonts/inter.woff2",
  ])("%s needs a session", (path) => {
    expect(isPublicPath(path)).toBe(false);
  });

  it("separates APIs (401 JSON) from pages (redirect)", () => {
    expect(isApiPath("/api/submissions/upload")).toBe(true);
    expect(isApiPath("/api")).toBe(true);
    expect(isApiPath("/apiary")).toBe(false);
    expect(isApiPath("/levels")).toBe(false);
  });

  it("redirects to Login with the requested path as next", () => {
    expect(loginRedirectPath("/levels", "?tab=tips")).toBe("/login?next=%2Flevels%3Ftab%3Dtips");
    expect(loginRedirectPath("/", "")).toBe("/login");
    expect(loginRedirectPath("/dashboard", "")).toBe("/login");
  });
});
