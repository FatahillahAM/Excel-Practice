import { describe, expect, it } from "vitest";
import { checkSchema, isObjectQuestion, type Check } from "@/core/content/checks";
import { DATA_SHEET, materiSegments, SHORTCUT_RE, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { LAST_AVAILABLE_LEVEL } from "../index";
import { summary } from "./index";
import { AFTER, BEFORE, LOG_HEADERS, type LogRow } from "./parts";
import { practice1 } from "./practice-1";
import { practice2 } from "./practice-2";
import { practice3 } from "./practice-3";
import { practice4 } from "./practice-4";
import { practice5 } from "./practice-5";
import { scenarios, type SummaryScenario } from "./scenarios";
import { levelTest } from "./test";

/** The generated log (Data rows 2…) back as rows. */
function logOf(exam: GeneratedExam): LogRow[] {
  const data = exam.cells[DATA_SHEET];
  const out: LogRow[] = [];
  for (let r = 2; data[`A${r}`] !== undefined; r++) {
    const [date, machine, output, target, downtime, period] = ["A", "B", "C", "D", "E", "F"].map((c) => data[`${c}${r}`]);
    out.push({ date, machine, output, target, downtime, period } as LogRow);
  }
  return out;
}
const checksOf = <N extends Check["name"]>(exam: GeneratedExam, name: N) => exam.questions.flatMap((q) => q.checks).filter((c): c is Extract<Check, { name: N }> => c.name === name);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const avg = (values: number[]) => sum(values) / values.length;
const col = (exam: GeneratedExam, column: string, from: number, count: number) => Array.from({ length: count }, (_, i) => exam.cells[DATA_SHEET][`${column}${from + i}`]);
/** Downtime per machine, largest first. */
const ranked = (log: LogRow[]) =>
  [...new Set(log.map((r) => r.machine))].map((machine) => ({ machine, total: sum(log.filter((r) => r.machine === machine).map((r) => r.downtime)) })).sort((a, b) => b.total - a.total);

const ITEMS: [LevelItem<SummaryScenario>, string, number[]][] = [
  [practice1, "L09-P1", [30, 30, 40]],
  [practice2, "L09-P2", [25, 25, 20, 30]],
  [practice3, "L09-P3", [50, 50]],
  [practice4, "L09-P4", [50, 50]],
  [practice5, "L09-P5", [50, 50]],
  [levelTest, "L09-T", [15, 15, 20, 20, 15, 15]],
];

describe("L09 items", () => {
  it("is Level 9 Summary: 5 Practice + Test, hint quota 1, at least 10 scenarios, 5 lessons", () => {
    expect(summary.items.map((item) => item.id)).toEqual(ITEMS.map(([, id]) => id));
    expect(summary.hintQuota).toBe(1);
    expect(summary.scenarios.length).toBeGreaterThanOrEqual(10);
    expect(summary.lessons).toHaveLength(5);
  });

  it.each(ITEMS)("%#: points as planned; the log on Data A1:F (14–20 rows, both periods), answers from column H or an object question; prompts name the last row", (item, id, points) => {
    for (const scenario of scenarios) {
      const exam = item.generate(3, scenario);
      const log = logOf(exam);
      expect(exam.questions.map((q) => q.points), id).toEqual(points);
      expect(LOG_HEADERS.map((_, i) => exam.cells[DATA_SHEET][`${"ABCDEF"[i]}1`]), id).toEqual([...LOG_HEADERS]);
      expect(log.length, id).toBeGreaterThanOrEqual(14);
      expect(log.length, id).toBeLessThanOrEqual(20);
      expect(new Set(log.map((r) => r.period)), id).toEqual(new Set([BEFORE, AFTER]));
      for (const q of exam.questions) {
        for (const check of q.checks) expect(checkSchema.safeParse(check).success).toBe(true);
        if (isObjectQuestion(q)) expect([q.key, q.range.length <= 4], `${id} Q${q.number}`).toEqual([{}, true]);
        else expect(q.range.charCodeAt(0), `${id} Q${q.number}: answers from column H`).toBeGreaterThanOrEqual("H".charCodeAt(0));
        expect(q.prompt, `${id} Q${q.number}`).toContain(`baris 2 sampai ${log.length + 1}`);
      }
    }
  });

  it("every key is recomputed from the log", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const where = `${scenario.id} seed ${seed}`;
        const p1 = practice1.generate(seed, scenario);
        const l1 = logOf(p1);
        const out1 = sum(l1.map((r) => r.output));
        const tgt1 = sum(l1.map((r) => r.target));
        expect(p1.questions.map((q) => q.key), where).toEqual([{ I2: out1 }, { I3: tgt1 }, { I4: out1 / tgt1 }]);

        const p2 = practice2.generate(seed, scenario);
        const l2 = logOf(p2);
        const of = (period: string) => l2.filter((r) => r.period === period);
        const a = [avg(of(BEFORE).map((r) => r.output)), avg(of(AFTER).map((r) => r.output))];
        const d = [sum(of(BEFORE).map((r) => r.downtime)), sum(of(AFTER).map((r) => r.downtime))];
        expect(p2.questions.map((q) => q.key), where).toEqual([
          { I2: a[0], J2: a[1] },
          { I3: d[0], J3: d[1] },
          { K2: a[1] - a[0], K3: d[1] - d[0] },
          { L2: (a[1] - a[0]) / a[0], L3: (d[1] - d[0]) / d[0] },
        ]);

        const p3 = practice3.generate(seed, scenario);
        const r3 = ranked(logOf(p3));
        expect(new Set(r3.map((r) => r.total)).size, `${where}: no ties`).toBe(r3.length);
        expect(r3.length).toBeGreaterThanOrEqual(6);
        // The given table is the SUMIFS of the log, per machine.
        for (let i = 0; i < r3.length; i++) expect(r3.find((r) => r.machine === p3.cells[DATA_SHEET][`H${i + 2}`])!.total).toBe(p3.cells[DATA_SHEET][`I${i + 2}`]);
        expect(Object.values(p3.questions[0].key), where).toEqual(r3.slice(0, 5).map((r) => r.total));
        expect(Object.values(p3.questions[1].key), where).toEqual(r3.slice(0, 5).map((r) => r.machine));

        const p4 = practice4.generate(seed, scenario);
        const l4 = logOf(p4);
        const dates = [...new Set(l4.map((r) => r.date))];
        expect(col(p4, "H", 2, dates.length)).toEqual(dates);
        expect(Object.values(p4.questions[0].key), where).toEqual(dates.map((date) => sum(l4.filter((r) => r.date === date).map((r) => r.output))));
        expect(checksOf(p4, "chart_present"), where).toEqual([{ name: "chart_present", chartType: "line", values: `Data!I2:I${dates.length + 1}`, categories: `Data!H2:H${dates.length + 1}` }]);

        const p5 = practice5.generate(seed, scenario);
        const l5 = logOf(p5);
        const [cf, bars] = checksOf(p5, "conditional_format");
        expect(cf.range).toBe(`C2:C${l5.length + 1}`);
        expect(bars).toEqual({ name: "conditional_format", range: `E2:E${l5.length + 1}`, rule: { type: "dataBar" } });
        const threshold = (cf.rule as { value: number }).value;
        expect(threshold % 10).toBe(0);
        expect(p5.questions[0].prompt).toContain(`kurang dari ${threshold}`);
        const below = l5.filter((r) => r.output < threshold).length;
        expect(below > 0 && below < l5.length && l5.every((r) => r.output !== threshold), where).toBe(true);

        const t = levelTest.generate(seed, scenario);
        const lt = logOf(t);
        const ofT = (period: string) => lt.filter((r) => r.period === period).map((r) => r.output);
        const rt = ranked(lt);
        expect(t.questions[0].key).toEqual({ I2: sum(lt.map((r) => r.output)) });
        expect(t.questions[1].key).toEqual({ I3: sum(lt.map((r) => r.output)) / sum(lt.map((r) => r.target)) });
        expect(t.questions[2].key).toEqual({ I6: avg(ofT(BEFORE)), I7: avg(ofT(AFTER)) });
        expect(t.questions[3].key).toEqual({ I10: rt[0].total, I11: rt[1].total, I12: rt[2].total, J10: rt[0].machine, J11: rt[1].machine, J12: rt[2].machine });
        const tDates = [...new Set(lt.map((r) => r.date))];
        expect(col(t, "Q", 2, tDates.length)).toEqual(tDates.map((date) => sum(lt.filter((r) => r.date === date).map((r) => r.output))));
        expect(checksOf(t, "chart_present")[0]).toMatchObject({ values: `Data!Q2:Q${tDates.length + 1}`, categories: `Data!P2:P${tDates.length + 1}` });
        expect(checksOf(t, "conditional_format")[0].range).toBe(`C2:C${lt.length + 1}`);
      }
    }
  });

  it.each(ITEMS)("%#: draws different data for two attempts", (item) => {
    expect(item.generate(1, scenarios[0]).cells).not.toEqual(item.generate(2, scenarios[0]).cells);
  });
});

describe("L09 Materi", () => {
  const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
  it("gives every Practice 2–4 cards linked to a Level 9 lesson, the Test none, keys in Excel key names", () => {
    const lessons = new Set(summary.lessons!.map((lesson) => lesson.id));
    for (const item of summary.items) {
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

  it("the registry ends at Level 9 (Ujian Akhir Under Construction)", () => {
    expect(LAST_AVAILABLE_LEVEL).toBe(9);
  });
});
