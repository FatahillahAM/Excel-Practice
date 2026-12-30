"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  createAttempt,
  deleteOpenAttempt,
  findOpenAttempt,
  listProgressAttempts,
  nthLatestStart,
  uploadGeneratedFile,
  writeSnapshot,
} from "@/adapters/supabase/attempts";
import { getSessionUser } from "@/adapters/supabase/auth";
import { loginRedirectPath, normalizeTimeZone } from "@/adapters/supabase/auth-rules";
import { ensureProfile, readTimeZone } from "@/adapters/supabase/profiles";
import { createClient } from "@/adapters/supabase/server";
import { createServiceClient } from "@/adapters/supabase/service";
import { generateExamWorkbook, type GeneratedWorkbook } from "@/adapters/workbook/generate";
import { newAttemptToken, tokenSha256, tokenSha256Hex } from "@/adapters/workbook/token";
import {
  SNAPSHOT_VERSION,
  examSnapshotSchema,
  generatedExamSchema,
  MAX_QUESTIONS,
  type ExamSnapshot,
  type GeneratedExam,
  type Scenario,
} from "@/core/content/level-module";
import { closeIfExpired } from "@/app/api/attempts/lazy-close";
import { localDate } from "@/core/progress/streak";
import { canStart, canStartFinalExam, levelProgress, toGradedAttempts, type StartRefusal } from "@/core/progress";
import { findItem, levels } from "@/content/levels";
import { FINAL_EXAM, finalExam } from "@/content/final-exam";
import type { StartError } from "@/messages";

export type StartState =
  | { status: "idle" }
  | { status: "error"; error: StartError }
  /** Another attempt is in progress; `attemptId` links to its exam screen when it could be read. */
  | { status: "blocked"; attemptId: string | null }
  /** The progress gate refuses the item (locked level or Test, Under Construction); nothing was created. */
  | { status: "refused"; reason: StartRefusal; toGo?: number };

const LEVELS_PATH = "/levels";

/** New attempts per account per day, in the user's zone (11.1): sign-up is open to anyone and every attempt stores files. The texts name it (`start.errors.dailyLimit`). */
const DAILY_STARTS = 40;

/**
 * Start (CAP-2): session → profile → item → progress gate (CAP-9, `canStart`
 * over the user's graded attempts; a done item is a Practice again, same
 * path, AD-5; the final exam `UA` through `canStartFinalExam`, 7.4; no device
 * check: phones are gated in the UI) → seed and scenario → content
 * `generate` and snapshot (validated) → token → workbook → session insert →
 * snapshot write on the service role (AD-9: the session has no privilege on
 * the answer key) → upload → the exam screen, which starts the download.
 * Generation runs before the insert, so a failed generation leaves no row. A
 * failed snapshot write or upload deletes the row again (through the session,
 * while it is `open`): a row without a snapshot could not be graded, and a
 * row without a file would lock every other Start. The snapshot is written
 * before the upload, so its failure leaves no file behind.
 */
export async function startAttempt(_previous: StartState, formData: FormData): Promise<StartState> {
  let outcome: StartState | { redirectTo: string };
  try {
    outcome = await start(formData);
  } catch (error) {
    // Anything that throws (session, profile, client, generation, storage) is a failed Start, never an error page.
    console.error(
      JSON.stringify({ event: "attempt.start_threw", name: error instanceof Error ? error.name : typeof error }),
    );
    return { status: "error", error: "startFailed" };
  }
  // Outside the try: `redirect()` throws on purpose.
  if ("redirectTo" in outcome) redirect(outcome.redirectTo);
  return outcome;
}

