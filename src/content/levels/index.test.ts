import { describe, expect, it } from "vitest";
import { expandRange } from "@/core/content/a1";
import {
  defineLevelModule,
  examSnapshotSchema,
  generatedExamSchema,
  INSTRUCTIONS_CELLS,
  ITEM_ID_RE,
  LOAD_CHECK_SEED,
  itemLabel,
  levelModuleSchema,
  SNAPSHOT_VERSION,
  tipSchema,
  type ExamCellValue,
  type GeneratedExam,
  type LevelItem,
  type LevelModule,
} from "@/core/content/level-module";
import { unwrappedExcelTerms } from "@/core/content/rich-text";
import { canStart, levelProgress, type GradedAttempt } from "@/core/progress";
import { assertTipsAgreeAcrossLevels, findItem, levels } from "./index";
import { fondasi } from "./01-fondasi";
import { LESSONS } from "./01-fondasi/lessons";
import { DATA_HEADERS, practice1 } from "./01-fondasi/practice-1";
import { fondasiScenarioSchema, scenarios, type FondasiScenario } from "./01-fondasi/scenarios";

/** `object` without `keys`: a stored shape from before a field existed. */
const without = (object: object, ...keys: string[]) => Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)));

const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);

describe("level registry", () => {
  it("opens L01-T once the real P1..P5 each have a graded attempt, in order, any score (5.2)", () => {
    const at = (itemId: string, score: number): GradedAttempt => ({ id: itemId, itemId, score, startedAt: "2026-11-26T01:00:00Z", receivedAt: "2026-11-26T01:10:00Z" });
    const done: GradedAttempt[] = [];
    for (const [i, itemId] of ["L01-P1", "L01-P2", "L01-P3", "L01-P4", "L01-P5"].entries()) {
      expect(canStart(levelProgress(done, levels), levels, "L01-T"), `after ${i} practices`).toEqual({ ok: false, reason: "test_locked", toGo: 5 - i });
      expect(canStart(levelProgress(done, levels), levels, itemId), itemId).toEqual({ ok: true, practiceAgain: false });
      done.push(at(itemId, i * 20));
    }
    expect(canStart(levelProgress(done, levels), levels, "L01-T")).toEqual({ ok: true, practiceAgain: false });
  });

  it("lists Level 1 Fondasi (V1, 3 hints, content version 6) with Practices 1–5 and the Test, then Level 2 Logika (5.3), Level 3 Hitung bersyarat (5.4), Level 4 Cari data (5.5) Level 5 Rapikan data (6.2), Level 6 Rumus modern (6.3), Level 7 Pivot (6.4), Level 8 Lintas file (6.5) and Level 9 Summary (6.6)", () => {
    expect(levels.map((level) => level.id)).toEqual(["01-fondasi", "02-logika", "03-hitung-bersyarat", "04-cari-data", "05-rapikan-data", "06-rumus-modern", "07-pivot", "08-lintas-file", "09-summary"]);
    const [level] = levels;
    expect(level).toMatchObject({ number: 1, name: "Fondasi", phase: "v1", hintQuota: 3, contentVersion: 6 });
    expect(level.items.map((item) => item.id)).toEqual(["L01-P1", "L01-P2", "L01-P3", "L01-P4", "L01-P5", "L01-T"]);
    expect(level.functions).toEqual(["$ references", "Excel Table (Ctrl+T)", "Sort & Filter"]);
    for (const candidate of levels) expect(levelModuleSchema.safeParse(candidate).success).toBe(true);
    expect(levels[1]).toMatchObject({ number: 2, name: "Logika", phase: "v1", hintQuota: 2, contentVersion: 2 });
    expect(levels[1].items.map((item) => item.id)).toEqual(["L02-P1", "L02-P2", "L02-P3", "L02-P4", "L02-P5", "L02-T"]);
    expect(levels[2]).toMatchObject({ number: 3, name: "Hitung bersyarat", phase: "v1", hintQuota: 1, contentVersion: 3 });
    expect(levels[2].items.map((item) => item.id)).toEqual(["L03-P1", "L03-P2", "L03-P3", "L03-P4", "L03-P5", "L03-T"]);
    expect(levels[2].functions).toEqual(["COUNTIFS", "SUMIFS", "AVERAGEIFS", "MAXIFS", "MINIFS"]);
    expect(levels[3]).toMatchObject({ number: 4, name: "Cari data", phase: "v1", hintQuota: 0, contentVersion: 1 });
    expect(levels[3].items.map((item) => item.id)).toEqual(["L04-P1", "L04-P2", "L04-P3", "L04-P4", "L04-P5", "L04-T"]);
    expect(levels[3].functions).toEqual(["VLOOKUP", "XLOOKUP", "INDEX", "MATCH"]);
    expect(levels[4]).toMatchObject({ number: 5, name: "Rapikan data", phase: "v1", hintQuota: 2, contentVersion: 1 });
    expect(levels[4].items.map((item) => item.id)).toEqual(["L05-P1", "L05-P2", "L05-P3", "L05-P4", "L05-P5", "L05-T"]);
    expect(levels[5]).toMatchObject({ number: 6, name: "Rumus modern", phase: "v1", hintQuota: 2, contentVersion: 1 });
    expect(levels[5].items.map((item) => item.id)).toEqual(["L06-P1", "L06-P2", "L06-P3", "L06-P4", "L06-P5", "L06-T"]);
    expect(levels[5].functions).toEqual(["UNIQUE", "FILTER", "SORT", "SORTBY", "LET", "SEQUENCE", "COUNTA"]);
    expect(levels[6]).toMatchObject({ number: 7, name: "Pivot", phase: "v1", hintQuota: 2, contentVersion: 1 });
    expect(levels[6].items.map((item) => item.id)).toEqual(["L07-P1", "L07-P2", "L07-P3", "L07-P4", "L07-P5", "L07-T"]);
    expect(levels[6].functions).toEqual(["GETPIVOTDATA"]);
    expect(levels[7]).toMatchObject({ number: 8, name: "Lintas file", phase: "v1", hintQuota: 1, contentVersion: 2 });
    expect(levels[7].items.map((item) => item.id)).toEqual(["L08-P1", "L08-P2", "L08-P3", "L08-P4", "L08-P5", "L08-T"]);
    expect(levels[7].functions).toEqual(["SUMIFS", "COUNTIFS", "XLOOKUP", "INDEX", "MATCH"]);
    expect(levels[8]).toMatchObject({ number: 9, name: "Summary", phase: "v1", hintQuota: 1, contentVersion: 1 });
    expect(levels[8].items.map((item) => item.id)).toEqual(["L09-P1", "L09-P2", "L09-P3", "L09-P4", "L09-P5", "L09-T"]);
    expect(levels[8].functions).toEqual(["SUM", "AVERAGEIFS", "SUMIFS", "LARGE", "INDEX", "MATCH", "XLOOKUP"]);
  });

  it("writes every Excel term of every hint, Tip and Materi card between backticks (5.5 content lint)", () => {
    for (const level of levels) {
      for (const item of level.items) {
        for (const card of item.materi ?? []) {
          for (const text of [card.title, card.concept, card.example.note, ...card.steps]) expect(unwrappedExcelTerms(text), `${item.id} ${card.id}: ${text}`).toEqual([]);
        }
        for (const scenario of level.scenarios) {
          for (const question of item.generate(LOAD_CHECK_SEED, scenario).questions) {
            for (const text of [...question.hints, question.tip.title, question.tip.body]) {
              expect(unwrappedExcelTerms(text), `${item.id} ${scenario.id} Q${question.number}: ${text}`).toEqual([]);
            }
          }
        }
      }
    }
  });

  it("has at least 10 scenarios with unique ids, each passing the level's scenario schema", () => {
    expect(fondasi.scenarios.length).toBeGreaterThanOrEqual(10);
    expect(new Set(fondasi.scenarios.map((s) => s.id)).size).toBe(fondasi.scenarios.length);
    for (const scenario of fondasi.scenarios) expect(fondasiScenarioSchema.safeParse(scenario).success).toBe(true);
  });

  it("finds L01-P1 and L01-P5, and no item that does not exist", () => {
    const found = findItem("L01-P1");
    expect(found?.level.id).toBe("01-fondasi");
    expect(found?.item).toMatchObject({ id: "L01-P1", kind: "practice", number: 1 });
    expect(itemLabel(found!.item)).toBe("Practice 1");
    expect(findItem("L01-P5")?.item).toMatchObject({ id: "L01-P5", kind: "practice", number: 5 });
    expect(findItem("L01-P6")).toBeNull();
    expect(findItem("L02-P1")?.level.id).toBe("02-logika");
    expect(findItem("L03-P1")?.level.id).toBe("03-hitung-bersyarat");
    expect(findItem("L04-T")?.level.id).toBe("04-cari-data");
    expect(findItem("L05-P1")?.level.id).toBe("05-rapikan-data");
    expect(findItem("L06-P1")?.level.id).toBe("06-rumus-modern");
    expect(findItem("L07-P1")?.level.id).toBe("07-pivot");
    expect(findItem("L08-P1")?.level.id).toBe("08-lintas-file");
    expect(findItem("L09-P1")?.level.id).toBe("09-summary");
    expect(findItem("L10-P1")).toBeNull();
    expect(findItem("")).toBeNull();
  });
});

