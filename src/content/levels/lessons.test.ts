import { describe, expect, it } from "vitest";
import { findM365Functions } from "@/core/content/checks";
import { DATA_SHEET, LOAD_CHECK_SEED, levelModuleSchema, materiSegments, SHORTCUT_RE, type Lesson } from "@/core/content/level-module";
import { allLessons, findLesson, lessonHref, levels } from "./index";

/** Every text of a lesson that carries Materi markup. */
const marked = (lesson: Lesson): string[] => [
  lesson.title,
  lesson.summary,
  ...lesson.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ...lesson.syntax.args.map((a) => a.explain),
  ...lesson.examples.flatMap((e) => [e.title, e.result, e.note]),
  ...lesson.mistakes,
  ...lesson.shortcuts.map((k) => k.explain),
];

/** The Data headers (row 1) and scenario titles the questions of a level use. */
function questionNames(levelIndex: number): Set<string> {
  const level = levels[levelIndex];
  const names = new Set<string>();
  for (const scenario of level.scenarios) {
    names.add(scenario.title);
    for (const item of level.items) {
      const data = item.generate(LOAD_CHECK_SEED, scenario).cells[DATA_SHEET] ?? {};
      for (const [ref, value] of Object.entries(data)) if (/^[A-Z]+1$/.test(ref) && typeof value === "string") names.add(value);
    }
  }
  return names;
}

describe("Lessons (5.8)", () => {
  it("has the 19 approved topics, 6/5/5/3 over Levels 1–4", () => {
    expect(levels.map((level) => level.lessons?.length ?? 0)).toEqual([6, 5, 5, 3]);
    expect(allLessons()).toHaveLength(19);
  });

  it("gives every lesson ≥2 examples, a syntax with arguments, mistakes, and Excel 2021 functions only", () => {
    for (const { lesson } of allLessons()) {
      expect(lesson.examples.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.syntax.args.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.mistakes.length, lesson.id).toBeGreaterThan(0);
      for (const example of lesson.examples) {
        expect(example.formula.startsWith("="), lesson.id).toBe(true);
        for (const row of example.table.rows) expect(row.length, lesson.id).toBe(example.table.headers.length);
        expect(findM365Functions(example.formula), lesson.id).toEqual([]);
      }
    }
  });

  it("writes keys in Excel key names and closes every code span", () => {
    for (const { lesson } of allLessons()) {
      for (const shortcut of lesson.shortcuts) expect(shortcut.keys, lesson.id).toMatch(SHORTCUT_RE);
      for (const text of marked(lesson)) {
        expect((text.match(/`/g)?.length ?? 0) % 2, `${lesson.id}: ${text}`).toBe(0);
        for (const segment of materiSegments(text)) {
          if (segment.kind === "key") expect(segment.value, lesson.id).toMatch(SHORTCUT_RE);
          if (segment.kind === "text") expect(segment.value, lesson.id).not.toMatch(/\[\[|\]\]/);
        }
      }
    }
  });

  it.each(levels.map((level, index) => [level.id, index] as const))("%s: examples use none of the questions' columns or scenarios (R6)", (_id, index) => {
    const names = questionNames(index);
    for (const lesson of levels[index].lessons ?? []) {
      for (const example of lesson.examples) {
        for (const header of example.table.headers) expect(names.has(header), `${lesson.id}: ${header}`).toBe(false);
        expect(example.formula, lesson.id).not.toMatch(/Table1\[/);
      }
    }
  });

  it("links every Materi card with a lessonId to a lesson of its own level", () => {
    let linked = 0;
    for (const level of levels) {
      const ids = new Set((level.lessons ?? []).map((lesson) => lesson.id));
      for (const item of level.items) {
        for (const card of item.materi ?? []) {
          if (card.lessonId === undefined) continue;
          linked++;
          expect(ids.has(card.lessonId), `${card.id} → ${card.lessonId}`).toBe(true);
        }
      }
    }
    expect(linked).toBeGreaterThan(40);
  });

  it("finds a lesson with its neighbours across levels, and nothing for an unknown pair", () => {
    const first = findLesson("01-fondasi", "rumus-dan-alamat-sel");
    expect(first?.prev).toBeNull();
    expect(first?.next?.lesson.id).toBe("referensi-relatif-absolut");
    const lastOfL1 = findLesson("01-fondasi", "sort-filter-spill");
    expect(lastOfL1?.next?.href).toBe(lessonHref("02-logika", "operator-perbandingan"));
    expect(findLesson("04-cari-data", "match-dan-index")?.next).toBeNull();
    expect(findLesson("01-fondasi", "vlookup")).toBeNull();
    expect(findLesson("99-x", "isi-cepat")).toBeNull();
  });
});

describe("defineLevelModule lesson rules (5.8)", () => {
  const base = levels[0];
  const lesson = base.lessons![0];
  const parse = (patch: Record<string, unknown>) => levelModuleSchema.safeParse({ ...base, ...patch });
  const messages = (patch: Record<string, unknown>) => {
    const parsed = parse(patch);
    return parsed.success ? [] : parsed.error.issues.map((issue) => issue.message);
  };

  it("accepts the real level", () => {
    expect(parse({}).success).toBe(true);
  });

  it("rejects duplicate lesson ids", () => {
    expect(messages({ lessons: [lesson, lesson] }).join()).toContain("Duplicate lesson");
  });

  it("rejects a lesson with one example", () => {
    expect(parse({ lessons: [{ ...lesson, examples: [lesson.examples[0]] }] }).success).toBe(false);
  });

  it("rejects a Microsoft 365-only function", () => {
    const bad = { ...lesson, examples: [{ ...lesson.examples[0], formula: "=TEXTSPLIT(A2,\",\")" }, lesson.examples[1]] };
    expect(messages({ lessons: [bad] }).join()).toContain("Microsoft 365-only");
  });

  it("rejects a Materi card whose lessonId the level does not have", () => {
    expect(messages({ lessons: [] }).join()).toContain("which the level does not have");
  });
});
