import type { SupabaseClient } from "@supabase/supabase-js";
import { FINAL_EXAM_ITEM_ID } from "@/core/content/final-exam-module";
import type { ExamSnapshot } from "@/core/content/level-module";
import { resultSchema, type Result } from "@/core/grading";
import { AttemptStatusSchema, IN_PROGRESS_STATUSES, transition, type AttemptEvent, type AttemptStatus } from "@/core/services/attempts";

/**
 * `attempts` and the `attempt-files` bucket (migration `20261102000001`).
 *
 * Session functions take the user's client (`server.ts`), so RLS keeps every
 * read and write to the owner's rows and files. `findAttemptByTokenHash` and
 * `markReceived` take the service-role client (`service.ts`) and exist only for
 * the submission paths (AD-9): macro, and upload after its route has checked
 * the session and that the attempt is the session user's;
 * `storeSubmissionFile` takes either. `loadForGrading` and
 * `downloadSubmissionFile` take the service-role client and exist only for the
 * grading path, as does `claimGradingRestart` (the status endpoint's U4
 * restart, after its session read); `readResult` and `hasValidResult` take the session. Every status change asks the core state machine
 * (`core/services/attempts`, AD-5) for the next status, then writes it with a
 * compare-and-set on the current status (`changeStatus`).
 *
 * Log lines carry an event and the database error code: never tokens or hashes.
 */

// The lifecycle types live in core (AD-5); re-exported for existing callers.
export { IN_PROGRESS_STATUSES } from "@/core/services/attempts";
export type { AttemptEvent, AttemptStatus } from "@/core/services/attempts";

export interface Attempt {
  id: string;
  /** The owner (RLS already limits session reads to the owner; callers that write on the service role check it again). */
  userId: string;
  itemId: string;
  status: AttemptStatus;
  templateVersion: number;
  /** ISO 8601, set by the database. */
  startedAt: string;
  receivedAt: string | null;
  /**
   * ISO 8601, set by the database each time the attempt moves to `received`
   * (the first file, and every Try again; migration 20261110000001): how long
   * the current grading has run. `null` before the first file.
   */
  gradingRequestedAt: string | null;
  /**
   * How many times U4 restarted the current grading request (counted by
   * `claim_grading_restart`, reset by Try again; migration 20261110000001).
   * The status endpoint escalates to `grading_failed` at `GRADING_RESTART_CAP`.
   */
  gradingRestarts: number;
  /**
   * ISO 8601 `deadline_at`, stamped by the database on Start for the final
   * exam (`UA`) only (migration 20261208000001); `null` for every other item.
   */
  deadlineAt: string | null;
}

/** What a submission path needs of an attempt found by its token hash. */
export interface AttemptIdentity {
  id: string;
  /** The owner: upload treats an attempt of anyone but the session user as not found. */
  userId: string;
  status: AttemptStatus;
  templateVersion: number;
  /** `deadline_at` (final exam only), else `null`. */
  deadlineAt: string | null;
}

/** A read that can fail: `ok: false` when the database could not answer (already logged). */
export type Read<T> = { ok: true; value: T } | { ok: false };

/**
 * A status change: `changed` (the row moved to `status`); `refused` (AD-5 has
 * no such edge, nothing was written); `lost` (the compare-and-set matched no
 * row: the status changed first, or RLS hides the row; read it again);
 * `failed` (the database could not answer, already logged).
 */
export type ChangeStatusResult =
  | { outcome: "changed"; status: AttemptStatus }
  | { outcome: "refused" | "lost" | "failed" };

/** Abandon: a status change, or `not_found` when the attempt does not exist or is not the user's. */
export type AbandonResult = ChangeStatusResult | { outcome: "not_found" };

export type CreateAttemptResult =
  | { ok: true; id: string; /** `deadline_at` the database stamped (final exam only), else `null`. */ deadlineAt: string | null }
  | { ok: false; reason: "open_attempt_exists" | "failed" };

export const ATTEMPT_FILES_BUCKET = "attempt-files";
export const XLSM_CONTENT_TYPE = "application/vnd.ms-excel.sheet.macroEnabled.12";

const TABLE = "attempts";
/** Revealed hints (migration 20261113000001); grading counts them. */
const HINT_REVEALS_TABLE = "hint_reveals";
const UNIQUE_VIOLATION = "23505";
/** The partial unique index on attempts in progress (migration 20261102000001). */
const IN_PROGRESS_INDEX = "attempts_one_in_progress_idx";
export const ATTEMPT_COLUMNS =
  "id, user_id, item_id, status, template_version, started_at, received_at, grading_requested_at, grading_restarts, deadline_at";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `attempt-files/<attemptId>/generated.xlsm` (Consistency Conventions › Storage paths). */
export function generatedFilePath(attemptId: string): string {
  return `${attemptId}/generated.xlsm`;
}

/**
 * `attempt-files/<attemptId>/submission-<n>.xlsm` (Consistency Conventions ›
 * Storage paths): `n` from 1; the first accepted file is the one graded.
 */
