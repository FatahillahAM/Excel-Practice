import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { useMessages } from "#messages";
import { surfaceTitle } from "@/components/shell/nav-items";
import { getMessages } from "@/messages/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: surfaceTitle((await getMessages()).privacy.title) };
}

/**
 * Privacy (11.2): what the app keeps and why, open to everyone. The contact
 * address is the server env `CONTACT_EMAIL`, never in the repo; without it
 * that section is left out.
 */
export default function PrivacyPage() {
  const t = useMessages();
  const text = t.privacy;
  const contact = process.env.CONTACT_EMAIL?.trim();
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      {/* Dashboard, or Login without a session. */}
      <a href="/dashboard" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />
        {text.back}
      </a>
      <h1 className="mt-3 text-[32px] leading-[1.1] font-[850] tracking-[-0.025em]">{text.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{text.since}</p>
      {text.sections.map((section) => (
        <section key={section.title} className="mt-7">
          <h2 className="text-lg font-extrabold">{section.title}</h2>
          {typeof section.body === "string" ? (
            <p className="mt-1.5 leading-relaxed">{section.body}</p>
          ) : (
            <ul className="mt-1.5 list-disc space-y-1 pl-5 leading-relaxed">
              {section.body.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {contact && (
        <section className="mt-7">
          <h2 className="text-lg font-extrabold">{text.contact.title}</h2>
          <p className="mt-1.5 leading-relaxed wrap-anywhere">
            {text.contact.body}{" "}
            <a href={`mailto:${contact}`} className="font-bold text-primary underline underline-offset-4">
              {contact}
            </a>
          </p>
        </section>
      )}
    </main>
  );
}
