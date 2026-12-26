import { describe, expect, it } from "vitest";
import { findM365Functions } from "@/core/content/checks";
import { DATA_SHEET, MAX_MATERI_CARDS, MIN_MATERI_CARDS, resolveLessonRef, TOTAL_POINTS, type GeneratedExam, type LevelItem } from "@/core/content/level-module";
import { finalExam, levels } from "./index";
import { coversOutcomes, type Outcomes as LogikaOutcomes } from "./02-logika/batches";
import * as l02p1 from "./02-logika/practice-1";
import * as l02p2 from "./02-logika/practice-2";
import * as l02p3 from "./02-logika/practice-3";
import * as l02p4 from "./02-logika/practice-4";
import * as l02p5 from "./02-logika/practice-5";
import * as l02t from "./02-logika/test";
import { showsOutcome as showsL03, type Outcomes as HitungOutcomes } from "./03-hitung-bersyarat/batches";
import * as l03p1 from "./03-hitung-bersyarat/practice-1";
import * as l03p2 from "./03-hitung-bersyarat/practice-2";
import * as l03p3 from "./03-hitung-bersyarat/practice-3";
import * as l03p4 from "./03-hitung-bersyarat/practice-4";
import * as l03p5 from "./03-hitung-bersyarat/practice-5";
import * as l03t from "./03-hitung-bersyarat/test";
import { showsOutcome as showsL04, type Outcomes as CariOutcomes } from "./04-cari-data/parts";
import * as l04p1 from "./04-cari-data/practice-1";
import * as l04p2 from "./04-cari-data/practice-2";
import * as l04p3 from "./04-cari-data/practice-3";
import * as l04p4 from "./04-cari-data/practice-4";
import * as l04p5 from "./04-cari-data/practice-5";
import * as l04t from "./04-cari-data/test";
import { variedKeys } from "./05-rapikan-data/parts";
import { variedKeys as variedL06 } from "./06-rumus-modern/parts";
import { isObjectQuestion, isPivotQuestion, isSummaryObjectQuestion } from "@/core/content/checks";
import { PIVOT_ANCHOR, variedPivotKeys } from "./07-pivot/parts";
import { variedKeys as variedL09 } from "./09-summary/parts";

/** Two seeds per item × scenario: enough to prove the seed changes Data, cheap enough for CI. */
const SEEDS = [1, 2] as const;

/**
 * The per-level key checks that already exist (5.3–5.5): each key value must
 * show its question's expected outcomes. L01 has no outcome table; its keys
 * are checked by the golden fixtures (`01-fondasi/golden.test.ts`).
 */
const KEY_CHECKS: Record<string, (exam: GeneratedExam) => boolean> = {};
const logika = (id: string, outcomes: LogikaOutcomes) => (KEY_CHECKS[id] = (exam) => coversOutcomes(exam.questions, outcomes));
const per = (id: string, outcomes: HitungOutcomes | CariOutcomes, shows: typeof showsL03 | typeof showsL04) =>
  (KEY_CHECKS[id] = (exam) =>
    exam.questions.length === outcomes.length &&
    exam.questions.every((question, i) => outcomes[i].every((outcome) => (shows as (k: typeof question.key, o: unknown, e: GeneratedExam) => boolean)(question.key, outcome, exam))));
logika("L02-P1", l02p1.P1_OUTCOMES);
logika("L02-P2", l02p2.P2_OUTCOMES);
logika("L02-P3", l02p3.P3_OUTCOMES);
logika("L02-P4", l02p4.P4_OUTCOMES);
logika("L02-P5", l02p5.P5_OUTCOMES);
logika("L02-T", l02t.TEST_OUTCOMES);
per("L03-P1", l03p1.P1_OUTCOMES, showsL03);
per("L03-P2", l03p2.P2_OUTCOMES, showsL03);
per("L03-P3", l03p3.P3_OUTCOMES, showsL03);
per("L03-P4", l03p4.P4_OUTCOMES, showsL03);
per("L03-P5", l03p5.P5_OUTCOMES, showsL03);
per("L03-T", l03t.TEST_OUTCOMES, showsL03);
per("L04-P1", l04p1.P1_OUTCOMES, showsL04);
per("L04-P2", l04p2.P2_OUTCOMES, showsL04);
per("L04-P3", l04p3.P3_OUTCOMES, showsL04);
per("L04-P4", l04p4.P4_OUTCOMES, showsL04);
per("L04-P5", l04p5.P5_OUTCOMES, showsL04);
per("L04-T", l04t.TEST_OUTCOMES, showsL04);
// L05 (6.2): every question's keys are varied (one typed value copied down cannot pass); the keys themselves are recomputed in each item's test.
for (const id of ["L05-P1", "L05-P2", "L05-P3", "L05-P4", "L05-P5", "L05-T"]) KEY_CHECKS[id] = (exam) => exam.questions.every((question) => variedKeys(question.key));
// L06 (6.3): every list answer (a spill) has varied keys over two rows or more; one-cell answers (a count, a LET result) have one key. The keys themselves are recomputed in each item's test.
for (const id of ["L06-P1", "L06-P2", "L06-P3", "L06-P4", "L06-P5", "L06-T"]) {
  KEY_CHECKS[id] = (exam) =>
    exam.questions.every((question) => variedL06(question.key) && (question.checks.some((check) => check.name === "spills") ? Object.keys(question.key).length >= 2 : Object.keys(question.key).length === 1));
}

