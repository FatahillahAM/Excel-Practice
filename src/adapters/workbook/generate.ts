import { readFile } from "node:fs/promises";
import path from "node:path";
import { ATTEMPT_TOKEN_RE } from "@/core/submission/submit.ts";
import { patchTemplate, type TemplatePatch } from "./template-patch.ts";
import { CURRENT_TEMPLATE_VERSION, templates } from "./templates.ts";

/**
 * `generate()` of WorkbookIO (AD-4): patches the current exam template with
 * one attempt's token, the server it posts to and the exam's cells. The bytes
 * Excel wrote stay as they are apart from the patched parts (`patchTemplate`),
 * so the Finish button and VBA survive and the fingerprint still matches
 * `templateVersion`, which the caller records with the attempt.
 */

export interface ExamWorkbookInput {
  /** `WHE_AttemptToken`: 32 random bytes, base64url without padding. */
  token: string;
  /** `WHE_ServerUrl`: the origin of the environment that generated the file (AD-13). */
  serverUrl: string;
  /** Instructions and Data cells, per sheet name and A1 reference. */
  cells: TemplatePatch["cells"];
  /**
   * `WHE_DeadlineUtc` (Ujian Akhir only, ticket 7.2): the attempt's
   * `deadline_at` as ISO 8601 UTC. Added to the file's custom properties;
   * template v1 ignores it, template v2's timer (7.3) reads it.
   */
  deadlineUtc?: string;
}

export interface GeneratedWorkbook {
  bytes: Uint8Array;
  templateVersion: number;
}

/** Attempt token format; lives in core (`submit()` checks it), re-exported for existing callers. */
export { ATTEMPT_TOKEN_RE };

export async function generateExamWorkbook(input: ExamWorkbookInput): Promise<GeneratedWorkbook> {
  if (!ATTEMPT_TOKEN_RE.test(input.token)) throw new Error("Attempt token must be 32 bytes in base64url");
  const templateVersion = CURRENT_TEMPLATE_VERSION;
  // Repo-relative path: the project root is the working directory in `next start`,
  // on Vercel and in Vitest. The tracer cannot follow this computed path (it would
  // trace the whole project), so it is told to skip it and `next.config.ts`
  // ships the templates with each route that generates (`outputFileTracingIncludes`).
  const template = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), templates[templateVersion].file));
  const bytes = await patchTemplate(template, {
    properties: {
      WHE_AttemptToken: input.token,
      WHE_ServerUrl: input.serverUrl,
      WHE_TemplateVersion: String(templateVersion),
    },
    cells: input.cells,
    ...(input.deadlineUtc === undefined ? {} : { addProperties: { WHE_DeadlineUtc: toIsoUtc(input.deadlineUtc) } }),
  });
  return { bytes, templateVersion };
}

/** ISO 8601 UTC with milliseconds (`2026-12-08T10:00:00.000Z`) of any timestamp Postgres or JS writes; throws for one that does not parse. */
function toIsoUtc(value: string): string {
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) throw new Error("Deadline must be a timestamp");
  return new Date(ms).toISOString();
}