type Cells = Readonly<Record<string, ExamCellValue>>;
const num = (cells: Cells, ref: string) => {
  const value = cells[ref];
  if (typeof value !== "number") throw new Error(`Data!${ref} is not a number: ${String(value)}`);
  return value;
};

/** The key of each question recomputed from the Data cells alone, as Excel would compute the expected formulas. */
function recomputeKeys(data: Cells): Record<string, number>[] {
  let last = 1;
  while (data[`A${last + 1}`] !== undefined) last++;
  const rows = Array.from({ length: last - 1 }, (_, i) => i + 2);
  let total = 0;
  for (const r of rows) total += num(data, `E${r}`);
  const rate = num(data, "L2");
  const h: Record<string, number> = {};
  const i: Record<string, number> = {};
  const j: Record<string, number> = {};
  for (const r of rows) {
    h[`H${r}`] = num(data, `E${r}`) * num(data, `G${r}`);
    i[`I${r}`] = num(data, `E${r}`) * rate;
    j[`J${r}`] = num(data, `E${r}`) / total;
  }
  const grid: Record<string, number> = {};
  for (let r = 2; data[`M${r}`] !== undefined; r++) {
    for (const c of ["O", "P", "Q", "R"]) grid[`${c}${r}`] = num(data, `N${r}`) * (1 + num(data, `${c}1`));
  }
  return [h, i, j, grid];
}

