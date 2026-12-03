import { expect } from "vitest";
import { expandRange } from "@/core/content/a1";
import { DATA_SHEET, generatedExamSchema, INSTRUCTIONS_CELLS, type ExamCellValue, type GeneratedExam, type LevelItem, type Tip } from "@/core/content/level-module";
import { scenarios, type RapikanScenario } from "../scenarios";

/**
 * Test only: the content rules every L05 item is held to (the pattern of
 * L04's `content-checks.ts`), so each item test names only what is its own:
 * points, Tips, the formulas hints must not give away, the keys.
 */

export const SEEDS = [1, 2, 3, 4, 5];

/** Uppercase, no spaces, no backticks: how a formula is compared inside hint text. */
export const normalize = (text: string) => text.replace(/[\s`]+/g, "").toUpperCase();

export interface ItemRules {
  item: LevelItem<RapikanScenario>;
  points: number[];
  tips: readonly Tip[];
  /** Whole answer formulas (top cell, no `=`) that no hint, Tip title or body may contain. */
  formulas: string[];
}

/** The rows of the item's data: the first column's values down from row 2. */
export function lastDataRow(exam: GeneratedExam): number {
  const data = exam.cells[DATA_SHEET];
  let row = 2;
  while (data[`A${row + 1}`] !== undefined) row++;
  return row;
}

/**
 * Every scenario × seed: a valid exam of 100 points with the declared points,
 * two hints per question (hint quota 2) and the Tip of each question, the
 * Finish line after the prompts, every prompt naming the data's last row
 * ("Data produksi ada di baris 2 sampai {N}.") before its closing sentence,
 * no answer formula or required reference in hints or Tips, quoted words in a
 * prompt that are a Data header (row 1), no `$` or F4 key in a prompt, and
 * answer cells left empty.
 */
export function expectItemRules({ item, points, tips, formulas }: ItemRules): void {
  const forbidden = formulas.map(normalize);
  for (const scenario of scenarios) {
    for (const seed of SEEDS) {
      const where = `${item.id} ${scenario.id} seed ${seed}`;
      const exam = item.generate(seed, scenario);
      const parsed = generatedExamSchema.safeParse(exam);
      expect(parsed.success, parsed.success ? where : `${where}: ${parsed.error.message}`).toBe(true);
      expect(exam.questions.map((q) => q.points), where).toEqual(points);
      expect(exam.questions.map((q) => q.hints.length), where).toEqual(points.map(() => 2));
      exam.questions.forEach((q, i) => expect(q.tip, `${where} Q${q.number}`).toEqual(tips[i]));
      const instructions = exam.cells.Instructions;
      expect(instructions[INSTRUCTIONS_CELLS.lines[exam.questions.length]], where).toMatch(/^Kalau sudah selesai, klik Finish/);
      const headers = new Set(Object.entries(exam.cells.Data).filter(([ref]) => /^[A-Z]+1$/.test(ref)).map(([, value]) => value));
      const rows = `Data produksi ada di baris 2 sampai ${lastDataRow(exam)}.`;
      for (const question of exam.questions) {
        const refs = question.checks.flatMap((check) => (check.name === "uses_reference" ? [check.ref] : []));
        for (const text of [...question.hints, question.tip.title, question.tip.body]) {
          for (const formula of forbidden) expect(normalize(text), `${where} Q${question.number}: ${formula}`).not.toContain(formula);
          for (const ref of refs) expect(normalize(text), `${where} Q${question.number}: ${ref}`).not.toContain(normalize(ref));
        }
        for (const label of Array.from(question.prompt.matchAll(/"([^"]+)"/g), (m) => m[1])) {
          expect(headers.has(label), `${where} Q${question.number}: "${label}"`).toBe(true);
        }
        const at = question.prompt.indexOf(rows);
        expect(at, `${where} Q${question.number}: ${rows}`).toBeGreaterThan(0);
        expect(question.prompt.slice(at + rows.length).trim(), `${where} Q${question.number}: closing sentence after the rows`).toMatch(/^\S.*\.$/);
        expect(question.prompt, where).not.toMatch(/\$|\bF4\b/);
        for (const ref of expandRange(question.range)!) expect(exam.cells.Data[ref], `${where} ${ref}`).toBeUndefined();
      }
    }
  }
}

/** Two seeds of one scenario give different Data and keys; one seed always gives the same exam (R1). */
export function expectFreshData(item: LevelItem<RapikanScenario>): void {
  for (const scenario of scenarios) {
    const a = item.generate(101, scenario);
    const b = item.generate(102, scenario);
    expect(a.cells.Data, scenario.id).not.toEqual(b.cells.Data);
    expect(a.questions.map((q) => q.key), scenario.id).not.toEqual(b.questions.map((q) => q.key));
    expect(item.generate(101, scenario)).toEqual(a);
  }
}

/** The values of `column` from row 2 to `last`. */
export function columnOf(exam: GeneratedExam, column: string, last = lastDataRow(exam)): ExamCellValue[] {
  const data = exam.cells[DATA_SHEET];
  return Array.from({ length: last - 1 }, (_, i) => data[`${column}${i + 2}`]);
}