// L07 (6.4): every question is a pivot question (anchor H3, empty key); every pivot_values check has varied keys over two cells or more. The keys themselves are recomputed in each item's test.
for (const id of ["L07-P1", "L07-P2", "L07-P3", "L07-P4", "L07-P5", "L07-T"]) {
  KEY_CHECKS[id] = (exam) =>
    exam.questions.every(
      (question) =>
        isPivotQuestion(question) &&
        question.range === PIVOT_ANCHOR &&
        Object.keys(question.key).length === 0 &&
        question.checks.every((check) => check.name !== "pivot_values" || variedPivotKeys(check.expected)),
    ) && exam.questions.some((question) => question.checks.some((check) => check.name === "pivot_values"));
}

// L08 (6.5): every question reads another workbook (any name: the checks carry no `file`) through
// `external_link`, `pivot_source_external` or `query_source_file`, or grades the PivotTable that does (pivot_values,
// pivot_present); keys are varied (one value typed everywhere cannot pass). The keys themselves are recomputed in each item's test.
const SOURCE_CHECKS = new Set(["external_link", "pivot_source_external", "query_source_file"]);
for (const id of ["L08-P1", "L08-P2", "L08-P3", "L08-P4", "L08-P5", "L08-T"]) {
  KEY_CHECKS[id] = (exam) =>
    exam.questions.every((question) => {
      const sources = question.checks.filter((check) => SOURCE_CHECKS.has(check.name));
      const namesFile = sources.every((check) => !("file" in check));
      if (isPivotQuestion(question)) return namesFile && question.checks.every((check) => check.name !== "pivot_values" || variedPivotKeys(check.expected));
      return sources.length > 0 && namesFile && variedKeys(question.key);
    }) && exam.questions.some((question) => question.checks.some((check) => SOURCE_CHECKS.has(check.name)));
}

// L09 (6.6): every question is either a value question (keys varied: one value typed everywhere cannot pass) or a
// chart / conditional formatting question (one anchor cell, empty key); P4, P5 and the Test grade such an object.
// The keys themselves are recomputed in the level's items.test.ts.
for (const id of ["L09-P1", "L09-P2", "L09-P3", "L09-P4", "L09-P5", "L09-T"]) {
  KEY_CHECKS[id] = (exam) =>
    exam.questions.every((question) =>
      isObjectQuestion(question) ? isSummaryObjectQuestion(question) && Object.keys(question.key).length === 0 && !question.range.includes(":") : variedL09(question.key),
    ) && (["L09-P1", "L09-P2", "L09-P3"].includes(id) || exam.questions.some(isSummaryObjectQuestion));
}

/** Every text of a generated exam a learner reads: cells, prompts, hints and Tips. */
function examTexts(exam: GeneratedExam): string[] {
  const cells = Object.values(exam.cells).flatMap((sheet) => Object.values(sheet).filter((value): value is string => typeof value === "string"));
  const questions = exam.questions.flatMap((q) => [q.prompt, ...q.hints, q.tip.title, q.tip.body, ...q.tip.shortcuts]);
  return [...cells, ...questions];
}

/** Every text of an item's Materi cards. */
function materiTexts(item: LevelItem): string[] {
  return (item.materi ?? []).flatMap((card) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps, ...card.shortcuts]);
}

const ITEMS = levels.flatMap((level) => level.items.map((item) => [item.id, level, item] as const));
const knownLessons = new Set(levels.flatMap((level) => (level.lessons ?? []).map((lesson) => `${level.id}/${lesson.id}`)));