describe("L01-P1 generate", () => {
  it.each(scenarios.map((s) => [s.id, s] as const))("%s × seeds 1…50: valid exam, key matches an independent recomputation", (_, scenario) => {
    for (const seed of SEEDS) {
      const exam = practice1.generate(seed, scenario);
      const parsed = generatedExamSchema.safeParse(exam);
      expect(parsed.success, parsed.success ? "" : parsed.error.message).toBe(true);

      const data = exam.cells.Data;
      const instructions = exam.cells.Instructions;
      expect(DATA_HEADERS.map((_, c) => data[`${"ABCDEFG"[c]}1`])).toEqual([...DATA_HEADERS]);
      const n = Object.keys(data).filter((ref) => /^A\d+$/.test(ref)).length - 1;
      expect(n).toBeGreaterThanOrEqual(12);
      expect(n).toBeLessThanOrEqual(20);
      // Units are integers, costs have at most two decimals. Products such as 12178.14 × 1.04 are not exact
      // in binary floating point; grading compares within KEY_TOLERANCE, never for exact equality.
      for (let r = 2; r <= n + 1; r++) {
        expect(Number.isInteger(data[`E${r}`])).toBe(true);
        expect(Number.isInteger(data[`F${r}`])).toBe(true);
        expect(Math.round(num(data, `G${r}`) * 100) / 100).toBe(data[`G${r}`]);
        expect(scenario.lines).toContain(data[`B${r}`]);
        expect(scenario.shifts).toContain(data[`C${r}`]);
        expect(scenario.products.map((p) => p.name)).toContain(data[`D${r}`]);
      }

      expect(exam.questions.map((q) => q.points)).toEqual([20, 25, 25, 30]);
      const keys = recomputeKeys(data);
      exam.questions.forEach((question, index) => {
        expect(question.key).toEqual(keys[index]);
        expect(Object.keys(question.key).sort()).toEqual([...expandRange(question.range)!].sort());
        for (const ref of Object.keys(question.key)) expect(data[ref]).toBeUndefined();
        expect(question.prompt).toContain(question.range);
        expect(instructions[INSTRUCTIONS_CELLS.lines[index]]).toBe(`${question.number}. ${question.prompt}`);
      });

      // Prompts name columns only by header labels present in row 1 of Data.
      const row1 = new Set(Object.entries(data).filter(([ref]) => /^[A-Z]+1$/.test(ref)).map(([, v]) => v));
      for (const question of exam.questions) {
        const quoted = Array.from(question.prompt.matchAll(/"([^"]+)"/g), (m) => m[1]);
        expect(quoted.length).toBeGreaterThan(0);
        for (const label of quoted) expect(row1, `${scenario.id}/${seed}: "${label}"`).toContain(label);
        // `$` and F4 are hints (epic 3), not prompt text.
        expect(question.prompt).not.toMatch(/\$|F4/);
      }

      expect(instructions.B2).toBe(`Level 1 · Practice 1 — ${scenario.title}`);
      expect(instructions.B4).toContain(scenario.story);
      expect(instructions.B10).toMatch(/^Kalau sudah selesai, klik Finish/);
    }
  });

  it("gives different Data and keys for seeds 1 and 2 of the same scenario", () => {
    for (const scenario of scenarios) {
      const one = practice1.generate(1, scenario);
      const two = practice1.generate(2, scenario);
      expect(one.cells.Data).not.toEqual(two.cells.Data);
      expect(one.questions.map((q) => q.key)).not.toEqual(two.questions.map((q) => q.key));
    }
  });

  it("gives the same exam for the same seed, byte for byte", () => {
    for (const scenario of scenarios) {
      for (const seed of [0, 7, 4294967295]) {
        expect(JSON.stringify(practice1.generate(seed, scenario))).toBe(JSON.stringify(practice1.generate(seed, scenario)));
      }
    }
  });

  it("builds a snapshot the snapshot schema accepts", () => {
    const exam = practice1.generate(99, scenarios[0]);
    const snapshot = {
      version: SNAPSHOT_VERSION,
      contentVersion: fondasi.contentVersion,
      scenarioId: scenarios[0].id,
      seed: 99,
      hintQuota: fondasi.hintQuota,
      questions: exam.questions,
    };
    expect(examSnapshotSchema.safeParse(snapshot).success).toBe(true);
    expect(examSnapshotSchema.safeParse({ ...snapshot, seed: -1 }).success).toBe(false);
    expect(examSnapshotSchema.safeParse({ ...snapshot, questions: exam.questions.slice(1) }).success).toBe(false);
  });

  it("rejects a snapshot without version, hintQuota, or a question's hints or Tip (the v1 shape)", () => {
    const exam = practice1.generate(99, scenarios[0]);
    const snapshot = {
      version: SNAPSHOT_VERSION,
      contentVersion: fondasi.contentVersion,
      scenarioId: scenarios[0].id,
      seed: 99,
      hintQuota: fondasi.hintQuota,
      questions: exam.questions,
    };
    const v1 = {
      contentVersion: 1,
      scenarioId: scenarios[0].id,
      seed: 99,
      questions: exam.questions.map((q) => without(q, "hints", "tip")),
    };
    const paths = (candidate: unknown) => {
      const parsed = examSnapshotSchema.safeParse(candidate);
      expect(parsed.success).toBe(false);
      return parsed.error!.issues.map((issue) => issue.path.join("."));
    };
    expect(paths(without(snapshot, "version"))).toEqual(["version"]);
    expect(paths({ ...snapshot, version: 1 })).toEqual(["version"]);
    expect(paths(without(snapshot, "hintQuota"))).toEqual(["hintQuota"]);
    expect(paths({ ...snapshot, hintQuota: -1 })).toEqual(["hintQuota"]);
    expect(paths({ ...snapshot, hintQuota: 21 })).toEqual(["hintQuota"]);
    expect(examSnapshotSchema.safeParse({ ...snapshot, hintQuota: 20 }).success).toBe(true);
    expect(paths({ ...snapshot, questions: exam.questions.map((q) => without(q, "hints")) })).toEqual(
      exam.questions.map((_, i) => `questions.${i}.hints`),
    );
    expect(paths({ ...snapshot, questions: exam.questions.map((q) => without(q, "tip")) })).toEqual(
      exam.questions.map((_, i) => `questions.${i}.tip`),
    );
    expect(paths(v1)).toEqual(
      expect.arrayContaining(["version", "hintQuota", "questions.0.hints", "questions.0.tip", "questions.3.hints", "questions.3.tip"]),
    );
  });

  it("holds the hints rule of its own quota: none allowed only at quota 0 (7.4)", () => {
    const exam = practice1.generate(99, scenarios[0]);
    const bare = exam.questions.map((q, i) => (i === 1 ? { ...q, hints: [] } : q));
    const snapshot = { version: SNAPSHOT_VERSION, contentVersion: fondasi.contentVersion, scenarioId: scenarios[0].id, seed: 99, hintQuota: 3, questions: bare };
    const parsed = examSnapshotSchema.safeParse(snapshot);
    expect(parsed.success).toBe(false);
    expect(parsed.error!.issues.map((issue) => [issue.path.join("."), issue.message])).toEqual([["questions", "Question 2 has no hint, but the hint quota is 3 (1–3 hints each)"]]);
    expect(examSnapshotSchema.safeParse({ ...snapshot, hintQuota: 0 }).success).toBe(true);
  });
});

