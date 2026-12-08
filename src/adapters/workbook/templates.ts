import { createHash } from "node:crypto";
import { EMPTY_MODULE_SHA256, type VbaModuleHashes } from "./vba.ts";

/**
 * Exam template registry (AD-4). Each version is one file under
 * `assets/templates/` plus the VBA fingerprint of the modules it pins: per
 * module whose normalized source is not empty, the SHA-256 of that source
 * (`readVbaModuleHashes`). A submitted workbook that does not match its
 * attempt's version is IDENTITY_ALTERED (AD-6); so is one with code in a
 * module the template does not pin (`matchesTemplate`). The bytes of
 * `xl/vbaProject.bin` are never compared: Excel rewrites them on every save (S2).
 *
 * Values come only from the adapter run on the committed `.xlsm`
 * (`pinnedModules`); `templates.test.ts` recomputes them.
 *
 * A released entry (`released`) is never edited, and neither is its file: a
 * change (cells, button, VBA) ships as a new `exam.v<N+1>.xlsm` with its own
 * entry, registered before it becomes `CURRENT_TEMPLATE_VERSION` (AD-4).
 * `templates.test.ts` pins the released file's whole SHA-256.
 */

export interface TemplateInfo {
  /** Path from the repo root. */
  file: string;
  /** Per pinned module (MODULENAMEUNICODE), lowercase hex SHA-256 of its normalized source. */
  vbaModules: Readonly<Record<string, string>>;
  /**
   * Set once the version is released: `on` is the ISO date (YYYY-MM-DD),
   * `fileSha256` the lowercase hex SHA-256 of the whole committed file.
   */
  released?: { on: string; fileSha256: string };
}

export const templates: Readonly<Record<number, TemplateInfo>> = {
  1: {
    file: "assets/templates/exam.v1.xlsm",
    vbaModules: {
      modFinish: "0067736ccfd53f73876ab36627ad86cc469fe11f17ccff2e41050a5194766cb7",
    },
    released: {
      on: "2026-11-09",
      fileSha256: "aa2b82e2a5b12da15b80848c8ad8fa32b5dd83e9f4757ba5f5059382289cc42f",
    },
  },
  2: {
    file: "assets/templates/exam.v2.xlsm",
    vbaModules: {
      ThisWorkbook: "0edb9481d51487521f9852f73eeb71a500364b00f5b884397dadf08035d5e7e0",
      modFinish: "6fa1fd4d5df7e09bae1c42bb09f09509da026066aabc7a565a7351069094569c",
      modTimer: "8533ebc5b13e86bc729158b54b4a97fa93e4d17fab3dee2bb8faf3639060b924",
    },
  },
};

/**
 * Template v2 (ticket 7.3) adds `modTimer`, code in `ThisWorkbook` and the
 * custom property `WHE_DeadlineUtc` (`TEMPLATE`) to a copy of v1
 * (`assets/templates/README.md`). Once `exam.v2.xlsm` is committed, its entry
 * goes above with the fingerprint printed by
 * `node scripts/spike-s1.ts --template assets/templates/exam.v2.xlsm`
 * (pins `modFinish`, `modTimer` and `ThisWorkbook`), and this constant becomes
 * 2 for every item: the timer does nothing without a deadline. Until then
 * every attempt stays on v1; `templates.test.ts` fails if the file is
 * committed without its entry.
 */
export const CURRENT_TEMPLATE_VERSION = 2;

/**
 * Option statements a module may hold and still count as having no code. Excel
 * with "Require Variable Declaration" writes `Option Explicit` into every new
 * module, including a new sheet's. One line per kind, at most once each.
 */
const OPTION_STATEMENT_KINDS: readonly (readonly string[])[] = [
  ["Option Explicit"],
  ["Option Compare Binary", "Option Compare Text", "Option Compare Database"],
  ["Option Base 0", "Option Base 1"],
  ["Option Private Module"],
];

/**
 * Hashes of every normalized source (lines joined with LF, as `vba.ts`
 * normalizes) made only of option statements, in any order, each kind at most
 * once. The VBA editor writes keywords with this case and single spaces.
 */
const OPTION_ONLY_SHA256: ReadonlySet<string> = (() => {
  const hashes = new Set<string>();
  const extend = (lines: string[], used: ReadonlySet<number>) => {
    OPTION_STATEMENT_KINDS.forEach((variants, kind) => {
      if (used.has(kind)) return;
      for (const line of variants) {
        const next = [...lines, line];
        hashes.add(createHash("sha256").update(next.join("\n"), "latin1").digest("hex"));
        extend(next, new Set([...used, kind]));
      }
    });
  };
  extend([], new Set());
  return hashes;
})();

/** Whether an unpinned module holds no code: empty, or only option statements. */
function holdsNoCode(hash: string): boolean {
  return hash === EMPTY_MODULE_SHA256 || OPTION_ONLY_SHA256.has(hash);
}

/** The modules a template pins: those whose normalized source is not empty. */
export function pinnedModules(hashes: VbaModuleHashes): Record<string, string> {
  return Object.fromEntries(Object.entries(hashes).filter(([, hash]) => hash !== EMPTY_MODULE_SHA256));
}

/**
 * Whether a workbook's VBA fingerprint matches template `version` (AD-4): its
 * VBA project is present and readable (`hashes` not `null`), every pinned
 * module is present with an equal hash, and every module the template does not
 * pin normalizes to empty (`EMPTY_MODULE_SHA256`) or to option statements only
 * (`Option Explicit`, …): a new sheet's module passes, code added to
 * ThisWorkbook, a sheet or a new module does not.
 * Throws for a version that is not in the registry.
 */
export function matchesTemplate(hashes: VbaModuleHashes | null, version: number): boolean {
  const template = Object.hasOwn(templates, version) ? templates[version] : undefined;
  if (template === undefined) throw new Error(`Template version ${version} is not in the registry`);
  const pinned = Object.entries(template.vbaModules);
  if (pinned.length === 0) throw new Error(`Template version ${version} pins no VBA module`);
  if (hashes === null) return false;
  const pinnedOk = pinned.every(([name, hash]) => Object.hasOwn(hashes, name) && hashes[name] === hash);
  const othersEmpty = Object.entries(hashes).every(
    ([name, hash]) => Object.hasOwn(template.vbaModules, name) || holdsNoCode(hash),
  );
  return pinnedOk && othersEmpty;
}
