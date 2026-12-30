import type { Metadata } from "next";
import { Suspense } from "react";
import { useMessages } from "#messages";
import { surfaceTitle } from "@/components/shell/nav-items";
import { getMessages } from "@/messages/server";
import { LoginCard, LoginFallback } from "./login-card";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).login.title), robots: { index: false } };
}

/**
 * Login and sign-up (CAP-17, 11.1; DESIGN.md › Login Card). A signed-in visitor never sees it:
 * the proxy redirects `/login` with a session to `next` or Dashboard.
 */
export default function LoginPage() {
  const t = useMessages();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="login-enter-column flex w-full max-w-md flex-col items-center gap-8">
        <div
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-[9px] bg-primary text-primary-foreground shadow-[0_6px_18px_-4px_var(--glow-strong)]"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M3 9h18M3 15h18M9 3v18" />
          </svg>
        </div>

        <h1 className="text-center text-[32px] font-[850] leading-[1.1] tracking-[-0.025em]">
          WORKING HARD <span className="text-primary">with EXCEL</span>
        </h1>

        <div className="login-enter-block w-full max-w-sm">
          <Suspense fallback={<LoginFallback />}>
            <LoginCard />
          </Suspense>
        </div>

        <div className="flex w-full justify-center border-t border-border pt-3">
          <a href="/privacy" className="inline-flex min-h-11 items-center px-3 text-sm text-muted-foreground underline-offset-4 hover:underline">
            {t.privacy.title}
          </a>
        </div>
      </div>
    </main>
  );
}