export function submissionFilePath(attemptId: string, n: number): string {
  if (!Number.isInteger(n) || n < 1) throw new Error("Submission number must be a positive integer");
  return `${attemptId}/submission-${n}.xlsm`;
}

/** Whether a route segment can be an attempt id (a malformed uuid would make Postgres raise). */
export function isAttemptId(value: string): boolean {
  return UUID_RE.test(value);
}

/**
 * Start's insert, through the user's session: only the item, the token hash
 * and the template version (`user_id`, `status`, `started_at` are defaults).
 * The session has no privilege on `snapshot` (AD-9, migration
 * 20261104000001): Start writes it next with `writeSnapshot` on the service
 * role. The partial unique index refuses a second attempt in progress:
 * `open_attempt_exists`.
 */
export async function createAttempt(
  supabase: SupabaseClient,
  attempt: { itemId: string; tokenSha256: string; templateVersion: number },
): Promise<CreateAttemptResult> {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({
        item_id: attempt.itemId,
        token_sha256: attempt.tokenSha256,
        template_version: attempt.templateVersion,
      })
      .select("id, deadline_at")
      .single();
    if (error) {
      const names = `${error.message ?? ""} ${(error as { details?: string }).details ?? ""}`;
      if (error.code === UNIQUE_VIOLATION && names.includes(IN_PROGRESS_INDEX)) {
        return { ok: false, reason: "open_attempt_exists" };
      }
      logError("attempt.create_failed", error.code);
      return { ok: false, reason: "failed" };
    }
    const row = data as { id?: unknown; deadline_at?: unknown } | null;
    const id = row?.id;
    if (typeof id !== "string") {
      logError("attempt.create_failed", "no_id");
      return { ok: false, reason: "failed" };
    }
    return { ok: true, id, deadlineAt: typeof row?.deadline_at === "string" ? row.deadline_at : null };
  } catch (error) {
    logError("attempt.create_failed", errorName(error));
    return { ok: false, reason: "failed" };
  }
}

/**
 * Start (service role, AD-9): writes the exam snapshot (AD-3) of the attempt
 * the session just created, `where id = ? and user_id = <session user> and
 * snapshot is null`. `true` only when exactly that one row was written; the
 * database refuses any later change (set-once trigger).
 */
export async function writeSnapshot(
  service: SupabaseClient,
  attemptId: string,
  userId: string,
  snapshot: ExamSnapshot,
): Promise<boolean> {
  try {
    const { data, error } = await service
      .from(TABLE)
      .update({ snapshot })
      .eq("id", attemptId)
      .eq("user_id", userId)
      .is("snapshot", null)
      .select("id");
    if (error) {
      logError("attempt.snapshot_write_failed", error.code);
      return false;
    }
    if (Array.isArray(data) && data.length === 1) return true;
    logError("attempt.snapshot_write_failed", "no_row");
  } catch (error) {
    logError("attempt.snapshot_write_failed", errorName(error));
  }
  return false;
}

/**
 * Start's compensation when the file could not be stored: deletes the attempt
 * while it is still `open`. `true` only when exactly that one row was deleted.
 */
export async function deleteOpenAttempt(supabase: SupabaseClient, attemptId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.from(TABLE).delete().eq("id", attemptId).eq("status", "open").select("id");
    if (!error) {
      if (Array.isArray(data) && data.length === 1) return true;
      logError("attempt.delete_failed", "no_row");
      return false;
    }
    logError("attempt.delete_failed", error.code);
  } catch (error) {
    logError("attempt.delete_failed", errorName(error));
  }
  return false;
}

/**
 * The user's attempt in progress (`open`, `received`, `grading_failed`), if
 * any: the one read behind the Attempt Card (Dashboard), the Start lock
 * (/levels) and Start's `blocked` link. The partial unique index allows at
 * most one such row, so `maybeSingle()` holds.
 */
export async function findOpenAttempt(supabase: SupabaseClient, userId: string): Promise<Read<Attempt | null>> {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(ATTEMPT_COLUMNS)
      .eq("user_id", userId)
      .in("status", [...IN_PROGRESS_STATUSES])
      .maybeSingle();
    if (error) {
      logError("attempt.find_open_failed", error.code);
      return { ok: false };
    }
    return { ok: true, value: data ? toAttempt(data as AttemptRow) : null };
  } catch (error) {
    logError("attempt.find_open_failed", errorName(error));
    return { ok: false };
  }
}

/** The id of the user's attempt in progress, if any (`findOpenAttempt`). */
export async function findOpenAttemptId(supabase: SupabaseClient, userId: string): Promise<Read<string | null>> {
  const read = await findOpenAttempt(supabase, userId);
  return read.ok ? { ok: true, value: read.value?.id ?? null } : read;
}

/** When the user's `n`th latest attempt started, whatever became of it (the daily limit of Start, 11.1); `null` with fewer. */
export async function nthLatestStart(supabase: SupabaseClient, userId: string, n: number): Promise<Read<string | null>> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("started_at")
    .eq("user_id", userId)
    .order("started_at", { ascending: false })
    .range(n - 1, n - 1);
  if (error) {
    logError("attempt.nth_start_failed", error.code);
    return { ok: false };
  }
  return { ok: true, value: (data as { started_at: string }[])[0]?.started_at ?? null };
}