async function start(formData: FormData): Promise<StartState | { redirectTo: string }> {
  const user = await getSessionUser();
  if (!user) return { redirectTo: loginRedirectPath(LEVELS_PATH, "") };

  const supabase = await createClient();
  const profile = await requireProfile(supabase, user.id, formData.get("timeZone"));
  if ("error" in profile) return { status: "error", error: profile.error };
  const { zone } = profile;

  const rawItemId = formData.get("itemId");
  if (rawItemId === FINAL_EXAM.itemId) return startFinalExam(supabase, user.id, zone);
  const found = typeof rawItemId === "string" ? findItem(rawItemId) : null;
  if (!found) {
    // Unknown items go through the gate's answer too (an id of a level without content is Under Construction).
    const read = typeof rawItemId === "string" ? await listProgressAttempts(supabase, user.id) : null;
    const gate =
      read?.ok && typeof rawItemId === "string"
        ? canStart(levelProgress(toGradedAttempts(read.value), levels), levels, rawItemId)
        : null;
    const reason = gate && !gate.ok ? gate.reason : "unknown_item";
    console.error(JSON.stringify({ event: "attempt.start_refused", reason }));
    return { status: "refused", reason };
  }
  const { level, item } = found;
  const read = await listProgressAttempts(supabase, user.id);
  if (!read.ok) return { status: "error", error: "startFailed" };
  const gate = canStart(levelProgress(toGradedAttempts(read.value), levels), levels, item.id);
  if (!gate.ok) {
    console.error(JSON.stringify({ event: "attempt.start_refused", itemId: item.id, reason: gate.reason }));
    return gate.toGo === undefined ? { status: "refused", reason: gate.reason } : { status: "refused", reason: gate.reason, toGo: gate.toGo };
  }
  return begin(supabase, user.id, zone, {
    itemId: item.id,
    contentVersion: level.contentVersion,
    hintQuota: level.hintQuota,
    ...(level.timeLimitS === undefined ? {} : { timeLimitS: level.timeLimitS }),
    scenarios: level.scenarios,
    levelItem: true,
    generate: (seed, scenario) => item.generate(seed, scenario),
  });
}

/** What Start needs of the item it starts: a level's item, or the final exam (7.4). */
interface Startable {
  itemId: string;
  contentVersion: number;
  hintQuota: number;
  timeLimitS?: number;
  scenarios: readonly Scenario[];
  /** A level's item: at most `MAX_QUESTIONS` questions and no added sheet (`defineLevelModule`'s rule, kept at Start too). */
  levelItem: boolean;
  generate(seed: number, scenario: Scenario): GeneratedExam;
}

/**
 * The final exam's Start (7.4): the gate is Test L09 passed
 * (`canStartFinalExam`; Under Construction refuses it), then the same path
 * as an item (`begin`), with hint quota 0, the time limit in the snapshot,
 * its data sheets added to the file and `WHE_DeadlineUtc` from the
 * database's `deadline_at`.
 */
