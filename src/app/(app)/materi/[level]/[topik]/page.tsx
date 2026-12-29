import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMessages } from "@/messages/server";
import { LessonView } from "@/components/materi/lesson-view";
import { MateriText } from "@/components/materi/materi-cards";
import { surfaceTitle } from "@/components/shell/nav-items";
import { PageTitle } from "@/components/shell/page-title";
import { allLessons, findLesson } from "@/content/levels";

type Params = { level: string; topik: string };

/**
 * Every lesson is built at build time; any other pair is a 404 (`notFound()` below).
 * No `dynamicParams = false`: Next refuses that segment config with `cacheComponents` on (next.config).
 */
export function generateStaticParams(): Params[] {
  return allLessons().map(({ level, lesson }) => ({ level: level.id, topik: lesson.id }));
}

/** Lesson text without its markup (`` ` `` and `[[ ]]`), for the document title. */
function plain(text: string): string {
  return text.replace(/`/g, "").replace(/\[\[|\]\]/g, "");
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { level, topik } = await params;
  const { materi } = (await getMessages()).nav;
  const found = findLesson(level, topik);
  return { title: surfaceTitle(found ? `${plain(found.lesson.title)} · ${materi}` : materi) };
}

/** One full lesson (5.8): static, open any time (no level gating), `notFound()` for an unknown level or topic. */
export default async function LessonPage({ params }: { params: Promise<Params> }) {
  const { level, topik } = await params;
  const found = findLesson(level, topik);
  if (!found) notFound();
  const t = await getMessages();
  const neighbour = (entry: typeof found.prev) => (entry ? { href: entry.href, title: entry.lesson.title } : null);
  return (
    <div className="page-enter flex max-w-[760px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/materi" className="pg-tap self-start text-[13px] font-bold text-primary underline-offset-4 hover:underline">
          {`${t.nav.materi} · Level ${found.level.number} ${t.item.levelName(found.level.name)}`}
        </Link>
        <PageTitle>
          <span lang="id">
            <MateriText text={found.lesson.title} />
          </span>
        </PageTitle>
      </div>
      <LessonView lesson={found.lesson} prev={neighbour(found.prev)} next={neighbour(found.next)} />
    </div>
  );
}