type MutableExam = {
  cells: Record<string, Record<string, ExamCellValue>>;
  questions: {
    number: number;
    prompt: string;
    points: number;
    checks: unknown[];
    key: Record<string, ExamCellValue>;
    hints: unknown[];
    tip: Record<string, unknown>;
  }[];
};

/** Practice 1 with its output changed by `mutate`. */
function brokenItem(mutate: (exam: MutableExam, scenario: FondasiScenario, seed: number) => void): LevelItem<FondasiScenario> {
  return {
    ...practice1,
    generate(seed, scenario) {
      const exam = structuredClone(practice1.generate(seed, scenario)) as unknown as MutableExam;
      mutate(exam, scenario, seed);
      return exam as unknown as GeneratedExam;
    },
  };
}

const validLevel: LevelModule<FondasiScenario> = {
  id: "01-fondasi",
  number: 1,
  name: "Fondasi",
  phase: "v1",
  contentVersion: 1,
  functions: ["$ references"],
  hintQuota: 3,
  scenarios,
  scenarioSchema: fondasiScenarioSchema,
  items: [practice1],
  // practice1's Materi cards link these lessons (5.8).
  lessons: LESSONS,
};

describe("defineLevelModule (load-time checks)", () => {
  it("accepts the valid module", () => {
    expect(() => defineLevelModule(validLevel)).not.toThrow();
  });

  it("accepts questions without hints when the hint quota is 0 (Level 4, the final exam; parked 3.4, closed in 7.4)", () => {
    const noHints = brokenItem((e) => e.questions.forEach((question) => (question.hints = [])));
    expect(() => defineLevelModule({ ...validLevel, hintQuota: 0, items: [noHints] })).not.toThrow();
    expect(() => defineLevelModule({ ...validLevel, hintQuota: 1, items: [noHints] })).toThrow(/Question 1 has no hint, but the hint quota is 1/);
  });

  it.each<[string, Partial<LevelModule<FondasiScenario>>, RegExp]>([
    ["points summing to 95", { items: [brokenItem((e) => (e.questions[0].points = 15))] }, /Points sum to 95/],
    ["9 scenarios", { scenarios: scenarios.slice(0, 9) }, /at least 10 scenarios/],
    ["a duplicate scenario id", { scenarios: [...scenarios.slice(0, 10), { ...scenarios[0] }] }, /Duplicate scenario/],
    [
      "LAMBDA in a prompt",
      {
        items: [
          brokenItem((e) => {
            e.questions[0].prompt += " Boleh pakai LAMBDA.";
            e.cells.Instructions.B6 = `1. ${e.questions[0].prompt}`;
          }),
        ],
      },
      /Microsoft 365-only function LAMBDA/,
    ],
    ["TAKE in the Instructions", { items: [brokenItem((e) => (e.cells.Instructions.B4 += " Pakai TAKE."))] }, /Microsoft 365-only function TAKE/],
    ["VSTACK in the level functions", { functions: ["VSTACK"] }, /Microsoft 365-only function VSTACK/],
    ["DROP in a Data cell", { items: [brokenItem((e) => (e.cells.Data.A2 = "DROP"))] }, /Microsoft 365-only function DROP/],
    [
      "a seventh question (a level item has at most 6; only the final exam has more)",
      {
        items: [
          brokenItem((e) => {
            e.questions[3].points = 12;
            for (const number of [5, 6, 7]) {
              const ref = `Z${number}`;
              const tip = { ...e.questions[3].tip, id: `${e.questions[3].tip.id}-${number}`, shortcuts: [] };
              e.questions.push({ ...e.questions[3], number, points: 6, key: { [ref]: 1 }, range: ref, tip } as (typeof e.questions)[number]);
              e.cells.Instructions[`B${number + 5}`] = `${number}. ${e.questions[number - 1].prompt}`;
            }
          }),
        ],
      },
      /a level item has at most 6 questions/,
    ],
    [
      "a tenth question (B15 is the Finish line)",
      {
        items: [
          brokenItem((e) => {
            e.questions[3].points = 4;
            for (const number of [5, 6, 7, 8, 9, 10]) {
              const ref = `Z${number}`;
              const tip = { ...e.questions[3].tip, id: `${e.questions[3].tip.id}-${number}`, shortcuts: [] };
              e.questions.push({ ...e.questions[3], number, points: 6, key: { [ref]: 1 }, range: ref, tip } as (typeof e.questions)[number]);
            }
          }),
        ],
      },
      /Too big: expected array to have <=9 items/,
    ],
    ["a key missing one cell", { items: [brokenItem((e) => delete e.questions[0].key.H2)] }, /missing H2/],
    ["a key with an extra cell", { items: [brokenItem((e) => (e.questions[0].key.Z99 = 1))] }, /extra Z99/],
    ["an answer cell that is written", { items: [brokenItem((e) => (e.cells.Data.H2 = 1))] }, /Answer cell Data!H2 is written/],
    ["questions numbered out of order", { items: [brokenItem((e) => (e.questions[1].number = 3))] }, /must be number 2/],
    ["a question without value_equals_key", { items: [brokenItem((e) => (e.questions[0].checks = [{ name: "formula_present" }]))] }, /value_equals_key/],
    ["an Instructions cell outside the layout (B6:B15 are the lines)", { items: [brokenItem((e) => (e.cells.Instructions.B16 = "x"))] }, /no Instructions!B16/],
    ["a sheet the template does not have", { items: [brokenItem((e) => (e.cells.Hasil = { A1: "x" }))] }, /no sheet Hasil/],
    [
      "a sheet a level item adds (only the final exam adds its data sheets)",
      {
        items: [
          brokenItem((e) => {
            e.cells.Hasil = { A1: "x" };
            (e as MutableExam & { sourceSheets: string[] }).sourceSheets = ["Hasil"];
          }),
        ],
      },
      /a level item has at most 6 questions and adds no sheet/,
    ],
    ["a question without hints while the hint quota is 3", { items: [brokenItem((e) => (e.questions[0].hints = []))] }, /Question 1 has no hint, but the hint quota is 3/],
    ["a question with 4 hints", { items: [brokenItem((e) => e.questions[1].hints.push("Satu lagi."))] }, /questions\[1\]\.hints/],
    ["an empty hint", { items: [brokenItem((e) => (e.questions[2].hints[0] = ""))] }, /questions\[2\]\.hints\[0\]/],
    ["a blank hint", { items: [brokenItem((e) => (e.questions[2].hints[1] = "   "))] }, /questions\[2\]\.hints\[1\]/],
    ["a hint that is not text", { items: [brokenItem((e) => (e.questions[3].hints[2] = 42))] }, /questions\[3\]\.hints\[2\]/],
    ["a question without a Tip", { items: [brokenItem((e) => delete (e.questions[0] as Partial<MutableExam["questions"][number]>).tip)] }, /questions\[0\]\.tip/],
    ["a Tip id that is not kebab-case", { items: [brokenItem((e) => (e.questions[0].tip.id = "Kunci Sel"))] }, /questions\[0\]\.tip\.id/],
    ["a Tip with an empty body", { items: [brokenItem((e) => (e.questions[1].tip.body = " "))] }, /questions\[1\]\.tip\.body/],
    ["Tip shortcuts that are not a list", { items: [brokenItem((e) => (e.questions[1].tip.shortcuts = "F4"))] }, /questions\[1\]\.tip\.shortcuts/],
    ["a Tip with a field of its own", { items: [brokenItem((e) => (e.questions[2].tip.level = 1))] }, /Unrecognized key: "level"\n\s*→ at questions\[2\]\.tip/],
    ["a lowercase shortcut", { items: [brokenItem((e) => (e.questions[0].tip.shortcuts = ["ctrl d"]))] }, /questions\[0\]\.tip\.shortcuts\[0\]/],
    ["prose as a shortcut", { items: [brokenItem((e) => (e.questions[1].tip.shortcuts = ["F4 lalu Enter"]))] }, /questions\[1\]\.tip\.shortcuts\[0\]/],
    ["a shortcut with an empty key", { items: [brokenItem((e) => (e.questions[3].tip.shortcuts = ["F4", "Ctrl++"]))] }, /questions\[3\]\.tip\.shortcuts\[1\]/],
    ["take( in a hint, lowercase", { items: [brokenItem((e) => (e.questions[0].hints[0] = "Coba =take(E2:E13,3) dulu."))] }, /Microsoft 365-only function TAKE/],
    ["TEXTBEFORE in a Tip title", { items: [brokenItem((e) => (e.questions[0].tip.title = "Potong teks dengan TEXTBEFORE"))] }, /Microsoft 365-only function TEXTBEFORE/],
    ["TAKE in a hint", { items: [brokenItem((e) => (e.questions[0].hints[1] = "Pakai TAKE untuk baris pertama."))] }, /Microsoft 365-only function TAKE/],
    ["VSTACK in a Tip body", { items: [brokenItem((e) => (e.questions[1].tip.body += " Gabungkan dengan VSTACK."))] }, /Microsoft 365-only function VSTACK/],
    ["LAMBDA in a Tip shortcut", { items: [brokenItem((e) => (e.questions[2].tip.shortcuts = ["LAMBDA"]))] }, /Microsoft 365-only function LAMBDA/],
    [
      "one Tip id on two questions of an exam",
      { items: [brokenItem((e) => (e.questions[1].tip = { ...e.questions[0].tip, shortcuts: [] }))] },
      /Tip l01-isi-rumus-sekaligus is used by two questions/,
    ],
    [
      "one Tip id with different content in two scenarios",
      { items: [brokenItem((e, scenario) => scenario.id === scenarios[1].id && (e.questions[0].tip.title = "Judul lain"))] },
      /Tip l01-isi-rumus-sekaligus differs/,
    ],
    [
      "a Tip whose body depends on the seed (seeds 1–5 are compared)",
      { items: [brokenItem((e, _scenario, seed) => seed === 4 && (e.questions[2].tip.body += " Contoh 4."))] },
      /\(seed 4\): Tip l01-format-persen differs/,
    ],
    ["a scenario failing the level schema", { scenarios: [...scenarios.slice(1), { ...scenarios[0], lines: ["Lini A"] }] }, /scenario/],
    [
      "a generate that throws",
      { items: [{ ...practice1, generate: () => { throw new Error("boom"); } }] },
      /generate threw boom/,
    ],
  ])("rejects %s", (_, change, message) => {
    expect(() => defineLevelModule({ ...validLevel, ...change })).toThrow(message);
  });

  it("rejects the static shape", () => {
    const item = practice1;
    for (const change of [
      { items: [{ ...item, id: "L02-P1" }] },
      { items: [{ ...item, number: 2 }] },
      { items: [item, item] },
      { id: "02-fondasi" },
      { hintQuota: -1 },
      { hintQuota: 21 },
      { phase: "later" },
      { functions: [] },
      { functions: [""] },
      { contentVersion: 0 },
      { items: [{ id: "L01-P1", kind: "practice", number: 1 }] },
      { scenarioSchema: undefined },
    ]) {
      const candidate = { ...validLevel, ...change } as unknown as LevelModule<FondasiScenario>;
      expect(() => defineLevelModule(candidate), JSON.stringify(change)).toThrow();
    }
  });

  it("accepts a hint quota of 0 to 20", () => {
    for (const hintQuota of [0, 20]) expect(() => defineLevelModule({ ...validLevel, hintQuota })).not.toThrow();
  });

  it("accepts shortcuts in Excel's key names: one key alone, or modifiers joined with +", () => {
    const tip = { id: "kunci", title: "Kunci", body: "Isi." };
    for (const shortcut of ["F4", "Fn+F4", "Ctrl+D", "Ctrl+Enter", "Ctrl+Shift+%", "Ctrl+R", "Alt+=", "Ctrl+Shift+$", "F12"]) {
      expect(tipSchema.safeParse({ ...tip, shortcuts: [shortcut] }).success, shortcut).toBe(true);
    }
    for (const shortcut of ["ctrl d", "Ctrl d", "F4 lalu Enter", "Ctrl++", "Ctrl+", "+D", "F13", "Ctrl+Shift", " F4", "LAMBDA", ""]) {
      expect(tipSchema.safeParse({ ...tip, shortcuts: [shortcut] }).success, shortcut).toBe(false);
    }
  });

  it("accepts the item ids of the attempts table", () => {
    for (const id of ["L01-P1", "L09-P5", "L03-T", "UA"]) expect(id).toMatch(ITEM_ID_RE);
    for (const id of ["L1-P1", "L01-P6", "L01-T1", "UA1", "l01-p1"]) expect(id).not.toMatch(ITEM_ID_RE);
  });

  it("accepts the Test as item 6, and a Next level without scenarios", () => {
    const test = { ...practice1, id: "L01-T", kind: "test" as const, number: 6, materi: undefined };
    expect(() => defineLevelModule({ ...validLevel, items: [practice1, test] })).not.toThrow();
    expect(itemLabel({ kind: "test", number: 6 })).toBe("Test");
    expect(() => defineLevelModule({ ...validLevel, phase: "next", scenarios: [], items: [] })).not.toThrow();
  });
});

