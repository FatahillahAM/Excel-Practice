import Link from "next/link";
import { useMessages } from "#messages";
import { surfaceTitle } from "./nav-items";

/** The 404 page's content (9.8), in the app shell and on its own; React puts its `<title>` in the head. */
export function NotFoundCard() {
  const t = useMessages();
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-[24px] border border-border bg-card px-6 py-10 text-center">
      <title>{surfaceTitle(t.notFound.title)}</title>
      <p aria-hidden="true" className="font-mono text-[44px] leading-none font-extrabold text-primary">
        404
      </p>
      <h1 className="text-[26px] leading-[1.15] font-[850] tracking-[-0.02em]">{t.notFound.title}</h1>
      <p className="text-muted-foreground">{t.notFound.body}</p>
      <Link
        href="/dashboard"
        className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-primary px-[18px] font-bold text-primary-foreground shadow-[0_4px_0_0_var(--primary-edge)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--primary-edge)]"
      >
        {t.notFound.toDashboard}
      </Link>
    </div>
  );
}
