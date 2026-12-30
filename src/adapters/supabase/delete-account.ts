import type { SupabaseClient } from "@supabase/supabase-js";
import { ATTEMPT_FILES_BUCKET, generatedFilePath, submissionFilePath } from "./attempts";
import { isOwner } from "./auth-rules";
import { createClient } from "./server";
import { createServiceClient } from "./service";

export type DeleteAccountResult = "deleted" | "unauthenticated" | "owner" | "failed";

/** Attempts read, and their files removed, per round (Storage removes at most 1000 paths a call). */
export const DELETE_PAGE = 400;

/**
 * Deletes the signed-in account and everything in it (11.2): the files first,
 * while the attempts still say which they are, then the Auth user, whose rows
 * go by foreign key (`profiles` → `attempts`, `freezes` → `hint_reveals`).
 * Files that cannot be removed keep the account, so the user can try again.
 *
 * Whose account it is comes only from the session, checked with the Auth
 * server (`getUser`: a session ended elsewhere must not delete), before the
 * service client is used. The owner's account is refused, and so is every
 * account while `ALLOWED_EMAIL` does not say whose that is.
 */
export async function deleteAccount(): Promise<DeleteAccountResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return "unauthenticated";
  const { id, email } = data.user;

  const ownerEmail = process.env.ALLOWED_EMAIL;
  if (!ownerEmail?.trim()) return failed("owner_unknown");
  if (isOwner(email, ownerEmail)) return "owner";
  const service = createServiceClient();
  if (service === null) return failed("no_service_key");

  const attemptIds = await listAttemptIds(service, id);
  if (attemptIds === null || !(await removeFiles(service, attemptIds))) return "failed";

  const { error: deleteError } = await service.auth.admin.deleteUser(id);
  // Already gone (a second click, another device) is what was asked for.
  if (deleteError && deleteError.code !== "user_not_found") return failed(deleteError.code ?? "delete_user");

  // A submission stored between the two steps; its attempt is gone now, so no later one can follow.
  await removeFiles(service, attemptIds);
  await supabase.auth.signOut({ scope: "local" });
  console.log(JSON.stringify({ event: "account.deleted", attempts: attemptIds.length }));
  return "deleted";
}

function failed(code: string): "failed" {
  console.error(JSON.stringify({ event: "account.delete_failed", code }));
  return "failed";
}

async function listAttemptIds(service: SupabaseClient, userId: string): Promise<string[] | null> {
  const ids: string[] = [];
  for (;;) {
    const { data, error } = await service
      .from("attempts")
      .select("id")
      .eq("user_id", userId)
      .order("id")
      .range(ids.length, ids.length + DELETE_PAGE - 1);
    if (error) {
      failed(error.code);
      return null;
    }
    ids.push(...(data as { id: string }[]).map((row) => row.id));
    if (data.length < DELETE_PAGE) return ids;
  }
}

/** A path without a file is no error. */
async function removeFiles(service: SupabaseClient, attemptIds: string[]): Promise<boolean> {
  for (let from = 0; from < attemptIds.length; from += DELETE_PAGE) {
    const paths = attemptIds.slice(from, from + DELETE_PAGE).flatMap((id) => [generatedFilePath(id), submissionFilePath(id, 1)]);
    const { error } = await service.storage.from(ATTEMPT_FILES_BUCKET).remove(paths);
    if (error) {
      failed(`storage_${error.name}`);
      return false;
    }
  }
  return true;
}
