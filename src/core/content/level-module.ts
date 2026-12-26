import { z } from "zod";
import { expandRange } from "./a1";
import { checkSchema, findM365Functions, isObjectQuestion, isPivotQuestion } from "./checks";
import { isSeed } from "./random";

/**
 * The `LevelModule` contract (AD-2): a level, its scenario bank, its items,
 * and per item `generate(seed, scenario)` → the exam's Instructions and Data
 * cells plus its questions (points, answer range, declared checks, key,
 * ordered hints and one Tip). Everything is validated when the module loads
 * (`defineLevelModule`), so a malformed module fails at import and in the
 * tests, never at Start. Hints and Tips live only in the snapshot (AD-9).
 *
 * Engine code reads levels only through `src/content/levels/index.ts`.
 */

/** One cell value written into the exam workbook: text or a number. */
export type ExamCellValue = string | number;

/** Cells per sheet name, then per A1 reference (`{ Data: { A1: "Lini" } }`). */
export type ExamCells = Readonly<Record<string, Readonly<Record<string, ExamCellValue>>>>;

export type LevelPhase = "v1" | "next";
export type LevelItemKind = "practice" | "test";

/** The fields every scenario has; a level's own scenario schema extends them. */
export interface Scenario {
  /** Kebab-case, unique in the level: the snapshot's `scenarioId`. */
  id: string;
  title: string;
  story: string;
}

/** One question of a generated exam (AD-3). */
export interface ExamQuestion {
  /** 1…n, in order; prompt `n` is Instructions line `n`. */
  number: number;
  prompt: string;
  /** Integer > 0; the questions of an exam sum to 100. */
  points: number;
  /** The sheet the answer cells are on. */
  sheet: string;
  /** Answer cells, A1 without `$`: `H2:H13`, `O2:R6`, `I2`. */
  range: string;
  /** Declared checks (names from `CHECKERS`); `grade()` (epic 3) runs them. */
  checks: z.infer<typeof checkSchema>[];
  /** The expected value of every cell of `range`, and of no other cell. */
  key: Readonly<Record<string, ExamCellValue>>;
  /**
   * Up to `MAX_HINTS_PER_QUESTION` hints in Indonesian, from nudge to method; never a key value or the full formula.
   * At least one when the item's hint quota is above 0 (`hintsRuleIssue`); the final exam (quota 0) has none.
   * Excel terms (functions, cells, ranges, error values) between backticks, as in Tip titles and bodies (5.5, `rich-text.ts`).
   */
  hints: string[];
  /** The question's Tip (CAP-8); one id means one Tip content across the level. */
  tip: Tip;
}

export interface GeneratedExam {
  cells: ExamCells;
  questions: ExamQuestion[];
  /**
   * Sheets the exam adds after the template's own (the final exam's data
   * sheets, 7.4), in tab order: Start creates them empty and writes their
   * cells. The learner moves each to its own workbook, so no answer is on them.
   */
  sourceSheets?: string[];
}

/** What Start stores with the attempt (AD-3): enough to grade it later without re-generating. */
export interface ExamSnapshot {
  /** `SNAPSHOT_VERSION`; a snapshot of another version is not graded. */
  version: typeof SNAPSHOT_VERSION;
  contentVersion: number;
  scenarioId: string;
  seed: number;
  /** The level's `hintQuota` at Start (CAP-7). */
  hintQuota: number;
  /** The time limit in seconds at Start, for a timed item only (Ujian Akhir, 7.2); the database enforces `deadline_at`. */
  timeLimitS?: number;
  questions: ExamQuestion[];
}

export interface LevelItem<S extends Scenario = Scenario> {
  /** `L01-P1` … `L09-T` (Consistency Conventions › Naming). */
  id: string;
  kind: LevelItemKind;
  /** Practice 1–5; the Test is item 6. */
  number: number;
  /**
   * The item's Materi (5.7): 2–`MAX_MATERI_CARDS` short cards a Practice shows
   * before Start and on its Exam screen. Static per item (not per seed), not
   * graded, not in the snapshot. A Practice must have it; the Test must not.
   */
  materi?: readonly MateriCard[];
  /** Pure and deterministic: draws only from `createRandom(seed)`. Same seed and scenario, same exam. */
  generate(seed: number, scenario: S): GeneratedExam;
}

export interface LevelModule<S extends Scenario = Scenario> {
  /** Folder name: `01-fondasi`. */
  id: string;
  number: number;
  /** Curriculum name (Indonesian): `Fondasi`. */
  name: string;
  phase: LevelPhase;
  /** Bumped with every content change (AD-10); stored in each attempt's snapshot. */
  contentVersion: number;
  /** Curriculum functions of the level, in Excel's own (English) names (`level-curriculum.md`). */
  functions: readonly string[];
  /** Hints per attempt (CAP-7). */
  hintQuota: number;
  /** Time limit in seconds for a timed module (the final exam `UA`, 7.2); absent for levels. */
  timeLimitS?: number;
  /** The scenario bank, shared by the level's items (≥10 in V1). */
  scenarios: readonly S[];
  /** The level's scenario shape (extends `scenarioSchema`); every scenario must pass it. */
  scenarioSchema: z.ZodType<S>;
  items: readonly LevelItem<S>[];
  /** The level's full lessons (5.8), in reading order; the Materi page lists them. */
  lessons?: readonly Lesson[];
}

