import { NextResponse, type NextRequest } from "next/server";
import { callbackPageHtml, normalizeTimeZone, safeNext } from "@/adapters/supabase/auth-rules";
import { startGoogleSignIn } from "@/adapters/supabase/auth";
import { getLang, getMessages } from "@/messages/server";

/**
 * `GET /auth/google?next=…&tz=…`: opened in the Login popup. Starts the
 * Google OAuth flow (PKCE verifier in a cookie) and sends the popup to
 * Google; `next` and the browser time zone ride along in the callback URL.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const callback = new URL("/auth/callback", request.nextUrl.origin);
  callback.searchParams.set("next", next);
  const tz = normalizeTimeZone(request.nextUrl.searchParams.get("tz"));
  if (tz) callback.searchParams.set("tz", tz);

  let url: string | null = null;
  try {
    url = await startGoogleSignIn(callback.toString());
  } catch (error) {
    console.error(JSON.stringify({ event: "auth.start_threw", name: errorName(error) }));
  }
  if (!url) {
    return new Response(callbackPageHtml("error", next, { lang: await getLang(), text: (await getMessages()).login.signingIn }), {
      status: 502,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.redirect(url, { status: 303, headers: { "cache-control": "no-store" } });
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}
