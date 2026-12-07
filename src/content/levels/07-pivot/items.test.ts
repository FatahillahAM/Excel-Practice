import { describe, expect, it } from "vitest";
import type { Check } from "@/core/content/checks";
import { DATA_SHEET, materiSegments, SHORTCUT_RE, type GeneratedExam, type LevelItem, type LevelModule, type MateriCard } from "@/core/content/level-module";
import { availableLevelsComplete, canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { levels } from "../index";
import { pivot } from "./index";
import { LOG_HEADERS, PARAM_CELL, PIVOT_ANCHOR, pivotKey, type LogRow } from "./parts";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { scenarios, type PivotScenario } from "./scenarios";
import { levelTest } from "./test";

/** The generated log (Data rows 2…) back as rows. */
function logOf(exam: GeneratedExam): LogRow[] {
  const data = exam.cells[DATA_SHEET];
  const out: LogRow[] = [];
  for (let r = 2; data[`A${r}`] !== undefined; r++) {
    const [code, machine, product, shift, qty, rejects] = ["A", "B", "C", "D", "E", "F"].map((c) => data[`${c}${r}`]);
    out.push({ code, machine, product, shift, qty, rejects } as LogRow);
  }
  return out;
}
const checkOf = <N extends Check["name"]>(exam: GeneratedExam, name: N) =>
  exam.questions.flatMap((q) => q.checks).filter((c): c is Extract<Check, { name: N }> => c.name === name);

const ITEMS: [LevelItem<PivotScenario>, string, number[]][] = [
  [practice1, "L07-P1", [50, 50]],
  [practice2, "L07-P2", [35, 25, 40]],
  [practice3, "L07-P3", [50, 50]],
  [practice4, "L07-P4", [30, 30, 40]],
  [practice5, "L07-P5", [30, 35, 35]],
  [levelTest, "L07-T", [20, 25, 15, 15, 15, 10]],
];

describe("L07 items", () => {
  it("is Level 7 PivotTable: 5 Practice + Test, hint quota 2, at least 10 scenarios", () => {
    expect(pivot.items.map((item) => item.id)).toEqual(ITEMS.map(([, id]) => id));
    expect(pivot.hintQuota).toBe(2);
    expect(pivot.scenarios.length).toBeGreaterThanOrEqual(10);
    expect(pivot.lessons).toHaveLength(5);
  });

  it.each(ITEMS)("%#: points as planned, every question a pivot question on the anchor with an empty key", (item, id, points) => {
    for (const scenario of scenarios) {
      const exam = item.generate(3, scenario);
      expect(exam.questions.map((q) => q.points), id).toEqual(points);
      for (const q of exam.questions) {
        expect([q.sheet, q.range, q.key], `${id} Q${q.number}`).toEqual([DATA_SHEET, PIVOT_ANCHOR, {}]);
        expect(q.checks.every((c) => c.name.startsWith("pivot") || c.name === "slicer_present"), `${id} Q${q.number}`).toBe(true);
      }
      expect(exam.cells[DATA_SHEET][PIVOT_ANCHOR], id).toBeUndefined();
      expect(LOG_HEADERS.map((_, i) => exam.cells[DATA_SHEET][`${"ABCDEF"[i]}1`]), id).toEqual([...LOG_HEADERS]);
    }
  });

  it.each(ITEMS)("%#: every expected value is recomputed from the log (filtered by the parameter cell)", (item, id) => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const exam = item.generate(seed, scenario);
        const log = logOf(exam);
        const param = exam.cells[DATA_SHEET][PARAM_CELL];
        const filters = [...checkOf(exam, "pivot_filter")];
        for (const f of filters) expect(f.item, id).toBe(param);
        for (const values of checkOf(exam, "pivot_values")) {
          const filter = filters.find((f) => values.pivot.filters.includes(f.field) || values.pivot.rows.concat(values.pivot.columns).every((r) => r !== f.field));
          const rows = filter === undefined ? log : log.filter((row) => String(row[({ Mesin: "machine", Produk: "product", Shift: "shift" } as Record<string, keyof LogRow>)[filter.field]]) === filter.item);
          expect(values.expected, `${id} ${scenario.id} seed ${seed}`).toEqual(pivotKey(rows, values.pivot));
          expect(new Set(values.expected.map((c) => c.value)).size, id).toBeGreaterThan(1);
        }
      }
    }
  });

  it.each(ITEMS)("%#: draws different data for two attempts", (item) => {
    expect(item.generate(1, scenarios[0]).cells).not.toEqual(item.generate(2, scenarios[0]).cells);
  });
});

describe("L07 Materi", () => {
  const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
  it("gives every Practice 2–4 cards linked to a Level 7 lesson, the Test none, keys in Excel key names", () => {
    const lessons = new Set(pivot.lessons!.map((lesson) => lesson.id));
    for (const item of pivot.items) {
      if (item.kind === "test") {
        expect(item.materi, item.id).toBeUndefined();
        continue;
      }
      expect(item.materi!.length, item.id).toBeGreaterThanOrEqual(2);
      expect(item.materi!.length, item.id).toBeLessThanOrEqual(4);
      for (const card of item.materi!) {
        expect(lessons.has(card.lessonId!), card.id).toBe(true);
        for (const segment of materiSegments(cardText(card))) if (segment.kind === "key") expect(segment.value, card.id).toMatch(SHORTCUT_RE);
      }
    }
  });
});

describe("the real L07 gate (registry: L01–L08)", () => {
  const real = levels as unknown as LevelModule[];
  const at = (itemId: string, score: number): GradedAttempt => ({ id: `${itemId}-${score}`, itemId, score, startedAt: "2026-12-03T01:00:00Z", receivedAt: "2026-12-03T01:10:00Z" });
  const practices = (level: number) => [1, 2, 3, 4, 5].map((n) => at(`L0${level}-P${n}`, 10));
  const passed = [1, 2, 3, 4, 5].flatMap((n) => [...practices(n), at(`L0${n}-T`, 80)]);

  it("Level 7 opens once Test L06 passes; its Test after five practices; passing it opens Level 8 (6.5), Level 9 Under Construction", () => {
    const l06 = [...passed, ...practices(6)];
    expect(canStart(levelProgress([...l06, at("L06-T", 79)], real), real, "L07-P1")).toEqual({ ok: false, reason: "level_locked" });
    const open = [...l06, at("L06-T", 80)];
    expect(canStart(levelProgress(open, real), real, "L07-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(levelProgress([...open, ...practices(7).slice(0, 4)], real), real, "L07-T")).toEqual({ ok: false, reason: "test_locked", toGo: 1 });
    const done = levelProgress([...open, ...practices(7), at("L07-T", 80)], real);
    expect(done.map((level) => level.state)).toEqual([...Array(7).fill("passed"), "active", "under_construction"]);
    expect(availableLevelsComplete(done)).toBe(false);
    expect(canStart(done, real, "L08-P1")).toEqual({ ok: true, practiceAgain: false });
    expect(canStart(done, real, "L09-P1")).toEqual({ ok: false, reason: "under_construction" });
  });
});
