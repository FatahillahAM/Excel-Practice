import { afterEach, beforeEach, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => [] as string[]);
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), signOut: vi.fn(), range: vi.fn(), eq: vi.fn(), remove: vi.fn(), deleteUser: vi.fn(), service: vi.fn() }));
vi.mock("./server", () => ({ createClient: async () => ({ auth: { getUser: mocks.getUser, signOut: mocks.signOut } }) }));
vi.mock("./service", () => ({ createServiceClient: mocks.service }));

import { DELETE_PAGE, deleteAccount } from "./delete-account";

const OWNER = "owner@example.test";
const ids = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ({ id: `a${i + from}` }));

beforeEach(() => {
  calls.length = 0;
  vi.stubEnv("ALLOWED_EMAIL", OWNER);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  const chain = { select: () => chain, eq: (...args: unknown[]) => (mocks.eq(...args), chain), order: () => chain, range: mocks.range };
  mocks.service.mockReturnValue({
    from: () => chain,
    storage: { from: () => ({ remove: mocks.remove }) },
    auth: { admin: { deleteUser: mocks.deleteUser } },
  });
  mocks.getUser.mockResolvedValue({ data: { user: { id: "user-9", email: "siti@example.test" } }, error: null });
  mocks.range.mockResolvedValue({ data: ids(1), error: null });
  mocks.remove.mockImplementation(async () => (calls.push("files"), { error: null }));
  mocks.deleteUser.mockImplementation(async () => (calls.push("user"), { error: null }));
  mocks.signOut.mockImplementation(async () => (calls.push("signOut"), { error: null }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

it("files, then the user, then files once more; only the session's own", async () => {
  expect(await deleteAccount()).toBe("deleted");
  expect(calls).toEqual(["files", "user", "files", "signOut"]);
  expect(mocks.eq).toHaveBeenCalledWith("user_id", "user-9");
  expect(mocks.remove).toHaveBeenCalledWith(["a0/generated.xlsm", "a0/submission-1.xlsm"]);
  expect(mocks.deleteUser).toHaveBeenCalledWith("user-9");
});

it("reads and removes page by page", async () => {
  mocks.range.mockResolvedValueOnce({ data: ids(DELETE_PAGE), error: null }).mockResolvedValueOnce({ data: ids(2, DELETE_PAGE), error: null });
  expect(await deleteAccount()).toBe("deleted");
  expect(mocks.range.mock.calls).toEqual([[0, DELETE_PAGE - 1], [DELETE_PAGE, 2 * DELETE_PAGE - 1]]);
  expect(mocks.remove.mock.calls.slice(0, 2).map(([paths]) => paths.length)).toEqual([2 * DELETE_PAGE, 4]);
});

it("an account without attempts has no files to remove", async () => {
  mocks.range.mockResolvedValue({ data: [], error: null });
  expect(await deleteAccount()).toBe("deleted");
  expect(calls).toEqual(["user", "signOut"]);
});

it("an account that is already gone counts as deleted", async () => {
  mocks.deleteUser.mockResolvedValue({ error: { code: "user_not_found" } });
  expect(await deleteAccount()).toBe("deleted");
});

it.each([
  ["no session", () => mocks.getUser.mockResolvedValue({ data: { user: null }, error: { code: "session_not_found" } }), "unauthenticated"],
  ["the owner", () => mocks.getUser.mockResolvedValue({ data: { user: { id: "user-1", email: "Owner@Example.test" } }, error: null }), "owner"],
  ["the owner is not known", () => vi.stubEnv("ALLOWED_EMAIL", " "), "failed"],
  ["no service key", () => mocks.service.mockReturnValue(null), "failed"],
  ["the attempts cannot be read", () => mocks.range.mockResolvedValue({ data: null, error: { code: "XX000" } }), "failed"],
  ["the files cannot be removed", () => mocks.remove.mockResolvedValue({ error: { name: "StorageApiError" } }), "failed"],
])("%s: nothing is deleted", async (_name, arrange, result) => {
  arrange();
  expect(await deleteAccount()).toBe(result);
  expect(mocks.deleteUser).not.toHaveBeenCalled();
  expect(mocks.signOut).not.toHaveBeenCalled();
});

it("a refused deletion keeps the session, to try again", async () => {
  mocks.deleteUser.mockResolvedValue({ error: { code: "unexpected_failure" } });
  expect(await deleteAccount()).toBe("failed");
  expect(mocks.signOut).not.toHaveBeenCalled();
});
