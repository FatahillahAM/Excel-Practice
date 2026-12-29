import { ArrowUpRight, Flame, Snowflake, Sun, UserRound, Zap, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Fragment, Suspense, type ReactNode } from "react";
import { loginRedirectPath } from "@/adapters/supabase/auth-rules";
import { LogoutButton } from "@/components/shell/logout";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { MotionSettings, ThemeCards } from "@/components/shell/settings-preferences";
import { FREEZES_PER_WEEK } from "@/core/progress";
import { settingsMessages, shellMessages } from "@/messages/id";
import { loadCurriculumSummary, loadProfileZone, loadStreak } from "../progress";

export const metadata: Metadata = { title: surfaceTitle("Settings") };

/**
 * Settings (9.7; DESIGN.md › Page patterns › Settings; EXPERIENCE.md › State
 * Patterns › Settings): the profile header, then Appearance, Motion, Streak
 * (read-only) and Account, two columns where they fit.
 */
export default function SettingsPage() {
  return (
    <div className="page-enter pg">
      <header className="pg-head">
        <div className="flex flex-wrap items-center gap-[18px]">
          <span aria-hidden="true" className="avatar-tile size-[72px] rounded-[20px] text-[26px] font-[850] shadow-[0_14px_30px_-12px_var(--glow-strong)]">
            EZ
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] leading-[1.2] font-bold tracking-[0.1em] text-muted-foreground uppercase">Settings</p>
            <PageTitle className="text-[28px]">El Zavier</PageTitle>
            <div data-slot="profile-chips" className="mt-2 flex min-h-[25px] flex-wrap gap-1.5">
              <span className="st-pill">
                <UserRound aria-hidden="true" />
                Google account
              </span>
              <Suspense>
                <ProgressChips />
              </Suspense>
            </div>
          </div>
        </div>
      </header>

      <div className="se-wrap">
        <div className="se-grid">
          <SettingsCard id="appearance" title="Appearance" intro={settingsMessages.appearance} icon={Sun}>
            <ThemeCards />
          </SettingsCard>
          <SettingsCard id="motion" title="Motion" intro={settingsMessages.motion} icon={Zap}>
            <MotionSettings />
          </SettingsCard>
          <SettingsCard id="streak" title="Streak" intro={settingsMessages.streak} icon={Flame} iconClassName="text-streak">
            <Suspense fallback={<StreakSkeleton />}>
              <StreakRows />
            </Suspense>
          </SettingsCard>
          <SettingsCard id="account" title="Account" intro={settingsMessages.account} icon={UserRound}>
            <div className="se-row">
              <div className="min-w-0">
                <p className="font-bold">Signed in as El Zavier</p>
                <p className="se-cap">Google account</p>
              </div>
              <Link href="/setup-guide" className="inline-flex shrink-0 items-center gap-1 py-2 font-bold text-primary underline-offset-4 hover:underline">
                Setup Guide
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
            <div className="se-danger">
              <div>
                <p className="font-bold">Log out</p>
                <p lang="id" className="se-cap">
                  {settingsMessages.logout}
                </p>
              </div>
              <LogoutButton />
            </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  );
}

function SettingsCard({ id, title, intro, icon: Icon, iconClassName, children }: { id: string; title: string; intro: string; icon: LucideIcon; iconClassName?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`settings-${id}`} className="se-card">
      <h2 id={`settings-${id}`}>
        <span aria-hidden="true" className="se-icon">
          <Icon className={iconClassName} />
        </span>
        {title}
      </h2>
      <p lang="id" className="mb-3.5 text-[13px] text-muted-foreground">
        {intro}
      </p>
      {children}
    </section>
  );
}

/** The header's Level and streak chips; one that could not be read is left out. */
async function ProgressChips() {
  const [summary, streak] = await Promise.all([loadCurriculumSummary(), loadStreak()]);
  return (
    <>
      {summary && (
        <span className="st-pill" data-tone="ok">
          Level {summary.activeLevel}
        </span>
      )}
      {streak !== null && streak !== "failed" && (
        <span className="st-pill" data-tone={streak.count > 0 ? "risk" : undefined}>
          <Flame aria-hidden="true" />
          {streak.count}-day streak
        </span>
      )}
    </>
  );
}

/**
 * The streak's time zone and freezes, each shown when it was read; one that
 * was not brings the first-load alert. Without a stored zone there are no
 * local days to count freezes in, so that row is left out.
 */
async function StreakRows() {
  const [zone, streak] = await Promise.all([loadProfileZone(), loadStreak()]);
  // No session (expired meanwhile): Login, then back here.
  if (zone === null) redirect(loginRedirectPath("/settings", ""));
  const noZone = zone.ok && zone.timeZone === null;
  const view = streak === "failed" ? null : streak;
  return (
    <>
      {zone.ok && (
        <div className="se-row">
          <div className="min-w-0">
            <p className="font-bold">Streak time zone</p>
            <p lang="id" className="se-cap">
              {settingsMessages.zoneSet}
            </p>
          </div>
          {zone.timeZone ? (
            <p className="text-right font-mono font-bold">
              {/* A narrow phone breaks it after the slash. */}
              {zone.timeZone.split("/").map((part, i) => (
                <Fragment key={i}>
                  {i > 0 && (
                    <>
                      /<wbr />
                    </>
                  )}
                  {part}
                </Fragment>
              ))}
            </p>
          ) : (
            <p className="text-muted-foreground">Not set</p>
          )}
        </div>
      )}
      {view && (
        <div className="se-row">
          <div className="min-w-0">
            <p className="font-bold">Freezes</p>
            <p lang="id" className="se-cap">
              {settingsMessages.freezesNew}
            </p>
          </div>
          <span className="st-pill shrink-0" data-tone="freeze">
            <Snowflake aria-hidden="true" />
            {view.freezesLeft} of {FREEZES_PER_WEEK} left
          </span>
        </div>
      )}
      {(!zone.ok || (!view && !noZone)) && (
        <div className="se-row">
          <p role="alert" lang="id">
            {shellMessages.firstLoadFailed}
          </p>
          <a href="/settings" className="shrink-0 font-bold text-primary underline-offset-4 hover:underline">
            Try again
          </a>
        </div>
      )}
    </>
  );
}

function StreakSkeleton() {
  return (
    <div aria-hidden="true">
      {[0, 1].map((row) => (
        <div key={row} className="se-row">
          <div className="h-9 w-36 rounded-sm bg-muted" />
          <div className="h-5 w-24 rounded-sm bg-muted" />
        </div>
      ))}
    </div>
  );
}
