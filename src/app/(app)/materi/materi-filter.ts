import { materiSegments } from "@/core/content/level-module";
import { searchForm } from "@/core/content/search";

/** A level as the Materi page lists it: plain data from the registry. */
export interface MateriLevel {
  id: string;
  number: number;
  name: string;
  functions: readonly string[];
  topics: readonly MateriTopic[];
}

export interface MateriTopic {
  id: string;
  /** 1…n in the level; kept while a search hides others. */
  number: number;
  /** With Materi markup. */
  title: string;
  href: string;
}

export interface ShownLevel {
  level: MateriLevel;
  topics: readonly MateriTopic[];
  /** Only a function matched: the card then names all of its functions. */
  byFunction: boolean;
}

const titleForm = (title: string) => searchForm(materiSegments(title).map((segment) => segment.value).join(""));

/**
 * The levels and topics to show: the level chip AND the search. A level whose
 * name matches shows all its topics; else the topics whose title matches;
 * else, when one of its functions matches, all of them again.
 */
export function filterMateri(levels: readonly MateriLevel[], { level, query }: { level: number | "all"; query: string }): ShownLevel[] {
  const needle = searchForm(query);
  return levels.flatMap((entry): ShownLevel[] => {
    if (level !== "all" && entry.number !== level) return [];
    if (needle === "" || searchForm(entry.name).includes(needle)) return [{ level: entry, topics: entry.topics, byFunction: false }];
    const topics = entry.topics.filter((topic) => titleForm(topic.title).includes(needle));
    if (topics.length > 0) return [{ level: entry, topics, byFunction: false }];
    return entry.functions.some((name) => searchForm(name).includes(needle)) ? [{ level: entry, topics: entry.topics, byFunction: true }] : [];
  });
}