async function startFinalExam(supabase: Supabase, userId: string, zone: string): Promise<StartState | { redirectTo: string }> {
  const read = await listProgressAttempts(supabase, userId);
  if (!read.ok) return { status: "error", error: "startFailed" };
  const gate = canStartFinalExam(levelProgress(toGradedAttempts(read.value), levels), FINAL_EXAM.underConstruction);
  if (!gate.ok) {
    console.error(JSON.stringify({ event: "attempt.start_refused", itemId: FINAL_EXAM.itemId, reason: gate.reason }));
    return { status: "refused", reason: gate.reason };
  }
  return begin(supabase, userId, zone, {
    itemId: finalExam.item.id,
    contentVersion: finalExam.contentVersion,
    hintQuota: finalExam.hintQuota,
    timeLimitS: finalExam.timeLimitS,
    scenarios: finalExam.scenarios,
    levelItem: false,
    generate: (seed, scenario) => finalExam.item.generate(seed, scenario as (typeof finalExam.scenarios)[number]),
  });
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Daily limit → seed and scenario → generate → snapshot → token → workbook → row → snapshot write → upload (see `startAttempt`). */
async function begin(supabase: Supabase, userId: string, zone: string, item: Startable): Promise<StartState | { redirectTo: string }> {
  const oldest = await nthLatestStart(supabase, userId, DAILY_STARTS);
  if (!oldest.ok) return { status: "error", error: "startFailed" };
  if (oldest.value !== null && localDate(oldest.value, zone) === localDate(new Date(), zone)) {
    console.warn(JSON.stringify({ event: "attempt.start_daily_limit" }));
    return { status: "error", error: "dailyLimit" };
  }
  if (item.scenarios.length === 0) {
    console.error(JSON.stringify({ event: "attempt.start_no_scenarios", itemId: item.itemId }));
    return { status: "error", error: "startFailed" };
  }
  // Two independent uniform draws (CAP-6); the seed is a uint32 so it fits JSON exactly.
  const seed = randomInt(2 ** 32);
  const scenario = item.scenarios[randomInt(item.scenarios.length)];
  const context = { itemId: item.itemId, scenarioId: scenario.id, contentVersion: item.contentVersion };
  let exam: GeneratedExam;
  try {
    const parsed = generatedExamSchema.safeParse(item.generate(seed, scenario));
    if (!parsed.success || (item.levelItem && (parsed.data.questions.length > MAX_QUESTIONS || parsed.data.sourceSheets !== undefined))) {
      console.error(JSON.stringify({ event: "attempt.start_invalid_exam", ...context }));
      return { status: "error", error: "startFailed" };
    }
    exam = parsed.data;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "attempt.start_invalid_exam",
        ...context,
        name: error instanceof Error ? error.name : typeof error,
      }),
    );
    return { status: "error", error: "startFailed" };
  }
  const checkedSnapshot = examSnapshotSchema.safeParse({
    version: SNAPSHOT_VERSION,
    contentVersion: item.contentVersion,
    scenarioId: scenario.id,
    seed,
    hintQuota: item.hintQuota,
    ...(item.timeLimitS === undefined ? {} : { timeLimitS: item.timeLimitS }),
    questions: exam.questions,
  } satisfies ExamSnapshot);
  if (!checkedSnapshot.success) {
    console.error(JSON.stringify({ event: "attempt.start_invalid_exam", ...context, part: "snapshot" }));
    return { status: "error", error: "startFailed" };
  }
  const snapshot: ExamSnapshot = checkedSnapshot.data;

  const token = newAttemptToken();
  const hash = tokenSha256Hex(token);
  let generated: GeneratedWorkbook;
  try {
    generated = await generateExamWorkbook({
      token,
      serverUrl: requestOrigin(await headers()),
      cells: exam.cells,
      ...(exam.sourceSheets === undefined ? {} : { addSheets: exam.sourceSheets }),
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "attempt.generate_failed",
        ...context,
        tokenSha256: tokenSha256(token),
        name: error instanceof Error ? error.name : typeof error,
      }),
    );
    return { status: "error", error: "startFailed" };
  }

  const row = { itemId: item.itemId, tokenSha256: hash, templateVersion: generated.templateVersion };
  let created = await createAttempt(supabase, row);
  if (!created.ok && created.reason === "open_attempt_exists") {
    // A final-exam attempt past its deadline still holds the one-in-progress index until it is closed (7.2, lazy close).
    const open = await findOpenAttempt(supabase, userId);
    const closed = open.ok && open.value !== null && (await closeIfExpired(open.value));
    if (!closed) return { status: "blocked", attemptId: open.ok ? (open.value?.id ?? null) : null };
    created = await createAttempt(supabase, row);
  }
  if (!created.ok) {
    if (created.reason === "failed") return { status: "error", error: "startFailed" };
    const open = await findOpenAttempt(supabase, userId);
    return { status: "blocked", attemptId: open.ok ? (open.value?.id ?? null) : null };
  }

  if (typeof created.deadlineAt === "string") {
    // Timed item (Ujian Akhir): the file carries the database's deadline as `WHE_DeadlineUtc` (7.2), known only after the insert.
    try {
      generated = await generateExamWorkbook({
        token,
        serverUrl: requestOrigin(await headers()),
        cells: exam.cells,
        ...(exam.sourceSheets === undefined ? {} : { addSheets: exam.sourceSheets }),
        deadlineUtc: created.deadlineAt,
      });
    } catch (error) {
      const deleted = await deleteOpenAttempt(supabase, created.id).catch(() => false);
      console.error(
        JSON.stringify({
          event: "attempt.generate_failed",
          ...context,
          attemptId: created.id,
          deleted,
          name: error instanceof Error ? error.name : typeof error,
        }),
      );
      return { status: "error", error: "startFailed" };
    }
  }

  const written = await writeStartSnapshot(userId, created.id, snapshot);
  if (written !== "ok") {
    const deleted = await deleteOpenAttempt(supabase, created.id).catch(() => false);
    console.error(
      JSON.stringify({ event: "attempt.start_snapshot_failed", attemptId: created.id, code: written, deleted }),
    );
    return { status: "error", error: "startFailed" };
  }

  // A thrown upload is a failed one: the row must still be deleted.
  const stored = await uploadGeneratedFile(supabase, created.id, generated.bytes).catch(() => false);
  if (!stored) {
    const deleted = await deleteOpenAttempt(supabase, created.id);
    console.error(JSON.stringify({ event: "attempt.start_upload_failed", attemptId: created.id, deleted }));
    return { status: "error", error: "startFailed" };
  }

  console.log(
    JSON.stringify({
      // Which content the attempt got; never the key, nor the seed that rebuilds it.
      event: "attempt.started",
      attemptId: created.id,
      ...context,
      templateVersion: generated.templateVersion,
      tokenSha256: tokenSha256(token),
    }),
  );
  return { redirectTo: `/exam/${created.id}?download=1` };
}

