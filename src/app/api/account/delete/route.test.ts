import { NextRequest } from "next/server";
import { afterEach, expect, it, vi } from "vitest";

const deleteAccount = vi.hoisted(() => vi.fn());
vi.mock("@/adapters/supabase/delete-account", () => ({ deleteAccount }));

import { POST } from "./route";

const SITE = "https://app.example.test";
const post = (origin: string | null = SITE) => POST(new NextRequest(`${SITE}/api/account/delete`, { method: "POST", headers: origin === null ? {} : { origin } }));

afterEach(() => {
  deleteAccount.mockReset();
  vi.restoreAllMocks();
});

it.each([
  ["deleted", 200, { ok: true }],
  ["unauthenticated", 401, { ok: false, code: "UNAUTHENTICATED" }],
  ["owner", 403, { ok: false, code: "OWNER" }],
  ["failed", 500, { ok: false, code: "FAILED" }],
])("%s", async (result, status, body) => {
  deleteAccount.mockResolvedValue(result);
  const response = await post();
  expect([response.status, await response.json()]).toEqual([status, body]);
});

it.each(["https://evil.example.test", "null", null])("origin %j never gets to the account", async (origin) => {
  expect((await post(origin)).status).toBe(403);
  expect(deleteAccount).not.toHaveBeenCalled();
});

it("anything thrown is a 500", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  deleteAccount.mockRejectedValue(new Error("down"));
  expect((await post()).status).toBe(500);
});
