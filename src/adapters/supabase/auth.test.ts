import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Placeholders only: no real address belongs in the repo.
const ALLOWED = "allowed.user@example.test";
const STRANGER = "someone.else@example.test";

const mocks = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
  signOut: vi.fn(),
  from: vi.fn(),
  ensureProfile: vi.fn(),
  getClaims: vi.fn(),
}));

vi.mock("./server", () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: mocks.exchangeCodeForSession,
      signOut: mocks.signOut,
      getClaims: mocks.getClaims,
    },
    from: mocks.from,
  }),
}));

vi.mock("./profiles", () => ({ ensureProfile: mocks.ensureProfile }));

import { completeGoogleSignIn, getSessionUser, getAccount } from "./auth";

function signedInAs(email: string) {
  mocks.exchangeCodeForSession.mockResolvedValue({ data: { user: { id: "user-1", email } }, error: null });
}

beforeEach(() => {
  mocks.signOut.mockResolvedValue({ error: null });
  mocks.ensureProfile.mockResolvedValue("created");
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  mocks.exchangeCodeForSession.mockReset();
  mocks.signOut.mockReset();
  mocks.from.mockReset();
  mocks.ensureProfile.mockReset();
  mocks.getClaims.mockReset();
});

describe("completeGoogleSignIn", () => {
  it("lets any account Supabase accepts in and creates its profile", async () => {
    vi.stubEnv("ALLOWED_EMAIL", ALLOWED);
    signedInAs(STRANGER);
    expect(await completeGoogleSignIn("code", "Asia/Jakarta")).toBe("success");
    expect(mocks.ensureProfile).toHaveBeenCalledWith(expect.anything(), "user-1", "Asia/Jakarta");
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it("signs out and reports an error when the profile cannot be written", async () => {
    vi.stubEnv("ALLOWED_EMAIL", ALLOWED);
    signedInAs(ALLOWED);
    mocks.ensureProfile.mockResolvedValue("failed");
    expect(await completeGoogleSignIn("code", "Asia/Jakarta")).toBe("error");
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("reports an error when the code exchange fails", async () => {
    vi.stubEnv("ALLOWED_EMAIL", ALLOWED);
    mocks.exchangeCodeForSession.mockResolvedValue({ data: { user: null }, error: { code: "bad_code_verifier" } });
    expect(await completeGoogleSignIn("code", "Asia/Jakarta")).toBe("error");
    expect(mocks.ensureProfile).not.toHaveBeenCalled();
  });
});

describe("getSessionUser", () => {
  it("returns the user from the session claims", async () => {
    mocks.getClaims.mockResolvedValue({ data: { claims: { sub: "user-1", email: ALLOWED } }, error: null });
    expect(await getSessionUser()).toEqual({ id: "user-1", email: ALLOWED });
  });

  it.each(["", "  "])("treats an empty email claim %j as no email", async (email) => {
    mocks.getClaims.mockResolvedValue({ data: { claims: { sub: "user-1", email } }, error: null });
    expect(await getSessionUser()).toEqual({ id: "user-1", email: null });
  });

  it("is null without a session", async () => {
    mocks.getClaims.mockResolvedValue({ data: null, error: null });
    expect(await getSessionUser()).toBeNull();
  });

  it("is null when the claims do not verify", async () => {
    mocks.getClaims.mockResolvedValue({ data: null, error: { code: "bad_jwt" } });
    expect(await getSessionUser()).toBeNull();
  });
});

describe("getAccount", () => {
  const claims = (value: object | null) => mocks.getClaims.mockResolvedValue({ data: value && { claims: value }, error: null });

  it("the owner, anyone else by their own name, nothing without a session", async () => {
    vi.stubEnv("ALLOWED_EMAIL", ALLOWED);
    claims({ sub: "user-1", email: ALLOWED, user_metadata: { full_name: "Other Name" }, app_metadata: { provider: "google", providers: ["google"] } });
    expect(await getAccount()).toEqual({ name: "El Zavier", method: "google", owner: true });
    claims({ sub: "user-2", email: STRANGER, user_metadata: { full_name: "Siti Aminah" }, app_metadata: { provider: "email", providers: ["email"] } });
    expect(await getAccount()).toEqual({ name: "Siti Aminah", method: "email", owner: false });
    claims({ sub: "user-2", email: STRANGER, app_metadata: { provider: "email", providers: ["email", "google"] } });
    expect(await getAccount()).toEqual({ name: "someone.else", method: "google", owner: false });
    claims(null);
    expect(await getAccount()).toEqual({ name: "", method: "email", owner: false });
  });
});
