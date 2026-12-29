import type { Metadata } from "next";
import { htmlPreferenceAttributes } from "@/lib/preferences";
import { readPreferences } from "@/lib/preferences-server";
import { LangProvider } from "@/messages/client";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "WORKING HARD with EXCEL",
  description: "Personal Excel practice: levels, exams in Excel, and streaks.",
};

/*
 * `lang`, `data-theme` and `data-motion` come from the per-device cookies so
 * the first paint already has the right language and theme (Consistency Conventions › Preferences).
 * Reading cookies here makes every route request-bound and there is no child
 * to wrap in <Suspense>. `instant = false` allows that: it opts the app out
 * of the static-shell check, so every route renders per request (ƒ). The HTML
 * still streams, so the status is sent before the page finishes rendering
 * (see the `/` redirect in `next.config.ts`).
 */
export const instant = false;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const preferences = await readPreferences();
  return (
    <html lang={preferences.lang} {...htmlPreferenceAttributes(preferences)}>
      <body>
        <LangProvider lang={preferences.lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
