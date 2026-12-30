import { Suspense } from "react";
import { getUserName } from "@/adapters/supabase/auth";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { HeaderBar } from "@/components/shell/header-bar";
import { LogoutProvider } from "@/components/shell/logout";
import { PreferencesProvider } from "@/components/shell/preferences-provider";
import { UserNameProvider } from "@/components/shell/user-name";
import { readPreferences } from "@/lib/preferences-server";
import { HeaderStreak, HeaderStreakSkeleton } from "./header-streak";
import { loadCurriculumSummary } from "./progress";

/**
 * App shell for every signed-in surface (DESIGN.md › Layout & Spacing ›
 * Desktop shell): App Sidebar ≥ lg, Mobile Drawer below, sticky Header Bar,
 * content padded 32px (16px on phones). The proxy already sends visitors
 * without a session to Login.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // The sidebar's "L{n}" and "{n} of 9 levels passed" (AD-7); `null` (hidden) when progress fails.
  const [preferences, summary, userName] = await Promise.all([readPreferences(), loadCurriculumSummary(), getUserName()]);
  return (
    <PreferencesProvider initial={preferences}>
      <UserNameProvider name={userName}>
        <LogoutProvider>
          <div data-app-shell="" className="flex min-h-dvh">
            <AppSidebar summary={summary} />
            <div className="flex min-w-0 flex-1 flex-col">
              <HeaderBar
                summary={summary}
                streak={
                  <Suspense fallback={<HeaderStreakSkeleton />}>
                    <HeaderStreak />
                  </Suspense>
                }
              />
              <main id="main" className="flex-1 px-4 pt-6 pb-8 lg:px-8">
                {children}
              </main>
            </div>
          </div>
        </LogoutProvider>
      </UserNameProvider>
    </PreferencesProvider>
  );
}
