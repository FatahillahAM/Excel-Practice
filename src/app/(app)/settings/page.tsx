import { ArrowUpRight, Flame, Languages, Snowflake, Sun, UserRound, Zap, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Fragment, Suspense, type ReactNode } from "react";
import { useMessages } from "#messages";
import { getMessages } from "@/messages/server";
import { loginRedirectPath } from "@/adapters/supabase/auth-rules";
import { DeleteAccount } from "@/components/shell/delete-account";
import { LogoutButton } from "@/components/shell/logout";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { LangCards, MotionSettings, ThemeCards } from "@/components/shell/settings-preferences";
import { AccountMethod, SignedInAs, UserInitials, UserName } from "@/components/shell/user-name";
import { FREEZES_PER_WEEK } from "@/core/progress";
import { loadCurriculumSummary, loadProfileZone, loadStreak } from "../progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.settings) };
}

/**
 * Settings (9.7; DESIGN.md › Page patterns › Settings; EXPERIENCE.md › State
 * Patterns › Settings): the profile header, then Appearance, Language, Motion,
 * Streak (read-only) and Account, two columns where they fit.
 */
export default function SettingsPage() {
  const t = useMessages();
  return (
    <div className="page-enter pg">
      <header className="pg-head">
        <div className="flex flex-wrap items-center gap-[18px]">
          <span aria-hidden="true" className="avatar-tile size-[72px] rounded-[20px] text-[26px] font-[850] shadow-[0_14px_30px_-12px_var(--glow-strong)]">
            <UserInitials />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] leading-[1.2] font-bold tracking-[0.1em] text-muted-foreground uppercase">{t.nav.settings}</p>
            <PageTitle className="text-[28px] wrap-anywhere">
              <UserName />
            </PageTitle>
            <div data-slot="profile-chips" className="mt-2 flex min-h-[25px] flex-wrap gap-1.5">
              <span className="st-pill">
                <UserRound aria-hidden="true" />
                <AccountMethod />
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
          <SettingsCard id="appearance" title={t.settings.appearance} intro={t.settings.appearanceIntro} icon={Sun}>
            <ThemeCards />
          </SettingsCard>
          <SettingsCard id="language" title={t.settings.language} intro={t.settings.languageIntro} icon={Languages}>
            <LangCards />
          </SettingsCard>
          <SettingsCard id="motion" title={t.settings.motion} intro={t.settings.motionIntro} icon={Zap}>
            <MotionSettings />
          </SettingsCard>
          <SettingsCard id="streak" title={t.streak.title} intro={t.settings.streakIntro} icon={Flame} iconClassName="text-streak">
            <Suspense fallback={<StreakSkeleton />}>
              <StreakRows />
            </Suspense>
          </SettingsCard>
          <SettingsCard id="account" title={t.settings.account} intro={t.settings.accountIntro} icon={UserRound} wide>
            {/* On a phone the links go under the name. */}
            <div className="se-row flex-wrap gap-y-1">
              <div className="min-w-0 max-sm:w-full">
                <p className="font-bold wrap-anywhere">
                  <SignedInAs />
                </p>
                <p className="se-cap"><AccountMethod /></p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-x-5">
                <AccountLink href="/setup-guide">{t.nav.setup}</AccountLink>
                <AccountLink href="/privacy">{t.privacy.title}</AccountLink>
              </div>
            </div>
            <div className="se-danger">
              <div>
                <p className="font-bold">{t.logout.action}</p>
                <p className="se-cap">{t.settings.logoutNote}</p>
              </div>
              <LogoutButton />
            </div>
            <DeleteAccount />
          </SettingsCard>
        </div>
      </div>
    </div>
  );
}

function AccountLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 py-2 font-bold text-primary underline-offset-4 hover:underline">
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </Link>
  );
}

function SettingsCard({ id, title, intro, icon: Icon, iconClassName, wide = false, children }: { id: string; title: string; intro: string; icon: LucideIcon; iconClassName?: string; wide?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={`settings-${id}`} data-wide={wide ? "" : undefined} className="se-card">
      <h2 id={`settings-${id}`}>
        <span aria-hidden="true" className="se-icon">
          <Icon className={iconClassName} />
        </span>
        {title}
      </h2>
      <p className="mb-3.5 text-[13px] text-muted-foreground">{intro}</p>
      {children}
    </section>
  );
}

/** The header's Level and streak chips; one that could not be read is left out. */
async function ProgressChips() {
  const [summary, streak, t] = await Promise.all([loadCurriculumSummary(), loadStreak(), getMessages()]);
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
          {t.streak.count(streak.count)}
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
  const [zone, streak, t] = await Promise.all([loadProfileZone(), loadStreak(), getMessages()]);
  // No session (expired meanwhile): Login, then back here.
  if (zone === null) redirect(loginRedirectPath("/settings", ""));
  const noZone = zone.ok && zone.timeZone === null;
  const view = streak === "failed" ? null : streak;
  return (
    <>
      {zone.ok && (
        <div className="se-row">
          <div className="min-w-0">
            <p className="font-bold">{t.settings.zone}</p>
            <p className="se-cap">{t.settings.zoneSet}</p>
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
            <p className="text-muted-foreground">{t.settings.zoneMissing}</p>
          )}
        </div>
      )}
      {view && (
        <div className="se-row">
          <div className="min-w-0">
            <p className="font-bold">{t.settings.freezes}</p>
            <p className="se-cap">{t.settings.freezesNew}</p>
          </div>
          <span className="st-pill shrink-0" data-tone="freeze">
            <Snowflake aria-hidden="true" />
            {t.settings.freezesLeft(view.freezesLeft, FREEZES_PER_WEEK)}
          </span>
        </div>
      )}
      {(!zone.ok || (!view && !noZone)) && (
        <div className="se-row">
          <p role="alert">{t.common.loadFailed}</p>
          <a href="/settings" className="shrink-0 font-bold text-primary underline-offset-4 hover:underline">
            {t.common.tryAgain}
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