/** One attempt through the user's session (RLS: owner only); `null` when it does not exist or is not theirs. */
export async function readAttempt(supabase: SupabaseClient, attemptId: string): Promise<Read<Attempt | null>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: null };
  try {
    const { data, error } = await supabase.from(TABLE).select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle();
    if (error) {
      logError("attempt.read_failed", error.code);
      return { ok: false };
    }
    return { ok: true, value: data ? toAttempt(data as AttemptRow) : null };
  } catch (error) {
    logError("attempt.read_failed", errorName(error));
    return { ok: false };
  }
}

/** Stores the generated workbook once (`upsert: false`), through the user's session (Storage RLS). */
export async function uploadGeneratedFile(supabase: SupabaseClient, attemptId: string, bytes: Uint8Array): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(ATTEMPT_FILES_BUCKET)
      .upload(generatedFilePath(attemptId), bytes, { contentType: XLSM_CONTENT_TYPE, upsert: false });
    if (!error) return true;
    logError("attempt.upload_failed", storageErrorCode(error));
  } catch (error) {
    logError("attempt.upload_failed", errorName(error));
  }
  return false;
}

/**
 * Stores a submitted workbook (the pattern of `uploadGeneratedFile`):
 * `stored`; `exists` when the object is already there and `replace` is not
 * set (it is not replaced); `failed` otherwise (logged). `replace: true`
 * upserts: `submit()` stores only while the attempt is `open`, so a file left
 * by an earlier post whose compare-and-set failed gives way to the accepted
 * one. Both submission paths pass the service-role client, which bypasses
 * Storage RLS (the session has no write access to submitted files, AD-9).
 */
export async function storeSubmissionFile(
  client: SupabaseClient,
  attemptId: string,
  n: number,
  bytes: Uint8Array,
  options: { replace?: boolean } = {},
): Promise<"stored" | "exists" | "failed"> {
  try {
    const { error } = await client.storage
      .from(ATTEMPT_FILES_BUCKET)
      .upload(submissionFilePath(attemptId, n), bytes, {
        contentType: XLSM_CONTENT_TYPE,
        upsert: options.replace === true,
      });
    if (!error) return "stored";
    if (isAlreadyExists(error)) return "exists";
    logError("attempt.submission_store_failed", storageErrorCode(error));
  } catch (error) {
    logError("attempt.submission_store_failed", errorName(error));
  }
  return "failed";
}

/** The stored generated workbook's bytes, through the user's session; `null` when it cannot be read. */
export async function downloadGeneratedFile(supabase: SupabaseClient, attemptId: string): Promise<Uint8Array | null> {
  try {
    const { data, error } = await supabase.storage.from(ATTEMPT_FILES_BUCKET).download(generatedFilePath(attemptId));
    if (error || !data) {
      logError("attempt.download_failed", error ? storageErrorCode(error) : "no_data");
      return null;
    }
    return new Uint8Array(await data.arrayBuffer());
  } catch (error) {
    logError("attempt.download_failed", errorName(error));
    return null;
  }
}