describe("Tip ids across levels", () => {
  /** A copy of Level 1 as another level, its Practice 1 Tips changed by `edit`. */
  const otherLevel = (edit: (exam: GeneratedExam, scenario: FondasiScenario) => GeneratedExam): LevelModule =>
    ({
      ...fondasi,
      id: "02-lain",
      number: 2,
      items: [{ ...practice1, id: "L02-P1", generate: (seed: number, scenario: FondasiScenario) => edit(practice1.generate(seed, scenario), scenario) }],
    }) as unknown as LevelModule;

  it("accepts the registry and a second level reusing an id with the same content", () => {
    expect(() => assertTipsAgreeAcrossLevels(levels)).not.toThrow();
    expect(() => assertTipsAgreeAcrossLevels([fondasi as unknown as LevelModule, otherLevel((exam) => exam)])).not.toThrow();
  });

  it("rejects one Tip id with different content in two levels", () => {
    const changed = otherLevel((exam) => ({
      ...exam,
      questions: exam.questions.map((q, i) => (i === 0 ? { ...q, tip: { ...q.tip, title: "Judul lain" } } : q)),
    }));
    expect(() => assertTipsAgreeAcrossLevels([fondasi as unknown as LevelModule, changed])).toThrow(/differs between levels 01-fondasi and 02-lain/);
  });

  it("rejects a difference that only one scenario (not the first) carries", () => {
    const changed = otherLevel((exam, scenario) =>
      scenario.id !== scenarios[1].id
        ? exam
        : { ...exam, questions: exam.questions.map((q, i) => (i === 2 ? { ...q, tip: { ...q.tip, body: "Isi lain." } } : q)) },
    );
    expect(() => assertTipsAgreeAcrossLevels([fondasi as unknown as LevelModule, changed])).toThrow(/differs between levels/);
  });
});

