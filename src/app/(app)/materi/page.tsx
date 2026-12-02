import type { Metadata } from "next";
import Link from "next/link";
import { MateriText } from "@/components/materi/materi-cards";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { lessonHref, levels } from "@/content/levels";
import { materiMessages } from "@/messages/id";

export const metadata: Metadata = { title: surfaceTitle(materiMessages.pageTitle) };

/**
 * Materi (5.8): every level's lessons, one link per topic. Static (no DB),
 * and every topic is open any time: no level gating, no "read" tracking.
 */
export default function MateriPage() {
  return (
    <div className="page-enter flex max-w-[720px] flex-col gap-6" lang="id">
      <PageTitle>{materiMessages.pageTitle}</PageTitle>
      <p className="text-muted-foreground">Pelajaran lengkap per topik, dari dasar. Boleh dibaca kapan saja, urut atau lompat.</p>
      {levels
        .filter((level) => (level.lessons ?? []).length > 0)
        .map((level) => (
          <section key={level.id} aria-labelledby={`materi-level-${level.id}`} className="flex flex-col gap-2">
            <h2 id={`materi-level-${level.id}`} className="text-[20px] leading-[1.25] font-extrabold">
              {`Level ${level.number} · ${level.name}`}
            </h2>
            <ol className="flex flex-col gap-2">
              {(level.lessons ?? []).map((lesson, index) => (
                <li key={lesson.id}>
                  <Link
                    href={lessonHref(level.id, lesson.id)}
                    data-slot="materi-topic"
                    className="flex min-h-11 flex-col gap-0.5 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-muted"
                  >
                    <span className="font-bold">
                      <span className="mr-1.5 font-mono text-[12px] text-muted-foreground">{index + 1}.</span>
                      <MateriText text={lesson.title} />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
    </div>
  );
}