/** Submission paths (service role): the attempt whose token has this SHA-256 (64 hex), or `null`. */
export async function findAttemptByTokenHash(
  service: SupabaseClient,
  tokenSha256: string,
): Promise<Read<AttemptIdentity | null>> {
  try {
    const { data, error } = await service
      .from(TABLE)
      .select("id, user_id, status, template_version, deadline_at")
      .eq("token_sha256", tokenSha256)
      .maybeSingle();
    if (error) {
      logError("attempt.find_by_token_failed", error.code);
      return { ok: false };
    }
    if (!data) return { ok: true, value: null };
    const row = data as Pick<AttemptRow, "id" | "status" | "template_version" | "deadline_at"> & { user_id: string };
    return {
      ok: true,
      value: {
        id: row.id,
        userId: row.user_id,
        status: row.status,
        templateVersion: row.template_version,
        deadlineAt: row.deadline_at ?? null,
      },
    };
  } catch (error) {
    logError("attempt.find_by_token_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * The one writer of `attempts.status` (AD-5): asks `transition(from, event)`
 * for the next status, then updates `where id = ? and status = <from>`, and,
 * for a grading run, `and grading_requested_at = <the stamp it loaded>`, so a
 * run that a Try again or a U4 restart superseded is `lost`. A refused
 * transition sends no query. `received_at`, `grading_requested_at` and
 * `grading_restarts` are the trigger's, never sent here.
 */
export async function changeStatus(
  client: SupabaseClient,
  attemptId: string,
  from: AttemptStatus,
  event: AttemptEvent,
  /** Log event on failure; defaults to `attempt.<event>_failed`. */
  logEvent = `attempt.${event}_failed`,
  options: {
    /** Grading (service role): the `Result` written in the same UPDATE as `graded` (migration 20261109000001). */
    result?: Result;
    /** Grading: the `grading_requested_at` the run loaded; the UPDATE also matches it (`null` matches `is null`). */
    gradingRequestedAt?: string | null;
  } = {},
): Promise<ChangeStatusResult> {
  const next = transition(from, event);
  if (!next.ok) return { outcome: "refused" };
  // Only `graded` carries a Result (migration 20261109000001): refused before any query.
  if (options.result !== undefined && next.to !== "graded") return { outcome: "refused" };
  const values = options.result === undefined ? { status: next.to } : { status: next.to, result: options.result };
  try {
    let query = client.from(TABLE).update(values).eq("id", attemptId).eq("status", from);
    if (options.gradingRequestedAt !== undefined) {
      query =
        options.gradingRequestedAt === null
          ? query.is("grading_requested_at", null)
          : query.eq("grading_requested_at", options.gradingRequestedAt);
    }
    const { data, error } = await query.select("id");
    if (error) {
      logError(logEvent, error.code);
      return { outcome: "failed" };
    }
    return Array.isArray(data) && data.length === 1 ? { outcome: "changed", status: next.to } : { outcome: "lost" };
  } catch (error) {
    logError(logEvent, errorName(error));
    return { outcome: "failed" };
  }
}

/**
 * Submission paths (service role): `open` → `received` through `changeStatus`; the
 * database stamps `received_at`. `value: false` when the attempt was no longer
 * `open` (another post won).
 */
export async function markReceived(service: SupabaseClient, attemptId: string): Promise<Read<boolean>> {
  const result = await changeStatus(service, attemptId, "open", "submit_accepted", "attempt.mark_received_failed");
  if (result.outcome === "failed") return { ok: false };
  return { ok: true, value: result.outcome === "changed" };
}

/**
 * U4 (service role, after the caller's session read proved ownership): claims
 * the restart of a grading stuck in `received` through the database's
 * `claim_grading_restart` (migration 20261110000001), one atomic UPDATE that
 * moves `grading_requested_at` to `now()` only when it is at least 15 s old.
 * `value: true` for the one caller that won (it schedules the grading);
 * `false` within 15 s of the last request, or when the attempt is not
 * `received`; `ok: false` when the database could not answer (logged).
 */
export async function claimGradingRestart(service: SupabaseClient, attemptId: string): Promise<Read<boolean>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: false };
  try {
    const { data, error } = await service.rpc("claim_grading_restart", { p_attempt_id: attemptId });
    if (error) {
      logError("attempt.claim_restart_failed", error.code);
      return { ok: false };
    }
    return { ok: true, value: data === true };
  } catch (error) {
    logError("attempt.claim_restart_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * The lazy close (ticket 7.2, service role only): `close_expired_attempt`
 * (migration 20261208000001) moves an `open` final-exam attempt to `closed`
 * once `deadline_at` + 30 s has passed on the database's clock. `value:
 * true` when the attempt is closed by time (now or before); `false` while
 * time is left, for an attempt without a deadline or one that left `open`;
 * `ok: false` when the database could not answer (logged).
 */
export async function closeExpiredAttempt(service: SupabaseClient, attemptId: string): Promise<Read<boolean>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: false };
  try {
    const { data, error } = await service.rpc("close_expired_attempt", { p_attempt_id: attemptId });
    if (error) {
      logError("attempt.close_expired_failed", error.code);
      return { ok: false };
    }
    return { ok: true, value: data === true };
  } catch (error) {
    logError("attempt.close_expired_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * What grading needs of an attempt: its status, the stored snapshot,
 * unvalidated (core validates it), the stamp of the request this run serves
 * (its compare-and-set matches it), and how many hints it revealed.
 */
export interface GradingRow {
  status: AttemptStatus;
  snapshot: unknown;
  gradingRequestedAt: string | null;
  /** `hint_reveals` rows of the attempt (migration 20261113000001): `grade()`'s `hintsUsed`. */
  hintsUsed: number;
}

/**
 * Grading (service role, AD-9): the attempt's status, snapshot (the session
 * cannot read `snapshot`), `grading_requested_at` and the count of its
 * `hint_reveals` rows; `null` when there is no such attempt. Either read
 * failing is `ok: false` (`attempt.load_for_grading_failed`).
 */
export async function loadForGrading(service: SupabaseClient, attemptId: string): Promise<Read<GradingRow | null>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: null };
  try {
    const { data, error } = await service
      .from(TABLE)
      .select("status, snapshot, grading_requested_at")
      .eq("id", attemptId)
      .maybeSingle();
    if (error) {
      logError("attempt.load_for_grading_failed", error.code);
      return { ok: false };
    }
    if (!data) return { ok: true, value: null };
    const row = data as { status: AttemptStatus; snapshot: unknown; grading_requested_at?: string | null };

    const hints = await service
      .from(HINT_REVEALS_TABLE)
      .select("*", { count: "exact", head: true })
      .eq("attempt_id", attemptId);
    if (hints.error) {
      logError("attempt.load_for_grading_failed", hints.error.code);
      return { ok: false };
    }
    if (typeof hints.count !== "number" || !Number.isInteger(hints.count) || hints.count < 0) {
      logError("attempt.load_for_grading_failed", "no_hint_count");
      return { ok: false };
    }
    return {
      ok: true,
      value: {
        status: row.status,
        snapshot: row.snapshot ?? null,
        gradingRequestedAt: row.grading_requested_at ?? null,
        hintsUsed: hints.count,
      },
    };
  } catch (error) {
    logError("attempt.load_for_grading_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * Grading (service role): the bytes of `submission-<n>` (the first accepted
 * file is graded); `value: null` when Storage has no such object, `ok: false`
 * when Storage could not answer.
 */
export async function downloadSubmissionFile(
  service: SupabaseClient,
  attemptId: string,
  n = 1,
): Promise<Read<Uint8Array | null>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: null };
  try {
    const { data, error } = await service.storage.from(ATTEMPT_FILES_BUCKET).download(submissionFilePath(attemptId, n));
    if (error) {
      if (isNotFound(error)) return { ok: true, value: null };
      logError("attempt.submission_download_failed", storageErrorCode(error));
      return { ok: false };
    }
    if (!data) return { ok: true, value: null };
    return { ok: true, value: new Uint8Array(await data.arrayBuffer()) };
  } catch (error) {
    logError("attempt.submission_download_failed", errorName(error));
    return { ok: false };
  }
}

/** A graded attempt's stored Result as read through the session, unvalidated (callers parse it with `resultSchema`). */
export interface StoredResult {
  itemId: string;
  /** The attempt's status: History shows only `graded` / `closed` (live Results does not look at it). */
  status: AttemptStatus;
  result: unknown;
  /** `started_at` (server time, AD-8). */
  startedAt: string;
  /** `received_at`: stamped once, at the first accepted file; `null` for a row without it. */
  receivedAt: string | null;
}

/**
 * The attempt's `result` through the user's session (RLS: owner only;
 * migration 20261109000001 grants the session `select (result)`, 20261104000001
 * `started_at` and `received_at`), with the two timestamps Results derives the
 * attempt's time from; `null` when
 * the attempt does not exist, is not theirs, or has no Result (not graded, or
 * graded by SQL before results existed).
 */
export async function readResult(supabase: SupabaseClient, attemptId: string): Promise<Read<StoredResult | null>> {
  if (!isAttemptId(attemptId)) return { ok: true, value: null };
  try {
    const { data, error } = await supabase.from(TABLE).select("item_id, status, result, started_at, received_at").eq("id", attemptId).maybeSingle();
    if (error) {
      logError("attempt.read_result_failed", error.code);
      return { ok: false };
    }
    const row = data as { item_id: string; status: AttemptStatus; result: unknown; started_at: string; received_at?: string | null } | null;
    if (!row || row.result === null || row.result === undefined) return { ok: true, value: null };
    return {
      ok: true,
      value: { itemId: row.item_id, status: row.status, result: row.result, startedAt: row.started_at, receivedAt: row.received_at ?? null },
    };
  } catch (error) {
    logError("attempt.read_result_failed", errorName(error));
    return { ok: false };
  }
}

/** Rows per page when reading every graded attempt for the Tips collection. */
export const TIPS_PAGE = 200;
/** Hard stop for the Tips read (guards a runaway loop); reaching it is logged. */
export const TIPS_MAX_ROWS = 5000;

/** One graded attempt for the Tips collection: its Result still unvalidated (the page parses it). */
export interface StoredTipRow {
  id: string;
  itemId: string;
  result: unknown;
  startedAt: string;
}

/**
 * Every attempt of the user with a stored Result (`graded` or `closed`,
 * `result` not null), newest first (`started_at desc, id desc`), read in
 * pages of `TIPS_PAGE` until a short page, at most `TIPS_MAX_ROWS` (one probe
 * row past the cap; `attempt.list_tips_truncated` only when more exist). Session read like `listHistoryAttempts`: RLS
 * plus `user_id = userId`; only columns granted to `authenticated`.
 */
export async function listResultsForTips(supabase: SupabaseClient, userId: string): Promise<Read<StoredTipRow[]>> {
  const out: StoredTipRow[] = [];
  try {
    for (let from = 0; ; from += TIPS_PAGE) {
      // The last page reads one row past the cap: it says whether more exist, and is not returned.
      const last = from + TIPS_PAGE >= TIPS_MAX_ROWS;
      const to = last ? TIPS_MAX_ROWS : from + TIPS_PAGE - 1;
      const { data, error } = await supabase
        .from(TABLE)
        .select("id, item_id, result, started_at")
        .eq("user_id", userId)
        .in("status", ["graded", "closed"])
        .not("result", "is", null)
        .order("started_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to);
      if (error) {
        logError("attempt.list_tips_failed", error.code);
        return { ok: false };
      }
      const rows = (data ?? []) as { id: string; item_id: string; result: unknown; started_at: string }[];
      const kept = last ? rows.slice(0, TIPS_MAX_ROWS - from) : rows;
      for (const row of kept) {
        if (row.result === null || row.result === undefined) continue;
        out.push({ id: row.id, itemId: row.item_id, result: row.result, startedAt: row.started_at });
      }
      if (last) {
        if (rows.length > kept.length) logError("attempt.list_tips_truncated", String(TIPS_MAX_ROWS));
        return { ok: true, value: out };
      }
      if (rows.length < TIPS_PAGE) return { ok: true, value: out };
    }
  } catch (error) {
    logError("attempt.list_tips_failed", errorName(error));
    return { ok: false };
  }
}

/** Rows per page when reading every graded attempt for progress (Level Path, streak, gates, records). */
export const PROGRESS_PAGE = 200;
/** Hard stop for the progress read (guards a runaway loop); reaching it is logged. */
export const PROGRESS_MAX_ROWS = 5000;

/** One graded attempt for the progress model (AD-7): its Result still unvalidated (`toGradedAttempts` parses it). */
export interface ProgressAttemptRow {
  id: string;
  itemId: string;
  result: unknown;
  startedAt: string;
  receivedAt: string | null;
}

/**
 * Every `graded` attempt of the user with a stored Result, returned oldest
 * first (streak and records walk forward in time). Read newest first
 * (`received_at desc, id desc`) in pages of `PROGRESS_PAGE` until a short
 * page, at most `PROGRESS_MAX_ROWS`, then reversed: the cap drops the oldest
 * history, never the newest (one probe row past the cap;
 * `attempt.list_progress_truncated` only when more exist). The one shared read of epic 4 (Level Path, streak, gates,
 * records): `closed` is not progress (AD-5). Session read: RLS plus
 * `user_id = userId`; only columns granted to `authenticated`.
 */
export async function listProgressAttempts(supabase: SupabaseClient, userId: string): Promise<Read<ProgressAttemptRow[]>> {
  const out: ProgressAttemptRow[] = [];
  try {
    for (let from = 0; ; from += PROGRESS_PAGE) {
      // The last page reads one row past the cap: it says whether more exist, and is not returned.
      const last = from + PROGRESS_PAGE >= PROGRESS_MAX_ROWS;
      const to = last ? PROGRESS_MAX_ROWS : from + PROGRESS_PAGE - 1;
      const { data, error } = await supabase
        .from(TABLE)
        .select("id, item_id, result, started_at, received_at")
        .eq("user_id", userId)
        .eq("status", "graded")
        .not("result", "is", null)
        .order("received_at", { ascending: false })
        .order("id", { ascending: false })
        .range(from, to);
      if (error) {
        logError("attempt.list_progress_failed", error.code);
        return { ok: false };
      }
      const rows = (data ?? []) as { id: string; item_id: string; result: unknown; started_at: string; received_at: string | null }[];
      const kept = last ? rows.slice(0, PROGRESS_MAX_ROWS - from) : rows;
      for (const row of kept) {
        if (row.result === null || row.result === undefined) continue;
        out.push({ id: row.id, itemId: row.item_id, result: row.result, startedAt: row.started_at, receivedAt: row.received_at ?? null });
      }
      if (last) {
        if (rows.length > kept.length) logError("attempt.list_progress_truncated", String(PROGRESS_MAX_ROWS));
        return { ok: true, value: out.reverse() };
      }
      if (rows.length < PROGRESS_PAGE) return { ok: true, value: out.reverse() };
    }
  } catch (error) {
    logError("attempt.list_progress_failed", errorName(error));
    return { ok: false };
  }
}

/** One graded attempt's times and stored score (`result->score`, unvalidated): what "New record" on Results compares (4.4, 9.6). */
export interface ItemDurationRow {
  id: string;
  score: unknown;
  startedAt: string;
  receivedAt: string | null;
}

/** One graded attempt for Records (4.4): the same, with its item. */
export interface RecordAttemptRow extends ItemDurationRow {
  itemId: string;
}

/**
 * Reads every page of `select` (oldest first: `received_at asc, id asc`) until
 * a short page. Uncapped on purpose: records need the whole history, and the
 * rows are a few narrow columns. `null` after logging `event` on an error.
 */
async function readAllPages<T>(
  build: () => { range: (from: number, to: number) => PromiseLike<{ data: unknown; error: { code?: string } | null }> },
  event: string,
): Promise<T[] | null> {
  const out: T[] = [];
  for (let from = 0; ; from += PROGRESS_PAGE) {
    const { data, error } = await build().range(from, from + PROGRESS_PAGE - 1);
    if (error) {
      logError(event, error.code);
      return null;
    }
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < PROGRESS_PAGE) return out;
  }
}

/**
 * The user's `graded` attempts of one item with a stored Result, oldest
 * first: id, times and only the Result's score. Session read: RLS plus `user_id =
 * userId`. For the Results "New record" badge.
 */
export async function listItemDurations(supabase: SupabaseClient, userId: string, itemId: string): Promise<Read<ItemDurationRow[]>> {
  try {
    const rows = await readAllPages<{ id: string; score: unknown; started_at: string; received_at: string | null }>(
      () =>
        supabase
          .from(TABLE)
          .select("id, score:result->score, started_at, received_at")
          .eq("user_id", userId)
          .eq("item_id", itemId)
          .eq("status", "graded")
          .not("result", "is", null)
          .order("received_at", { ascending: true })
          .order("id", { ascending: true }),
      "attempt.list_item_durations_failed",
    );
    if (rows === null) return { ok: false };
    return { ok: true, value: rows.map((row) => ({ id: row.id, score: row.score, startedAt: row.started_at, receivedAt: row.received_at ?? null })) };
  } catch (error) {
    logError("attempt.list_item_durations_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * Every `graded` attempt of the user with a stored Result, oldest first, for
 * Records: id, item, times and only the Result's score (`result->score`).
 * Uncapped (unlike `listProgressAttempts`), so the cap never hides a best
 * time. Session read: RLS plus `user_id = userId`.
 */
export async function listRecordAttempts(supabase: SupabaseClient, userId: string): Promise<Read<RecordAttemptRow[]>> {
  try {
    const rows = await readAllPages<{ id: string; item_id: string; score: unknown; started_at: string; received_at: string | null }>(
      () =>
        supabase
          .from(TABLE)
          .select("id, item_id, score:result->score, started_at, received_at")
          .eq("user_id", userId)
          .eq("status", "graded")
          .not("result", "is", null)
          .order("received_at", { ascending: true })
          .order("id", { ascending: true }),
      "attempt.list_records_failed",
    );
    if (rows === null) return { ok: false };
    return {
      ok: true,
      value: rows.map((row) => ({ id: row.id, itemId: row.item_id, score: row.score, startedAt: row.started_at, receivedAt: row.received_at ?? null })),
    };
  } catch (error) {
    logError("attempt.list_records_failed", errorName(error));
    return { ok: false };
  }
}

/** One attempt for History (9.6): times, and only the Result's score and hint count (unvalidated). */
export interface HistoryAttemptRow {
  id: string;
  itemId: string;
  status: AttemptStatus;
  startedAt: string;
  receivedAt: string | null;
  deadlineAt: string | null;
  score: unknown;
  hintsUsed: unknown;
}

/**
 * Every attempt of the user that has a stored Result (`graded` or `closed`),
 * newest first (`started_at desc, id desc`, served by
 * `attempts_user_started_idx`). Uncapped: the page counts and filters all of
 * them, and reads only the Result's score and hint count (`result->score`,
 * `result->hintsUsed`). Session read: RLS plus `user_id = userId`.
 */
export async function listHistoryAttempts(supabase: SupabaseClient, userId: string): Promise<Read<HistoryAttemptRow[]>> {
  try {
    const rows = await readAllPages<{
      id: string;
      item_id: string;
      status: AttemptStatus;
      started_at: string;
      received_at: string | null;
      deadline_at: string | null;
      score: unknown;
      hints_used: unknown;
    }>(
      () =>
        supabase
          .from(TABLE)
          .select("id, item_id, status, started_at, received_at, deadline_at, score:result->score, hints_used:result->hintsUsed")
          .eq("user_id", userId)
          .in("status", ["graded", "closed"])
          .not("result", "is", null)
          .order("started_at", { ascending: false })
          .order("id", { ascending: false }),
      "attempt.list_history_failed",
    );
    if (rows === null) return { ok: false };
    return {
      ok: true,
      value: rows.map((row) => ({
        id: row.id,
        itemId: row.item_id,
        status: row.status,
        startedAt: row.started_at,
        receivedAt: row.received_at ?? null,
        deadlineAt: row.deadline_at ?? null,
        score: row.score ?? null,
        hintsUsed: row.hints_used ?? null,
      })),
    };
  } catch (error) {
    logError("attempt.list_history_failed", errorName(error));
    return { ok: false };
  }
}

/** One final exam (`UA`) attempt for the pass counter (7.5): status, times, and only the Result's score and hint count (unvalidated). */
export interface FinalExamAttemptRow {
  id: string;
  status: AttemptStatus;
  startedAt: string;
  receivedAt: string | null;
  deadlineAt: string | null;
  score: unknown;
  hintsUsed: unknown;
}

/**
 * Every final exam attempt of the user (`item_id = 'UA'`), whatever its
 * status, oldest first (`started_at asc, id asc`): what the pass counter and
 * Lulus (`finalExamStanding`) derive from. Only the Result's score and hint
 * count (`result->score`, `result->hintsUsed`), `null` without a Result.
 * Uncapped: the counter needs the whole run. A row with a status the
 * lifecycle does not know is dropped and logged. Session read: RLS plus
 * `user_id = userId`.
 */
export async function listFinalExamAttempts(supabase: SupabaseClient, userId: string): Promise<Read<FinalExamAttemptRow[]>> {
  try {
    const rows = await readAllPages<{
      id: string;
      status: unknown;
      started_at: string;
      received_at: string | null;
      deadline_at: string | null;
      score: unknown;
      hints_used: unknown;
    }>(
      () =>
        supabase
          .from(TABLE)
          .select("id, status, started_at, received_at, deadline_at, score:result->score, hints_used:result->hintsUsed")
          .eq("user_id", userId)
          .eq("item_id", FINAL_EXAM_ITEM_ID)
          .order("started_at", { ascending: true })
          .order("id", { ascending: true }),
      "attempt.list_final_exam_failed",
    );
    if (rows === null) return { ok: false };
    const out: FinalExamAttemptRow[] = [];
    for (const row of rows) {
      const status = AttemptStatusSchema.safeParse(row.status);
      if (!status.success) {
        logError("attempt.final_exam_status_invalid", "status");
        continue;
      }
      out.push({
        id: row.id,
        status: status.data,
        startedAt: row.started_at,
        receivedAt: row.received_at ?? null,
        deadlineAt: row.deadline_at ?? null,
        score: row.score ?? null,
        hintsUsed: row.hints_used ?? null,
      });
    }
    return { ok: true, value: out };
  } catch (error) {
    logError("attempt.list_final_exam_failed", errorName(error));
    return { ok: false };
  }
}

/**
 * Whether the attempt has a stored Result that passes `resultSchema` (read
 * validated, not trusted): what the status endpoint and the exam page ask
 * before sending the user to Results. `false` for no Result (not graded, or
 * graded by SQL before results existed) and for one that fails the schema
 * (logged as `attempt.result_invalid`, without its content).
 */
export async function hasValidResult(supabase: SupabaseClient, attemptId: string): Promise<Read<boolean>> {
  const stored = await readResult(supabase, attemptId);
  if (!stored.ok) return { ok: false };
  if (stored.value === null) return { ok: true, value: false };
  if (resultSchema.safeParse(stored.value.result).success) return { ok: true, value: true };
  logError("attempt.result_invalid", "schema");
  return { ok: true, value: false };
}

/**
 * Abandon through the user's session (RLS: the owner may move their own
 * `open`, `received` or `grading_failed` attempt to `abandoned`, nothing
 * else). Reads the current status, then `changeStatus(…, status, 'abandon')`:
 * `refused` for `graded`, `abandoned` or `closed` (no update sent); `lost`
 * when the status changed between the read and the write.
 */
export async function abandon(supabase: SupabaseClient, attemptId: string): Promise<AbandonResult> {
  const read = await readAttempt(supabase, attemptId);
  if (!read.ok) return { outcome: "failed" };
  if (!read.value) return { outcome: "not_found" };
  return changeStatus(supabase, attemptId, read.value.status, "abandon");
}

interface AttemptRow {
  id: string;
  user_id: string;
  item_id: string;
  status: AttemptStatus;
  template_version: number;
  started_at: string;
  received_at: string | null;
  grading_requested_at: string | null;
  grading_restarts: number;
  deadline_at?: string | null;
}

function toAttempt(row: AttemptRow): Attempt {
  return {
    id: row.id,
    userId: row.user_id,
    itemId: row.item_id,
    status: row.status,
    templateVersion: row.template_version,
    startedAt: row.started_at,
    receivedAt: row.received_at,
    gradingRequestedAt: row.grading_requested_at ?? null,
    gradingRestarts: row.grading_restarts ?? 0,
    deadlineAt: row.deadline_at ?? null,
  };
}

function logError(event: string, code: string | undefined): void {
  console.error(JSON.stringify({ event, code: code ?? "unknown" }));
}

/** Storage answers a second `upsert: false` upload with 409 (`statusCode: "409"`, error `Duplicate`, code `ResourceAlreadyExists`). */
function isAlreadyExists(error: unknown): boolean {
  const e = error as { statusCode?: unknown; status?: unknown; code?: unknown; error?: unknown } | null;
  return (
    String(e?.statusCode) === "409" ||
    String(e?.status) === "409" ||
    e?.code === "ResourceAlreadyExists" ||
    e?.error === "Duplicate"
  );
}

/** Storage answers a download of a missing object with 404, or 400 with `statusCode: "404"` / `not_found` / `NoSuchKey`. */
function isNotFound(error: unknown): boolean {
  const e = error as { statusCode?: unknown; status?: unknown; code?: unknown; error?: unknown; message?: unknown } | null;
  return (
    String(e?.statusCode) === "404" ||
    String(e?.status) === "404" ||
    e?.code === "NoSuchKey" ||
    e?.code === "not_found" ||
    e?.error === "not_found" ||
    (typeof e?.message === "string" && /object not found/i.test(e.message))
  );
}

function storageErrorCode(error: unknown): string {
  const e = error as { statusCode?: unknown; status?: unknown; code?: unknown; name?: unknown } | null;
  const status = e?.statusCode ?? e?.status ?? e?.code;
  if (typeof status === "string" || typeof status === "number") return String(status);
  return typeof e?.name === "string" ? e.name : "unknown";
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}