describe("defineLevelModule (Materi, 5.7)", () => {
  const card = practice1.materi![0];
  const withMateri = (materi: unknown) => ({ ...validLevel, items: [{ ...practice1, materi } as unknown as LevelItem<FondasiScenario>] });

  it("refuses a Practice without Materi, naming the item", () => {
    expect(() => defineLevelModule(withMateri(undefined))).toThrow(/L01-P1 needs 2–4 Materi cards, has 0/);
  });

  it("refuses 1 or 5 cards and accepts 2 and 4", () => {
    const cards = (n: number) => Array.from({ length: n }, (_, i) => ({ ...card, id: `kartu-${i}` }));
    expect(() => defineLevelModule(withMateri(cards(1)))).toThrow(/has 1/);
    expect(() => defineLevelModule(withMateri(cards(5)))).toThrow(/has 5/);
    expect(() => defineLevelModule(withMateri(cards(2)))).not.toThrow();
    expect(() => defineLevelModule(withMateri(cards(4)))).not.toThrow();
  });

  it("refuses Materi on the Test", () => {
    const test = { ...practice1, id: "L01-T", kind: "test" as const, number: 6 };
    expect(() => defineLevelModule({ ...validLevel, items: [practice1, test] })).toThrow(/L01-T is a Test: no Materi/);
  });

  it("refuses a Microsoft 365-only function in a card", () => {
    const bad = { ...card, steps: ["Pakai `=TEXTSPLIT(A2,\",\")`."] };
    expect(() => defineLevelModule(withMateri([bad, practice1.materi![1]]))).toThrow(/Microsoft 365-only function TEXTSPLIT/);
  });

  it("refuses a duplicate card id, a bad key and a malformed card", () => {
    expect(() => defineLevelModule(withMateri([card, card]))).toThrow(/used twice/);
    expect(() => defineLevelModule(withMateri([{ ...card, steps: ["Tekan [[ctrl d]]."] }, practice1.materi![1]]))).toThrow(/Key \[\[ctrl d\]\]/);
    expect(() => defineLevelModule(withMateri([{ ...card, steps: [] }, practice1.materi![1]]))).toThrow(/steps/);
    expect(() => defineLevelModule(withMateri([{ ...card, example: { formula: "E2*G2", note: "x" } }, practice1.materi![1]]))).toThrow(/formula/);
  });
});
