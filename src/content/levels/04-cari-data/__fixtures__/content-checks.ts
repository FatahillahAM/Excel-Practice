import { expect } from "vitest";
import { expandRange } from "@/core/content/a1";
import { generatedExamSchema, INSTRUCTIONS_CELLS, type GeneratedExam, type LevelItem, type Tip } from "@/core/content/level-module";
import { columnIn, masterIn, type Part } from "../parts";
import { scenarios, type CariScenario } from "../scenarios";

/**
 * Test only: the content rules every L04 item is held to (the pattern of
 * L03's `content-checks.ts`), so each item test names only what is its own:
 * points, Tips, the formulas hints must not give away, the keys.
 */

export const SEEDS = [1, 2, 3, 4, 5];

/** Uppercase, no spaces, no backticks: how a formula is compared inside hint text. */
export const normalize = (text: string) => text.replace(/[\s`]+/g, "").toUpperCase();

export interface ItemRules {
  item: LevelItem<CariScenario>;
  points: number[];
  tips: readonly Tip[];
  /** Whole answer formulas (top cell, no `=`) that no hint, Tip title or body may contain. */
  formulas: string[];
}

/**
 * Every scenario × seed: a valid exam of 100 points with the declared points,
 * one hint (hint quota 0: never revealed, kept for the snapshot contract) and
 * the Tip of each question (identical across seeds), the Finish line after
 * the prompts, every prompt naming the master's rows ("Data part ada di baris
 * 2 sampai {m+1}.") before its closing sentence, no answer formula or required
 * reference in hints or Tips, quoted words in a prompt that are a Data header
 * (row 1), no `$` or F4 key in a prompt, and answer cells left empty.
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
      expect(exam.questions.map((q) => q.hints.length), where).toEqual(points.map(() => 1));
      exam.questions.forEach((q, i) => expect(q.tip, `${where} Q${q.number}`).toEqual(tips[i]));
      const instructions = exam.cells.Instructions;
      expect(instructions[INSTRUCTIONS_CELLS.lines[exam.questions.length]], where).toMatch(/^Kalau sudah selesai, klik Finish/);
      const headers = new Set(Object.entries(exam.cells.Data).filter(([ref]) => /^[A-Z]+1$/.test(ref)).map(([, value]) => value));
      const rows = `Data part ada di baris 2 sampai ${masterIn(exam).length + 1}.`;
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
export function expectFreshData(item: LevelItem<CariScenario>): void {
  for (const scenario of scenarios) {
    const a = item.generate(101, scenario);
    const b = item.generate(102, scenario);
    expect(a.cells.Data, scenario.id).not.toEqual(b.cells.Data);
    expect(a.questions.map((q) => q.key), scenario.id).not.toEqual(b.questions.map((q) => q.key));
    expect(item.generate(101, scenario)).toEqual(a);
  }
}

/** The master of an L04 Data sheet, read back from the generated cells. */
export const masterOf = (exam: GeneratedExam): Part[] => masterIn(exam);

/** The values down `column` from row 2 (codes in H, Jumlah in I, names in N, checked codes in Q). */
export const columnOf = (exam: GeneratedExam, column: string) => columnIn(exam, column);

/** Independent exact lookup: the master row whose `field` equals `value` exactly (case-insensitive), by a plain scan. */
export function rowWhere(master: readonly Part[], field: "code" | "name", value: unknown): Part | undefined {
  for (const part of master) if (String(part[field]).toUpperCase() === String(value).toUpperCase()) return part;
  return undefined;
}