/** Item ids, as the `attempts.item_id` check in migration 20261102000001. */
export const ITEM_ID_RE = /^L\d{2}-(P[1-5]|T)$|^UA$/;

/** The sheets of templates v1 and v2 (`assets/templates/README.md` › Layout v1; v2 keeps them). */
export const INSTRUCTIONS_SHEET = "Instructions";
export const DATA_SHEET = "Data";
export const TEMPLATE_SHEETS: readonly string[] = [INSTRUCTIONS_SHEET, DATA_SHEET];

/**
 * The Instructions cells of templates v1 and v2, the content ↔ template
 * contract: B2 title, B4 scenario, B6:B15 lines (the prompts "1. …", then
 * e.g. the Finish line). B6:B10 are wrapped in the template; B11:B15 (added
 * for the six questions of a Test, then the nine of the final exam, 7.4)
 * are new cells in the same column that generation styles like B6
 * (`generateExamWorkbook`: wrapped too).
 */
export const INSTRUCTIONS_CELLS = {
  title: "B2",
  scenario: "B4",
  lines: ["B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "B14", "B15"],
} as const;

/**
 * At most 9 questions in any exam: prompts take lines B6:B14, and the last
 * line (B15) is kept for the Finish line, so no item can write past
 * `INSTRUCTIONS_CELLS.lines`. Only the final exam (7.4) has more than
 * `MAX_QUESTIONS`.
 */
export const MAX_EXAM_QUESTIONS = INSTRUCTIONS_CELLS.lines.length - 1;

/** At most 6 questions in a level's Practice or Test (`defineLevelModule`). */
export const MAX_QUESTIONS = 6;
export const TOTAL_POINTS = 100;
/** Practices in V1 have at least this many scenarios (AD-2). */
export const MIN_SCENARIOS_V1 = 10;
/** The seed `defineLevelModule` generates every (item, scenario) with. */
export const LOAD_CHECK_SEED = 1;
/** The seeds `defineLevelModule` also generates every (item, scenario) with, to check one Tip id is one content. */
export const TIP_CHECK_SEEDS: readonly number[] = [LOAD_CHECK_SEED, 2, 3, 4, 5];
/** A level's hint quota, at most (CAP-7). */
export const MAX_HINT_QUOTA = 20;
/** Hints per question, at most (and at least 1 when the item's hint quota is above 0: `hintsRuleIssue`). */
export const MAX_HINTS_PER_QUESTION = 3;
/** The `ExamSnapshot` shape version: 2 adds `version`, `hintQuota`, and hints and a Tip per question. */
export const SNAPSHOT_VERSION = 2;

const MAX_ANSWER_CELLS = 2000;
const A1_REF_RE = /^[A-Z]{1,3}[1-9]\d{0,6}$/;
const KEBAB_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** A `MateriCard.lessonId`: `lesson-id` (same level) or `NN-level/lesson-id` (any level). */
export const LESSON_REF_RE = /^(?:\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The Materi page of a lesson: the one place the `/materi` URL format lives. */
export function lessonPath(levelId: string, lessonId: string): string {
  return `/materi/${levelId}/${lessonId}`;
}

/** A card's `lessonId` as a level id and lesson id; a bare id belongs to `ownLevelId`. */
export function resolveLessonRef(ref: string, ownLevelId: string): { levelId: string; lessonId: string } {
  const slash = ref.indexOf("/");
  return slash === -1 ? { levelId: ownLevelId, lessonId: ref } : { levelId: ref.slice(0, slash), lessonId: ref.slice(slash + 1) };
}
const ALLOWED_INSTRUCTIONS = new Set<string>([
  INSTRUCTIONS_CELLS.title,
  INSTRUCTIONS_CELLS.scenario,
  ...INSTRUCTIONS_CELLS.lines,
]);

const cellValueSchema = z.union([z.string(), z.number().finite()]);

/** Exam cells: at least one sheet, each with at least one cell, A1 references only. */
export const examCellsSchema = z
  .record(
    z.string().min(1).max(31),
    z
      .record(z.string().regex(A1_REF_RE), cellValueSchema)
      .refine((cells) => Object.keys(cells).length > 0, "A sheet needs at least one cell"),
  )
  .refine((sheets) => Object.keys(sheets).length > 0, "At least one sheet");

/** The base scenario: kebab id, title, story. Levels extend it with their own fields. */
export const scenarioSchema = z.object({
  id: z.string().regex(KEBAB_RE).max(64),
  title: z.string().trim().min(1).max(120),
  story: z.string().trim().min(1).max(1000),
});

/**
 * One keyboard shortcut in Excel's own key names: modifiers (`Ctrl`, `Shift`,
 * `Alt`, `Fn`) joined with `+` to one key (`Ctrl+Shift+%`, `Fn+F4`), or one key
 * alone (`F4`). Not prose (`F4 lalu Enter`), not lowercase (`ctrl d`), not `Ctrl++`.
 */
export const SHORTCUT_RE =
  /^(?:(?:Ctrl|Shift|Alt|Fn)\+)*(?:[A-Z0-9]|F(?:[1-9]|1[0-2])|Enter|Tab|Esc|Space|Home|End|Delete|Backspace|Insert|PageUp|PageDown|Up|Down|Left|Right|[%$#!@^&*()\-=;:'",.\/\\[\]`~])$/;

/** A Tip (CAP-8): what Results shows under a question and the Tips collection keeps, by `id`. */
export const tipSchema = z
  .object({
    /** Kebab-case: one id is one Tip content across the level (the Tips collection dedupes by id). */
    id: z.string().regex(KEBAB_RE).max(64),
    title: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(2000),
    /** Keyboard shortcuts, in Excel's own key names joined with `+` (`Ctrl+Shift+%`, `F4`). */
    shortcuts: z.array(z.string().max(40).regex(SHORTCUT_RE, "Shortcut must be Excel key names joined with + (Ctrl+D, F4)")).max(10),
  })
  .strict();

export type Tip = z.infer<typeof tipSchema>;

/** Materi cards per Practice, at least and at most (5.7). */
export const MIN_MATERI_CARDS = 2;
export const MAX_MATERI_CARDS = 4;
/** Click steps per Materi card, at most. */
export const MAX_MATERI_STEPS = 5;

/**
 * Inline markup of Materi text (`materiSegments`): `` `=SUM(A2:A9)` `` is a
 * formula, cell or menu (rendered as `<code lang="en">`), `[[Ctrl+D]]` a key
 * (rendered as `<kbd>`; it must match `SHORTCUT_RE`). Inside code, `[[…]]` is
 * plain code.
 */
const materiTextSchema = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .superRefine((text, ctx) => {
      if (text.includes("``")) ctx.addIssue({ code: "custom", message: "Empty code span in Materi text" });
      if ((text.match(/`/g)?.length ?? 0) % 2 !== 0) ctx.addIssue({ code: "custom", message: "Unclosed ` in Materi text" });
      for (const segment of materiSegments(text)) {
        if (segment.kind === "key" && !SHORTCUT_RE.test(segment.value)) {
          ctx.addIssue({ code: "custom", message: `Key [[${segment.value}]] is not Excel key names joined with +` });
        }
        if (segment.kind === "text" && (segment.value.includes("[[") || segment.value.includes("]]"))) {
          ctx.addIssue({ code: "custom", message: "Unclosed [[ ]] in Materi text" });
        }
      }
    });

/** One Materi card (5.7): title · concept · example formula · click steps · shortcuts. Indonesian, Excel names in English. */
export const materiCardSchema = z
  .object({
    /** Kebab-case, unique in the level. */
    id: z.string().regex(KEBAB_RE).max(64),
    title: materiTextSchema(120),
    /** One or two sentences. */
    concept: materiTextSchema(500),
    example: z
      .object({
        /** One formula as typed in Excel: starts with `=`. */
        formula: z.string().trim().min(2).startsWith("=").max(120),
        /** What the formula means (Indonesian). */
        note: materiTextSchema(300),
      })
      .strict(),
    steps: z.array(materiTextSchema(300)).min(1).max(MAX_MATERI_STEPS),
    shortcuts: z.array(z.string().max(40).regex(SHORTCUT_RE, "Shortcut must be Excel key names joined with + (Ctrl+D, F4)")).max(6),
    /**
     * The full lesson on this card's topic (5.8): the card links "Baca materi lengkap".
     * A lesson id of the same level (`isi-cepat`), or `<level id>/<lesson id>` for another level
     * (`02-logika/countif`; resolved by the level registry, `assertLessonRefsResolve`).
     */
    lessonId: z.string().regex(LESSON_REF_RE).max(130).optional(),
  })
  .strict();

export type MateriCard = z.infer<typeof materiCardSchema>;

/** Every text of a Materi card, with its path in the card (for the Microsoft 365-only check). */
function materiTexts(card: MateriCard): [string, (string | number)[]][] {
  return [
    [card.title, ["title"]],
    [card.concept, ["concept"]],
    [card.example.formula, ["example", "formula"]],
    [card.example.note, ["example", "note"]],
    ...card.steps.map((step, i): [string, (string | number)[]] => [step, ["steps", i]]),
    ...card.shortcuts.map((shortcut, i): [string, (string | number)[]] => [shortcut, ["shortcuts", i]]),
  ];
}

/** Examples per lesson, at least and at most (5.8). */
export const MIN_LESSON_EXAMPLES = 2;
export const MAX_LESSON_EXAMPLES = 4;

const lessonCellSchema = z.union([z.string().max(60), z.number().finite()]);

/** One worked example of a lesson: a small sheet (row 1 the headers, data from row 2), one formula, its result. */
export const lessonExampleSchema = z
  .object({
    title: materiTextSchema(120),
    table: z
      .object({
        /** Row 1 of the sheet, from column A: a label, or a number a formula calculates with (`=$A2*B$1`). */
        headers: z.array(z.union([z.string().trim().min(1).max(60), z.number().finite()])).min(1).max(8),
        /** Rows 2…, each as long as `headers` (`""` is an empty cell). */
        rows: z.array(z.array(lessonCellSchema)).min(1).max(10),
      })
      .strict()
      .refine((table) => table.rows.every((row) => row.length === table.headers.length), "Every row is as long as the headers"),
    /** One formula as typed in Excel: starts with `=`. */
    formula: z.string().trim().min(2).startsWith("=").max(160),
    /** What the formula returns (Indonesian, markup allowed). */
    result: materiTextSchema(300),
    /** Why, step by step (Indonesian, markup allowed). */
    note: materiTextSchema(800),
  })
  .strict();

/**
 * A full lesson (5.8): one topic of a level, read on `/materi/<level>/<lesson>`
 * any time (no level gating). Static content, not graded, not in the snapshot.
 * Text uses the Materi markup (`` `…` `` code, `[[Ctrl+T]]` keys).
 */
export const lessonSchema = z
  .object({
    /** Kebab-case, unique in the level: the URL segment. */
    id: z.string().regex(KEBAB_RE).max(64),
    title: materiTextSchema(120),
    /** What it is and when to use it, in one or two sentences. */
    summary: materiTextSchema(600),
    sections: z
      .array(z.object({ heading: materiTextSchema(120), paragraphs: z.array(materiTextSchema(1500)).min(1).max(8) }).strict())
      .min(1)
      .max(8),
    syntax: z
      .object({
        formula: z.string().trim().min(2).startsWith("=").max(160),
        args: z.array(z.object({ name: z.string().trim().min(1).max(60), explain: materiTextSchema(500) }).strict()).min(1).max(8),
      })
      .strict(),
    examples: z.array(lessonExampleSchema).min(MIN_LESSON_EXAMPLES).max(MAX_LESSON_EXAMPLES),
    mistakes: z.array(materiTextSchema(500)).min(1).max(8),
    shortcuts: z
      .array(
        z
          .object({
            keys: z.string().max(40).regex(SHORTCUT_RE, "Shortcut must be Excel key names joined with + (Ctrl+D, F4)"),
            explain: materiTextSchema(300),
          })
          .strict(),
      )
      .max(8),
  })
  .strict();

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonExample = Lesson["examples"][number];

/** Every text of a lesson, with its path (for the Microsoft 365-only check). */
function lessonTexts(lesson: Lesson): [string, (string | number)[]][] {
  const texts: [string, (string | number)[]][] = [
    [lesson.title, ["title"]],
    [lesson.summary, ["summary"]],
    [lesson.syntax.formula, ["syntax", "formula"]],
  ];
  lesson.sections.forEach((section, s) => {
    texts.push([section.heading, ["sections", s, "heading"]]);
    section.paragraphs.forEach((p, i) => texts.push([p, ["sections", s, "paragraphs", i]]));
  });
  lesson.syntax.args.forEach((arg, a) => texts.push([`${arg.name} ${arg.explain}`, ["syntax", "args", a]]));
  lesson.examples.forEach((example, e) => {
    texts.push([example.title, ["examples", e, "title"]], [example.formula, ["examples", e, "formula"]]);
    texts.push([example.result, ["examples", e, "result"]], [example.note, ["examples", e, "note"]]);
  });
  lesson.mistakes.forEach((m, i) => texts.push([m, ["mistakes", i]]));
  lesson.shortcuts.forEach((k, i) => texts.push([k.explain, ["shortcuts", i]]));
  return texts;
}

/** One hint: Indonesian text, not blank. */
export const hintSchema = z.string().trim().min(1).max(500);

export const examQuestionSchema = z
  .object({
    number: z.number().int().min(1).max(MAX_EXAM_QUESTIONS),
    prompt: z.string().trim().min(1).max(1000),
    points: z.number().int().positive(),
    sheet: z.string().min(1).max(31),
    range: z.string().min(2),
    checks: z.array(checkSchema).min(1),
    key: z.record(z.string().regex(A1_REF_RE), cellValueSchema),
    hints: z.array(hintSchema).max(MAX_HINTS_PER_QUESTION),
    tip: tipSchema,
  })
  .strict();

function addPointsIssues(questions: readonly { number: number; points: number }[], ctx: z.RefinementCtx) {
  questions.forEach((question, index) => {
    if (question.number !== index + 1) {
      ctx.addIssue({ code: "custom", path: ["questions", index, "number"], message: `Question ${index + 1} must be number ${index + 1}` });
    }
  });
  const total = questions.reduce((sum, question) => sum + question.points, 0);
  if (total !== TOTAL_POINTS) {
    ctx.addIssue({ code: "custom", path: ["questions"], message: `Points sum to ${total}, not ${TOTAL_POINTS}` });
  }
}

/**
 * The hints rule (3.4, closed in 7.4): with a hint quota above 0 every
 * question has 1–`MAX_HINTS_PER_QUESTION` hints; with quota 0 (Level 4, the
 * final exam) a question may have none (`examQuestionSchema` caps them at
 * `MAX_HINTS_PER_QUESTION` either way). `null` when the questions keep it.
 */
export function hintsRuleIssue(hintQuota: number, questions: readonly { number: number; hints: readonly string[] }[]): string | null {
  if (hintQuota === 0) return null;
  const bare = questions.find((question) => question.hints.length === 0);
  return bare === undefined ? null : `Question ${bare.number} has no hint, but the hint quota is ${hintQuota} (1–${MAX_HINTS_PER_QUESTION} hints each)`;
}

function addHintsIssue(hintQuota: number, questions: readonly { number: number; hints: readonly string[] }[], ctx: z.RefinementCtx) {
  const issue = hintsRuleIssue(hintQuota, questions);
  if (issue !== null) ctx.addIssue({ code: "custom", path: ["questions"], message: issue });
}

/** A sheet name Excel accepts: 1–31 characters, none of `[ ] : * ? / \`, not starting or ending with `'`. */
const SHEET_NAME_RE = /^(?!')[^[\]:*?/\\]{1,31}(?<!')$/;

function addM365Issue(text: string, path: (string | number)[], ctx: z.RefinementCtx) {
  const found = findM365Functions(text);
  if (found.length > 0) {
    ctx.addIssue({ code: "custom", path, message: `Microsoft 365-only function ${found.join(", ")} (Excel 2021 has none)` });
  }
}

/**
 * The output of `generate()`, as Start writes it into the template and stores
 * it (AD-3): the Instructions and Data sheets, plus the `sourceSheets` it adds
 * (the final exam's data, 7.4; never an answer sheet); Instructions only in
 * `INSTRUCTIONS_CELLS`, with the title and scenario, prompt `n` on line `n`
 * as "n. …"; Data from A1; questions 1…n (n ≤ `MAX_EXAM_QUESTIONS`; a level item ≤ `MAX_QUESTIONS`) whose integer points sum
 * to 100, each with `value_equals_key` (or `values_equal_key`) and a key covering exactly its answer
 * cells, which stay empty and belong to one question only (a pivot question
 * instead: a pivot check, one empty anchor cell, an empty key); at most 3 hints (the
 * hint quota's rule, `hintsRuleIssue`, is checked where the quota is known) and one
 * Tip per question, Tip ids unique in the exam; no Microsoft 365-only function
 * name anywhere (Instructions and Data text, prompts, `uses_functions`, hints,
 * Tip title, body and shortcuts).
 */
export const generatedExamSchema = z
  .object({
    cells: examCellsSchema,
    questions: z.array(examQuestionSchema).min(1).max(MAX_EXAM_QUESTIONS),
    sourceSheets: z.array(z.string().regex(SHEET_NAME_RE, "An Excel sheet name")).min(1).max(5).optional(),
  })
  .strict()
  .superRefine((exam, ctx) => {
    const added = exam.sourceSheets ?? [];
    added.forEach((sheet, i) => {
      const upper = sheet.toUpperCase();
      if (TEMPLATE_SHEETS.some((name) => name.toUpperCase() === upper) || added.findIndex((other) => other.toUpperCase() === upper) !== i) {
        ctx.addIssue({ code: "custom", path: ["sourceSheets", i], message: `Source sheet ${sheet} is a template sheet or listed twice` });
      }
      if (exam.cells[sheet] === undefined) {
        ctx.addIssue({ code: "custom", path: ["sourceSheets", i], message: `Source sheet ${sheet} has no cells` });
      }
    });
    const sheets = Object.keys(exam.cells);
    for (const sheet of sheets) {
      if (!TEMPLATE_SHEETS.includes(sheet) && !added.includes(sheet)) {
        ctx.addIssue({ code: "custom", path: ["cells", sheet], message: `The template has no sheet ${sheet} and the exam does not add it (sourceSheets)` });
      }
    }
    const instructions = exam.cells[INSTRUCTIONS_SHEET];
    const data = exam.cells[DATA_SHEET];
    if (!instructions) {
      ctx.addIssue({ code: "custom", path: ["cells", INSTRUCTIONS_SHEET], message: "Instructions sheet missing" });
    } else {
      for (const [ref, value] of Object.entries(instructions)) {
        if (!ALLOWED_INSTRUCTIONS.has(ref)) {
          ctx.addIssue({ code: "custom", path: ["cells", INSTRUCTIONS_SHEET, ref], message: `Template v1 writes no Instructions!${ref}` });
        }
        if (typeof value !== "string" || value.trim() === "") {
          ctx.addIssue({ code: "custom", path: ["cells", INSTRUCTIONS_SHEET, ref], message: "Instructions cells hold text" });
        } else {
          addM365Issue(value, ["cells", INSTRUCTIONS_SHEET, ref], ctx);
        }
      }
      for (const ref of [INSTRUCTIONS_CELLS.title, INSTRUCTIONS_CELLS.scenario]) {
        if (instructions[ref] === undefined) {
          ctx.addIssue({ code: "custom", path: ["cells", INSTRUCTIONS_SHEET, ref], message: `Instructions!${ref} missing` });
        }
      }
    }
    for (const [sheet, cells] of Object.entries(exam.cells)) {
      if (sheet === INSTRUCTIONS_SHEET) continue;
      for (const [ref, value] of Object.entries(cells)) {
        if (typeof value === "string") addM365Issue(value, ["cells", sheet, ref], ctx);
      }
    }
    if (!data || data.A1 === undefined) {
      ctx.addIssue({ code: "custom", path: ["cells", DATA_SHEET], message: "Data starts at A1" });
    }

    addPointsIssues(exam.questions, ctx);

    const answerCells = new Set<string>();
    const tipIds = new Set<string>();
    exam.questions.forEach((question, index) => {
      const at = (...rest: (string | number)[]) => ["questions", index, ...rest];
      addM365Issue(question.prompt, at("prompt"), ctx);
      question.hints.forEach((hint, h) => addM365Issue(hint, at("hints", h), ctx));
      addM365Issue(question.tip.title, at("tip", "title"), ctx);
      addM365Issue(question.tip.body, at("tip", "body"), ctx);
      question.tip.shortcuts.forEach((shortcut, k) => addM365Issue(shortcut, at("tip", "shortcuts", k), ctx));
      if (tipIds.has(question.tip.id)) {
        ctx.addIssue({ code: "custom", path: at("tip", "id"), message: `Tip ${question.tip.id} is used by two questions` });
      }
      tipIds.add(question.tip.id);
      const line = INSTRUCTIONS_CELLS.lines[question.number - 1];
      if (instructions && line && instructions[line] !== `${question.number}. ${question.prompt}`) {
        ctx.addIssue({ code: "custom", path: at("prompt"), message: `Instructions!${line} must be "${question.number}. " + the prompt` });
      }
      question.checks.forEach((check, c) => {
        if (check.name === "uses_functions" || check.name === "uses_any_function") addM365Issue(check.functions.join(" "), at("checks", c), ctx);
      });
      const pivot = isObjectQuestion(question);
      if (!pivot && !question.checks.some((check) => check.name === "value_equals_key" || check.name === "values_equal_key")) {
        ctx.addIssue({ code: "custom", path: at("checks"), message: "Every question checks value_equals_key (or values_equal_key, or a pivot, chart or conditional formatting check)" });
      }
      if (question.sheet === INSTRUCTIONS_SHEET || !TEMPLATE_SHEETS.includes(question.sheet)) {
        ctx.addIssue({ code: "custom", path: at("sheet"), message: `Answers cannot go on ${question.sheet}` });
      }
      const cells = expandRange(question.range, MAX_ANSWER_CELLS);
      if (!cells) {
        ctx.addIssue({ code: "custom", path: at("range"), message: `Malformed answer range ${question.range}` });
        return;
      }
      if (pivot) {
        // A pivot question (Level 7): one anchor cell the prompt names, an empty key (the expected values are in
        // `pivot_values`), and its anchor may be every pivot question's (they grade one PivotTable). A chart or
        // conditional formatting question (Level 9) likewise; its anchor is the first cell of the range it is
        // about (data or another question's answer), so it may be written.
        if (cells.length !== 1) ctx.addIssue({ code: "custom", path: at("range"), message: `A pivot question's range is one anchor cell, not ${question.range}` });
        if (Object.keys(question.key).length > 0) ctx.addIssue({ code: "custom", path: at("key"), message: "A pivot question's key is empty" });
        if (!isPivotQuestion(question)) return;
        for (const ref of cells) {
          if ((exam.cells[question.sheet] ?? {})[ref] !== undefined) {
            ctx.addIssue({ code: "custom", path: at("range"), message: `Answer cell ${question.sheet}!${ref} is written` });
          }
        }
        return;
      }
      const keyRefs = Object.keys(question.key);
      const inRange = new Set(cells);
      const missing = cells.filter((ref) => question.key[ref] === undefined);
      const extra = keyRefs.filter((ref) => !inRange.has(ref));
      if (missing.length > 0 || extra.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: at("key"),
          message: `Key must cover exactly ${question.range} (missing ${missing.join(",") || "none"}, extra ${extra.join(",") || "none"})`,
        });
      }
      const written = exam.cells[question.sheet] ?? {};
      for (const ref of cells) {
        if (written[ref] !== undefined) {
          ctx.addIssue({ code: "custom", path: at("range"), message: `Answer cell ${question.sheet}!${ref} is written` });
        }
        const id = `${question.sheet}!${ref}`;
        if (answerCells.has(id)) {
          ctx.addIssue({ code: "custom", path: at("range"), message: `Answer cell ${id} belongs to two questions` });
        }
        answerCells.add(id);
      }
    });
  });

/**
 * `attempts.snapshot` (AD-3): snapshot version, content version, scenario,
 * seed, the level's hint quota and the questions with their keys, hints and
 * Tips. A snapshot without them (v1) fails here and is not graded (U5).
 */
/** Upper bound of a timed item's limit (two hours; the final exam is one). */
export const MAX_TIME_LIMIT_S = 7200;

export const examSnapshotSchema = z
  .object({
    version: z.literal(SNAPSHOT_VERSION),
    contentVersion: z.number().int().positive(),
    scenarioId: scenarioSchema.shape.id,
    seed: z.number().refine(isSeed, "Seed is a uint32"),
    hintQuota: z.number().int().min(0).max(MAX_HINT_QUOTA),
    timeLimitS: z.number().int().positive().max(MAX_TIME_LIMIT_S).optional(),
    questions: z.array(examQuestionSchema).min(1).max(MAX_EXAM_QUESTIONS),
  })
  .strict()
  .superRefine((snapshot, ctx) => {
    addPointsIssues(snapshot.questions, ctx);
    addHintsIssue(snapshot.hintQuota, snapshot.questions, ctx);
  });

const levelItemSchema = z.object({
  id: z.string().regex(ITEM_ID_RE),
  kind: z.enum(["practice", "test"]),
  number: z.number().int().min(1).max(6),
  generate: z.custom<LevelItem["generate"]>((value) => typeof value === "function", "generate must be a function"),
  materi: z.array(materiCardSchema).optional(),
});

/** The static shape of a `LevelModule`, checked when the module loads (Consistency Conventions › Validation). */
export const levelModuleSchema = z
  .object({
    id: z.string().regex(/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/),
    number: z.number().int().min(1).max(99),
    name: z.string().min(1),
    phase: z.enum(["v1", "next"]),
    contentVersion: z.number().int().positive(),
    functions: z.array(z.string().trim().min(1)).min(1),
    hintQuota: z.number().int().min(0).max(MAX_HINT_QUOTA),
    timeLimitS: z.number().int().positive().max(MAX_TIME_LIMIT_S).optional(),
    scenarios: z.array(scenarioSchema),
    scenarioSchema: z.custom<z.ZodType>(
      (value) => typeof (value as { safeParse?: unknown } | null)?.safeParse === "function",
      "scenarioSchema must be a zod schema",
    ),
    items: z.array(levelItemSchema),
    lessons: z.array(lessonSchema).optional(),
  })
  .superRefine((level, ctx) => {
    const nn = String(level.number).padStart(2, "0");
    if (!level.id.startsWith(`${nn}-`)) {
      ctx.addIssue({ code: "custom", path: ["id"], message: `Level ${level.number} lives in a folder starting with ${nn}-` });
    }
    level.functions.forEach((name, index) => addM365Issue(name, ["functions", index], ctx));
    if (level.phase === "v1" && level.scenarios.length < MIN_SCENARIOS_V1) {
      ctx.addIssue({
        code: "custom",
        path: ["scenarios"],
        message: `A V1 level needs at least ${MIN_SCENARIOS_V1} scenarios, has ${level.scenarios.length}`,
      });
    }
    const scenarioIds = new Set<string>();
    level.scenarios.forEach((scenario, index) => {
      if (scenarioIds.has(scenario.id)) {
        ctx.addIssue({ code: "custom", path: ["scenarios", index, "id"], message: `Duplicate scenario ${scenario.id}` });
      }
      scenarioIds.add(scenario.id);
    });
    const lessonIds = new Set<string>();
    (level.lessons ?? []).forEach((lesson, l) => {
      if (lessonIds.has(lesson.id)) ctx.addIssue({ code: "custom", path: ["lessons", l, "id"], message: `Duplicate lesson ${lesson.id}` });
      lessonIds.add(lesson.id);
      for (const [text, path] of lessonTexts(lesson)) addM365Issue(text, ["lessons", l, ...path], ctx);
    });
    const seen = new Set<string>();
    const materiIds = new Set<string>();
    level.items.forEach((item, index) => {
      const expected = item.kind === "practice" ? `L${nn}-P${item.number}` : `L${nn}-T`;
      if (item.kind === "practice" && item.number > 5) {
        ctx.addIssue({ code: "custom", path: ["items", index, "number"], message: "Practices are numbered 1–5" });
      }
      if (item.kind === "test" && item.number !== 6) {
        ctx.addIssue({ code: "custom", path: ["items", index, "number"], message: "The Test is item 6" });
      }
      if (item.id !== expected) {
        ctx.addIssue({ code: "custom", path: ["items", index, "id"], message: `Item id must be ${expected}` });
      }
      if (seen.has(item.id)) {
        ctx.addIssue({ code: "custom", path: ["items", index, "id"], message: `Duplicate item ${item.id}` });
      }
      seen.add(item.id);
      const materi = item.materi ?? [];
      if (item.kind === "practice" && (materi.length < MIN_MATERI_CARDS || materi.length > MAX_MATERI_CARDS)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "materi"],
          message: `${item.id} needs ${MIN_MATERI_CARDS}–${MAX_MATERI_CARDS} Materi cards, has ${materi.length}`,
        });
      }
      if (item.kind === "test" && item.materi !== undefined) {
        ctx.addIssue({ code: "custom", path: ["items", index, "materi"], message: `${item.id} is a Test: no Materi` });
      }
      materi.forEach((card, c) => {
        const at = ["items", index, "materi", c];
        if (materiIds.has(card.id)) ctx.addIssue({ code: "custom", path: [...at, "id"], message: `Materi card ${card.id} is used twice in the level` });
        materiIds.add(card.id);
        for (const [text, path] of materiTexts(card)) addM365Issue(text, [...at, ...path], ctx);
        // Same-level refs are checked here; `<level>/<lesson>` refs by the registry (it knows every level).
        const ref = card.lessonId === undefined ? undefined : resolveLessonRef(card.lessonId, level.id);
        if (ref !== undefined && ref.levelId === level.id && !lessonIds.has(ref.lessonId)) {
          ctx.addIssue({ code: "custom", path: [...at, "lessonId"], message: `Materi card ${card.id} links lesson ${card.lessonId}, which the level does not have` });
        }
      });
    });
  });

/**
 * Validates a level module at load time and returns it unchanged; throws on a
 * malformed module: the static shape (`levelModuleSchema`), every scenario
 * against the level's `scenarioSchema`, and every item's `generate` once per
 * scenario and seed of `TIP_CHECK_SEEDS` (`LOAD_CHECK_SEED` first) against
 * `generatedExamSchema` (at most `MAX_QUESTIONS` questions, no added sheet,
 * the hints rule of the level's quota: `hintsRuleIssue`), and that one Tip id
 * has one content across every generated item × scenario × seed.
 */
export function defineLevelModule<S extends Scenario>(level: LevelModule<S>): LevelModule<S> {
  levelModuleSchema.parse(level);
  const problems: string[] = [];
  for (const scenario of level.scenarios) {
    const parsed = level.scenarioSchema.safeParse(scenario);
    if (!parsed.success) problems.push(`scenario ${scenario.id}: ${z.prettifyError(parsed.error)}`);
  }
  if (problems.length === 0) {
    const tips = new Map<string, { tip: Tip; where: string }>();
    for (const item of level.items) {
      for (const scenario of level.scenarios) {
        // One problem per (item, scenario): the first seed that fails.
        for (const seed of TIP_CHECK_SEEDS) {
          const where = `${item.id} × ${scenario.id} (seed ${seed})`;
          let exam: unknown;
          try {
            exam = item.generate(seed, scenario);
          } catch (error) {
            problems.push(`${where}: generate threw ${error instanceof Error ? error.message : String(error)}`);
            break;
          }
          const parsed = generatedExamSchema.safeParse(exam);
          if (!parsed.success) {
            problems.push(`${where}: ${z.prettifyError(parsed.error)}`);
            break;
          }
          if (parsed.data.questions.length > MAX_QUESTIONS || parsed.data.sourceSheets !== undefined) {
            problems.push(`${where}: a level item has at most ${MAX_QUESTIONS} questions and adds no sheet`);
            break;
          }
          const hints = hintsRuleIssue(level.hintQuota, parsed.data.questions);
          if (hints !== null) {
            problems.push(`${where}: ${hints}`);
            break;
          }
          const before = problems.length;
          for (const question of parsed.data.questions) {
            const seen = tips.get(question.tip.id);
            if (seen === undefined) tips.set(question.tip.id, { tip: question.tip, where });
            else if (!sameTip(seen.tip, question.tip)) {
              problems.push(`${where}: Tip ${question.tip.id} differs from the one in ${seen.where} (one id, one Tip)`);
            }
          }
          if (problems.length > before) break;
        }
      }
    }
  }
  if (problems.length > 0) throw new Error(`Level ${level.id} is malformed:\n${problems.join("\n")}`);
  return level;
}

/** Whether two Tips are the same: id, title, body and shortcuts in order. */
export function sameTip(a: Tip, b: Tip): boolean {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.body === b.body &&
    a.shortcuts.length === b.shortcuts.length &&
    a.shortcuts.every((shortcut, i) => shortcut === b.shortcuts[i])
  );
}

/**
 * An item's kind and number from its id alone (`L01-T` → test 6, `L01-P3` →
 * practice 3), `null` for any other id (`UA`, malformed). `defineLevelModule`
 * pins `LNN-T` ↔ `kind: "test"`, so this agrees with the registry and still
 * answers for an item the registry no longer has (no stored `kind`, no migration).
 */
export function itemFromId(id: string): { kind: LevelItemKind; number: number } | null {
  const match = /^L\d{2}-(?:P([1-5])|(T))$/.exec(id);
  if (match === null) return null;
  return match[2] === "T" ? { kind: "test", number: 6 } : { kind: "practice", number: Number(match[1]) };
}

/** `test` for `LNN-T`, `practice` for `LNN-Pn`, else `null` (`itemFromId`). */
export function kindFromItemId(id: string): LevelItemKind | null {
  return itemFromId(id)?.kind ?? null;
}

/** UI label of an item: "Practice 1", "Test". */
export function itemLabel(item: Pick<LevelItem, "kind" | "number">): string {
  return item.kind === "practice" ? `Practice ${item.number}` : "Test";
}

/** A piece of Materi text: plain Indonesian, a formula/cell/menu (`` `…` ``), or a key (`[[…]]`). */
export type MateriSegment = { kind: "text" | "code" | "key"; value: string };

/**
 * Materi text split into its inline markup (`materiCardSchema`): `` `x` `` →
 * code, `[[Ctrl+D]]` → key, everything else text, in order. Unmarked text is
 * one text segment.
 */
export function materiSegments(text: string): MateriSegment[] {
  const segments: MateriSegment[] = [];
  const re = /`([^`]+)`|\[\[(.+?)\]\]/g;
  let last = 0;
  for (const match of text.matchAll(re)) {
    if (match.index > last) segments.push({ kind: "text", value: text.slice(last, match.index) });
    segments.push(match[1] !== undefined ? { kind: "code", value: match[1] } : { kind: "key", value: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ kind: "text", value: text.slice(last) });
  return segments;
}
