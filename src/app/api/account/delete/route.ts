import type { NextRequest } from "next/server";
import { UNAUTHENTICATED } from "@/adapters/supabase/auth-rules";
import { deleteAccount } from "@/adapters/supabase/delete-account";

const STATUS = { owner: 403, failed: 500 } as const;

/**
 * `POST /api/account/delete` (11.2): Settings' "Delete account". Takes no
 * input: the account is the session's. Only this site's own pages may ask.
 */
export async function POST(request: NextRequest): Promise<Response> {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return Response.json({ ok: false, code: "FORBIDDEN" }, { status: 403 });
  }
  let result: Awaited<ReturnType<typeof deleteAccount>>;
  try {
    result = await deleteAccount();
  } catch (error) {
    console.error(JSON.stringify({ event: "account.delete_threw", name: error instanceof Error ? error.name : typeof error }));
    result = "failed";
  }
  if (result === "deleted") return Response.json({ ok: true });
  if (result === "unauthenticated") return Response.json({ ok: false, code: UNAUTHENTICATED }, { status: 401 });
  return Response.json({ ok: false, code: result.toUpperCase() }, { status: STATUS[result] });
}
