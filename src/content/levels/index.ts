import { LOAD_CHECK_SEED, itemFromId, sameTip, type LevelItem, type LevelItemKind, lessonPath, resolveLessonRef, type Lesson, type LevelModule, type MateriCard, type Scenario, type Tip } from "@/core/content/level-module";
import { CURRICULUM, lastAvailableLevel } from "@/core/progress/level-progress";
import { fondasi } from "./01-fondasi";
import { logika } from "./02-logika";
import { hitungBersyarat } from "./03-hitung-bersyarat";
import { cariData } from "./04-cari-data";
import { rapikanData } from "./05-rapikan-data";
import { rumusModern } from "./06-rumus-modern";
import { pivot } from "./07-pivot";
import { lintasFile } from "./08-lintas-file";
import { summary } from "./09-summary";
import { finalExam } from "@/content/final-exam";

/**
 * Throws when one Tip id has different content in two levels (the Tips
 * collection keys cards by id). Every item × scenario of each level is
 * generated at `LOAD_CHECK_SEED` (`defineLevelModule` already proved the
 * other seeds agree within a level).
 */
export function assertTipsAgreeAcrossLevels(modules: readonly { id: string; scenarios: readonly Scenario[]; items: readonly Pick<LevelItem, "generate">[] }[]): void {
  const tips = new Map<string, { tip: Tip; level: string }>();
  for (const level of modules) {
    for (const item of level.items) {
      for (const scenario of level.scenarios) {
        for (const question of item.generate(LOAD_CHECK_SEED, scenario).questions) {
          const seen = tips.get(question.tip.id);
          if (seen === undefined) tips.set(question.tip.id, { tip: question.tip, level: level.id });
          else if (seen.level !== level.id && !sameTip(seen.tip, question.tip)) {
            throw new Error(`Tip ${question.tip.id} differs between levels ${seen.level} and ${level.id} (one id, one Tip)`);
          }
        }
      }
    }
  }
}

/**
 * The level registry (AD-2): the only list of levels. The Level Map, gates
 * and Start read it; engine code never branches on a level id.
 */
export const levels: readonly LevelModule[] = [fondasi, logika, hitungBersyarat, cariData, rapikanData, rumusModern, pivot, lintasFile, summary];
assertTipsAgreeAcrossLevels(levels);
assertLessonRefsResolve(levels);

/**
 * The final exam (Ujian Akhir, epic 7): one item, `UA`, kept apart from
 * `levels` (it is not Level 10) in `src/content/final-exam` (7.4). 60 minutes
 * enforced by the database (`attempts.deadline_at`, migration
 * 20261208000001; the dev project may shorten it for Preview through
 * `app_meta.final_exam_time_limit_s`), no hints. Its Tips agree with the
 * levels' (one id, one Tip).
 */
export { FINAL_EXAM, finalExam, finalExamLabel } from "@/content/final-exam";
assertTipsAgreeAcrossLevels([...levels, { id: finalExam.id, scenarios: finalExam.scenarios, items: [finalExam.item] }]);

/** The last level of the registry that can be played (`lastAvailableLevel`): its passed Test says the next level is coming soon. */
export const LAST_AVAILABLE_LEVEL = lastAvailableLevel(levels);

/** Throws when a Materi card's `lessonId` names a lesson no level has (5.8; cross-level refs `02-logika/countif`). */
export function assertLessonRefsResolve(modules: readonly LevelModule[]): void {
  const known = new Set(modules.flatMap((level) => (level.lessons ?? []).map((lesson) => `${level.id}/${lesson.id}`)));
  for (const level of modules) {
    for (const item of level.items) {
      for (const card of item.materi ?? []) {
        if (card.lessonId === undefined) continue;
        const ref = resolveLessonRef(card.lessonId, level.id);
        if (!known.has(`${ref.levelId}/${ref.lessonId}`)) {
          throw new Error(`Materi card ${card.id} (${item.id}) links lesson ${card.lessonId}, which no level has`);
        }
      }
    }
  }
}

export interface FoundItem {
  level: LevelModule;
  item: LevelItem;
}

/** The level and item with this item id (`L01-P1`), or `null` when no level has it. */
export function findItem(itemId: string): FoundItem | null {
  for (const level of levels) {
    const item = level.items.find((candidate) => candidate.id === itemId);
    if (item) return { level, item };
  }
  return null;
}

/** What Results, History and Exam show about an item: its kind and number, and its level. */
export interface ItemView {
  item: { kind: LevelItemKind; number: number } | null;
  level: { number: number; name: string } | null;
  /** The item's Materi cards (a Practice in the registry), else empty: the Exam screen's Materi button (5.7). */
  materi: readonly MateriCard[];
}

/**
 * The item and level of `itemId` from the registry; for an id the registry
 * no longer has (`L03-T` of a removed item), from the id itself (`itemFromId`)
 * and the curriculum's level name, so a Test still reads "Test passed" (no
 * stored kind, no migration). Both `null` for an id that is neither.
 */
export function itemView(itemId: string): ItemView {
  const found = findItem(itemId);
  if (found) {
    return {
      item: { kind: found.item.kind, number: found.item.number },
      level: { number: found.level.number, name: found.level.name },
      materi: found.item.kind === "practice" ? (found.item.materi ?? []) : [],
    };
  }
  const item = itemFromId(itemId);
  const level = item === null ? undefined : CURRICULUM.find((entry) => entry.number === Number(itemId.slice(1, 3)));
  return { item, level: level ? { number: level.number, name: level.name } : null, materi: [] };
}

/** A lesson with its level (5.8): what the Materi pages read. */
export interface LessonEntry {
  level: LevelModule;
  lesson: Lesson;
  /** `/materi/<level id>/<lesson id>`. */
  href: string;
}

/** The Materi page of a level's lesson. */
export function lessonHref(levelId: string, lessonId: string): string {
  return lessonPath(levelId, lessonId);
}

/** Every lesson of every level, in reading order (level, then the level's own order). */
export function allLessons(): LessonEntry[] {
  return levels.flatMap((level) => (level.lessons ?? []).map((lesson) => ({ level, lesson, href: lessonHref(level.id, lesson.id) })));
}

/** The lesson at `/materi/<levelId>/<lessonId>` with its neighbours across levels, or `null` for an unknown pair. */
export function findLesson(levelId: string, lessonId: string): (LessonEntry & { prev: LessonEntry | null; next: LessonEntry | null }) | null {
  const all = allLessons();
  const index = all.findIndex((entry) => entry.level.id === levelId && entry.lesson.id === lessonId);
  if (index === -1) return null;
  return { ...all[index], prev: all[index - 1] ?? null, next: all[index + 1] ?? null };
}