describe("every item of Levels 1–9 (5.6, 6.2, 6.3, 6.4, 6.5, 6.6)", () => {
  it("has 45 Practice and 9 Test items, each with a key check", () => {
    expect(ITEMS.filter(([, , item]) => item.kind === "practice")).toHaveLength(45);
    expect(ITEMS.filter(([, , item]) => item.kind === "test")).toHaveLength(9);
    expect(ITEMS.filter(([id]) => !id.startsWith("L01-")).every(([id]) => KEY_CHECKS[id] !== undefined)).toBe(true);
  });

  it.each(ITEMS)("%s: 100 points, no Microsoft 365-only function, seeds change Data, keys match the level's outcomes", (id, level, item) => {
    const keyCheck = KEY_CHECKS[id];
    for (const scenario of level.scenarios) {
      const [a, b] = SEEDS.map((seed) => item.generate(seed, scenario));
      for (const [seed, exam] of [[SEEDS[0], a], [SEEDS[1], b]] as const) {
        const where = `${id} ${scenario.id} seed ${seed}`;
        expect(exam.questions.reduce((sum, q) => sum + q.points, 0), where).toBe(TOTAL_POINTS);
        for (const text of examTexts(exam)) expect(findM365Functions(text), where).toEqual([]);
        expect(item.generate(seed, scenario), `${where}: deterministic`).toEqual(exam);
        if (keyCheck) expect(keyCheck(exam), `${where}: keys show every expected outcome`).toBe(true);
      }
      expect(a.cells[DATA_SHEET], `${id} ${scenario.id}: seeds 1 and 2 give the same Data`).not.toEqual(b.cells[DATA_SHEET]);
    }
  });

  it.each(ITEMS)("%s: Materi rules (Test none; Practice 2–4 cards, lessons resolve, no Microsoft 365-only function)", (id, level, item) => {
    if (item.kind === "test") {
      expect(item.materi, id).toBeUndefined();
      return;
    }
    const cards = item.materi ?? [];
    expect(cards.length, id).toBeGreaterThanOrEqual(MIN_MATERI_CARDS);
    expect(cards.length, id).toBeLessThanOrEqual(MAX_MATERI_CARDS);
    for (const card of cards) {
      if (card.lessonId === undefined) continue;
      const ref = resolveLessonRef(card.lessonId, level.id);
      expect(knownLessons.has(`${ref.levelId}/${ref.lessonId}`), `${id} ${card.id} → ${card.lessonId}`).toBe(true);
    }
    for (const text of materiTexts(item)) expect(findM365Functions(text), id).toEqual([]);
  });

  it("lessons use no Microsoft 365-only function in any text", () => {
    for (const level of levels) {
      for (const lesson of level.lessons ?? []) {
        expect(findM365Functions(JSON.stringify(lesson)), `${level.id}/${lesson.id}`).toEqual([]);
      }
    }
  });
});

// The final exam (7.4): not a level item, held to the same rules where they apply (100 points, Excel 2021 only,
// deterministic, the seed changes the data); no Materi and no hints. Value questions have varied keys and read
// another workbook (any name) where they are about the moved files; object questions have one anchor and an empty key.
describe("the final exam UA (7.4)", () => {
  const KEYS = (exam: GeneratedExam) =>
    exam.questions.every((question) => {
      const sources = question.checks.filter((check) => SOURCE_CHECKS.has(check.name));
      if (sources.some((check) => "file" in check)) return false;
      if (isObjectQuestion(question)) return Object.keys(question.key).length === 0 && !question.range.includes(":");
      return variedKeys(question.key);
    }) && exam.questions.filter((question) => question.checks.some((check) => SOURCE_CHECKS.has(check.name))).length === 4;

  it.each(finalExam.scenarios.map((scenario) => [scenario.id, scenario] as const))("%s: 100 points, no Microsoft 365-only function, no hints, seeds change the data, keys varied", (_, scenario) => {
    const [a, b] = SEEDS.map((seed) => finalExam.item.generate(seed, scenario));
    for (const [seed, exam] of [[SEEDS[0], a], [SEEDS[1], b]] as const) {
      const where = `UA ${scenario.id} seed ${seed}`;
      expect(exam.questions.reduce((sum, q) => sum + q.points, 0), where).toBe(TOTAL_POINTS);
      for (const text of examTexts(exam)) expect(findM365Functions(text), where).toEqual([]);
      expect(exam.questions.every((q) => q.hints.length === 0), `${where}: no hints`).toBe(true);
      expect(finalExam.item.generate(seed, scenario), `${where}: deterministic`).toEqual(exam);
      expect(KEYS(exam), `${where}: keys`).toBe(true);
    }
    expect(a.cells, `UA ${scenario.id}: seeds 1 and 2 give the same data`).not.toEqual(b.cells);
    expect("materi" in finalExam.item, "UA has no Materi").toBe(false);
  });
});
