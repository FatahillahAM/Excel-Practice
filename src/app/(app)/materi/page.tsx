import type { Metadata } from "next";
import { surfaceTitle } from "@/components/shell/nav-items";
import { lessonHref, levels } from "@/content/levels";
import { materiMessages } from "@/messages/id";
import { MateriBrowser } from "./materi-browser";
import type { MateriLevel } from "./materi-filter";
import { loadMateriStatus } from "./materi-status";

export const metadata: Metadata = { title: surfaceTitle(materiMessages.pageTitle) };

const MATERI: readonly MateriLevel[] = levels
  .filter((level) => (level.lessons ?? []).length > 0)
  .map((level) => ({
    id: level.id,
    number: level.number,
    name: level.name,
    functions: level.functions,
    topics: (level.lessons ?? []).map((lesson, index) => ({ id: lesson.id, number: index + 1, title: lesson.title, href: lessonHref(level.id, lesson.id) })),
  }));

/**
 * Materi (5.8, 9.5): every level's lessons, one link per topic, static from
 * the registry. The user's progress is not awaited here: the promise goes to
 * the client, which streams it into the strip and the level states.
 */
export default function MateriPage() {
  return (
    <div className="page-enter pg" lang="id">
      <MateriBrowser levels={MATERI} status={loadMateriStatus()} />
    </div>
  );
}
