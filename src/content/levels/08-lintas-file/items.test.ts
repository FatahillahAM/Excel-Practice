import { describe, expect, it } from "vitest";
import type { Check } from "@/core/content/checks";
import { DATA_SHEET, materiSegments, SHORTCUT_RE, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { LAST_AVAILABLE_LEVEL } from "../index";
import { lintasFile } from "./index";
import { LOG_HEADERS, PIVOT_ANCHOR, pivotKey, sourceFile, type LogRow } from "./parts";
import { P1_FILE, practice1 } from "./practice-1";
import { P2_FILE, P2_PARAM_CELL, practice2 } from "./practice-2";
import { P3_FILE, practice3 } from "./practice-3";
import { P4_FILE, P4_PIVOT, practice4 } from "./practice-4";
import { P5_FILE, practice5 } from "./practice-5";
import { scenarios, type LinkScenario } from "./scenarios";
import { T_FILE, T_PIVOT, T_PIVOT_ANCHOR, levelTest } from "./test";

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
const checksOf = <N extends Check["name"]>(exam: GeneratedExam, name: N) =>
  exam.questions.flatMap((q) => q.checks).filter((c): c is Extract<Check, { name: N }> => c.name === name);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const byCode = (log: LogRow[], code: unknown) => log.find((row) => row.code === code)!;
const machinesOf = (log: LogRow[]) => [...new Set(log.map((row) => row.machine))].sort((a, b) => (a.toUpperCase() < b.toUpperCase() ? -1 : 1));

const ITEMS: [LevelItem<LinkScenario>, string, string, number[]][] = [
  [practice1, "L08-P1", P1_FILE, [40, 60]],
  [practice2, "L08-P2", P2_FILE, [40, 60]],
  [practice3, "L08-P3", P3_FILE, [40, 60]],
  [practice4, "L08-P4", P4_FILE, [40, 30, 30]],
  [practice5, "L08-P5", P5_FILE, [40, 60]],
  [levelTest, "L08-T", T_FILE, [15, 20, 20, 15, 15, 15]],
];

describe("L08 items", () => {
  it("is Level 8 Lintas file: 5 Practice + Test, hint quota 1, at least 10 scenarios, 5 lessons", () => {
    expect(lintasFile.items.map((item) => item.id)).toEqual(ITEMS.map(([, id]) => id));
    expect(lintasFile.hintQuota).toBe(1);
    expect(lintasFile.scenarios.length).toBeGreaterThanOrEqual(10);
    expect(lintasFile.lessons).toHaveLength(5);
  });

  it.each(ITEMS)("%#: points as planned; the log on Data A1:F, answers from column H, no source check names a file (any name passes)", (item, id, file, points) => {
    expect(file).toBe(sourceFile(id === "L08-T" ? "t" : `p${id.at(-1)}`));
    for (const scenario of scenarios) {
      const exam = item.generate(3, scenario);
      expect(exam.questions.map((q) => q.points), id).toEqual(points);
      expect(LOG_HEADERS.map((_, i) => exam.cells[DATA_SHEET][`${"ABCDEF"[i]}1`]), id).toEqual([...LOG_HEADERS]);
      for (const q of exam.questions) {
        expect(q.range.charCodeAt(0), `${id} Q${q.number}: answers from column H`).toBeGreaterThanOrEqual("H".charCodeAt(0));
        for (const check of q.checks) expect("file" in check, `${id} Q${q.number}: no file named`).toBe(false);
      }
      // The move step names the example file (any name allowed) and the last row of the log.
      expect(exam.cells.Instructions.B4, id).toContain(`Nama file dan sheet-nya bebas, misalnya ${file} dengan sheet Sumber.`);
      expect(exam.cells.Instructions.B4, id).toContain(`A1:F${logOf(exam).length + 1}`);
      for (const q of exam.questions) expect(q.prompt, `${id} Q${q.number}`).toContain(`baris 2 sampai ${logOf(exam).length + 1}`);
    }
  });

  it("every key is recomputed from the log", () => {
    for (const scenario of scenarios) {
      for (const seed of [11, 12]) {
        const where = `${scenario.id} seed ${seed}`;
        const p1 = practice1.generate(seed, scenario);
        const l1 = logOf(p1);
        const d1 = p1.cells[DATA_SHEET];
        expect(p1.questions[0].key, where).toEqual({ I2: byCode(l1, d1.H2).qty, I3: byCode(l1, d1.H3).qty, I4: byCode(l1, d1.H4).qty });
        expect(p1.questions[1].key, where).toEqual({ I7: sum(l1.map((r) => r.qty)), I8: sum(l1.map((r) => r.rejects)) });
        // The prompt's row numbers point at those batches.
        for (const ref of ["H2", "H3", "H4"]) expect(p1.questions[0].prompt).toContain(`${ref} di baris ${l1.indexOf(byCode(l1, d1[ref])) + 2}`);

        const p2 = practice2.generate(seed, scenario);
        const l2 = logOf(p2);
        const shift = p2.cells[DATA_SHEET][P2_PARAM_CELL];
        machinesOf(l2).forEach((machine, i) => {
          expect(p2.cells[DATA_SHEET][`H${i + 2}`]).toBe(machine);
          expect(p2.questions[0].key[`I${i + 2}`], where).toBe(sum(l2.filter((r) => r.machine === machine).map((r) => r.qty)));
          expect(p2.questions[1].key[`J${i + 2}`], where).toBe(l2.filter((r) => r.machine === machine && r.shift === shift).length);
        });

        const p3 = practice3.generate(seed, scenario);
        const l3 = logOf(p3);
        for (let r = 2; r <= 5; r++) {
          const row = byCode(l3, p3.cells[DATA_SHEET][`H${r}`]);
          expect(p3.questions[0].key[`I${r}`], where).toBe(row.product);
          expect(p3.questions[1].key[`J${r}`], where).toBe(row.rejects);
        }

        const p4 = practice4.generate(seed, scenario);
        expect(checksOf(p4, "pivot_values")[0].expected, where).toEqual(pivotKey(logOf(p4), P4_PIVOT));
        for (const q of p4.questions) expect([q.range, q.key]).toEqual([PIVOT_ANCHOR, {}]);

        const p5 = practice5.generate(seed, scenario);
        const l5 = logOf(p5);
        const p5key = { ...p5.questions[0].key, ...p5.questions[1].key };
        l5.forEach((row, i) => expect(["H", "I", "J", "K", "L", "M"].map((c) => p5key[`${c}${i + 2}`]), where).toEqual([row.code, row.machine, row.product, row.shift, row.qty, row.rejects]));
        expect(checksOf(p5, "is_table")[0]).toEqual({ name: "is_table", ref: `H1:M${l5.length + 1}`, headers: [...LOG_HEADERS] });

        const t = levelTest.generate(seed, scenario);
        const lt = logOf(t);
        const dt = t.cells[DATA_SHEET];
        expect(t.questions[0].key).toEqual({ I2: byCode(lt, dt.H2).qty, I3: byCode(lt, dt.H3).qty });
        machinesOf(lt).forEach((machine, i) => expect(t.questions[1].key[`I${i + 6}`], where).toBe(sum(lt.filter((r) => r.machine === machine).map((r) => r.qty))));
        for (let r = 12; r <= 14; r++) expect(t.questions[2].key[`I${r}`]).toBe(byCode(lt, dt[`H${r}`]).product);
        expect(t.questions[3].range).toBe(T_PIVOT_ANCHOR);
        expect(checksOf(t, "pivot_values")[0].expected, where).toEqual(pivotKey(lt, T_PIVOT));
        lt.forEach((row, i) => expect(["P", "Q", "R", "S", "T", "U"].map((c) => t.questions[5].key[`${c}${i + 2}`])).toEqual([row.code, row.machine, row.product, row.shift, row.qty, row.rejects]));
      }
    }
  });

  it.each(ITEMS)("%#: draws different data for two attempts", (item) => {
    expect(item.generate(1, scenarios[0]).cells).not.toEqual(item.generate(2, scenarios[0]).cells);
  });
});

describe("L08 Materi", () => {
  const cardText = (card: MateriCard) => [card.title, card.concept, card.example.formula, card.example.note, ...card.steps].join("\n");
  it("gives every Practice 2–4 cards linked to a Level 8 lesson, the Test none, keys in Excel key names", () => {
    const lessons = new Set(lintasFile.lessons!.map((lesson) => lesson.id));
    for (const item of lintasFile.items) {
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

  it("the registry goes on after Level 8 (Level 9 has content since 6.6)", () => {
    expect(LAST_AVAILABLE_LEVEL).toBeGreaterThan(8);
  });
});
