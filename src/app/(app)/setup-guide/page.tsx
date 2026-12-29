import type { Metadata } from "next";
import Link from "next/link";
import { getMessages } from "@/messages/server";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { attemptCardView, loadOpenAttempt } from "../open-attempt";
import { SetupStepsList } from "./setup-steps-list";
import { SETUP_FOLDER, TRUST_CENTER_PATH } from "./setup-steps";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).nav.setup) };
}

/**
 * Setup Guide (CAP-16, EXPERIENCE.md › Setup Steps): the one-time Excel 2021
 * steps, then the upload pointer, with "Resume" to the exam screen while an
 * attempt is in progress — read on the server by the same `loadOpenAttempt`
 * as the Dashboard and /levels. A failed read (already logged) shows the
 * guide without "Resume" and without an error: the guide is the point.
 */
export default async function SetupGuidePage() {
  const [loaded, t] = await Promise.all([loadOpenAttempt(), getMessages()]);
  const resumeHref =
    loaded !== null && loaded !== "failed" ? attemptCardView(t, loaded.attempt, loaded.elapsed).resumeHref : null;
  return (
    <div className="page-enter flex max-w-[720px] flex-col gap-6">
      <PageTitle>{t.nav.setup}</PageTitle>
      <SetupStepsList steps={t.setup.steps(SETUP_FOLDER, TRUST_CENTER_PATH)} />
      <p className="text-muted-foreground">
        {t.setup.stillBlocked}
        {resumeHref !== null && (
          <>
            {" "}
            <Link href={resumeHref} className="font-bold text-primary underline-offset-4 hover:underline">
              {t.attempt.resume}
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