/**
 * Writes the snapshot of the attempt the session just created, on the
 * service-role client (AD-9), created here per request like the submission
 * routes' (`service-ports.ts`): `ok`, or why it failed.
 */
async function writeStartSnapshot(
  userId: string,
  attemptId: string,
  snapshot: ExamSnapshot,
): Promise<"ok" | "service_env_missing" | "service_client_failed" | "write_failed"> {
  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return "service_client_failed";
  }
  if (service === null) return "service_env_missing";
  return (await writeSnapshot(service, attemptId, userId, snapshot)) ? "ok" : "write_failed";
}

/**
 * Start needs a `profiles` row (`attempts.user_id` references it). A user who
 * signed in without a valid browser zone has none yet: create it now with the
 * zone this form sent.
 */
async function requireProfile(
  supabase: Supabase,
  userId: string,
  rawTimeZone: FormDataEntryValue | null,
): Promise<{ zone: string } | { error: StartError }> {
  const read = await readTimeZone(supabase, userId);
  if (!read.ok) return { error: "startFailed" };
  if (read.timeZone !== null) return { zone: read.timeZone };
  const zone = normalizeTimeZone(typeof rawTimeZone === "string" ? rawTimeZone : null);
  const ensured = await ensureProfile(supabase, userId, zone);
  if (zone !== null && (ensured === "created" || ensured === "exists")) return { zone };
  if (ensured !== "failed") return { error: "profileMissing" };
  console.error(JSON.stringify({ event: "attempt.start_profile_failed" }));
  return { error: "startFailed" };
}

/**
 * `WHE_ServerUrl` (AD-13): the origin this request came to. A Server Action's
 * `Origin` header is checked by Next against the host, so it is the
 * environment the user is on; the forwarded host is the fallback.
 */
function requestOrigin(h: Headers): string {
  const origin = h.get("origin");
  if (origin) {
    try {
      const url = new URL(origin);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // fall through to the host headers
    }
  }
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) throw new Error("Request has no origin or host");
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  return new URL(`${proto}://${host}`).origin;
}
