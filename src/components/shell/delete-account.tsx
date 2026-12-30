"use client";

import { Trash2 } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { useMessages } from "#messages";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  alertDialogButton,
} from "@/components/ui/alert-dialog";
import { useAccount } from "./user-name";

/** A full navigation: nothing of the account stays in the page. */
const leaveTo = (path: string) => window.location.assign(path);

/**
 * Settings' "Delete account" (11.2) and its dialog: the word has to be typed
 * first. Not shown on the owner's account, which the server refuses too.
 */
export function DeleteAccount() {
  const t = useMessages();
  const text = t.deleteAccount;
  const { owner, name } = useAccount();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  // No name: no session to delete.
  if (owner || name === "") return null;
  const ready = typed.trim().toUpperCase() === text.word;

  function change(next: boolean) {
    if (pending) return;
    setOpen(next);
    setTyped("");
    setFailed(false);
  }

  async function remove(event: SubmitEvent) {
    event.preventDefault();
    if (!ready || pending) return;
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/account/delete", { method: "POST" });
      if (response.ok) {
        leaveTo("/login?deleted=1");
        return;
      }
      if (response.status === 401) {
        leaveTo("/login?next=/settings");
        return;
      }
    } catch {
      // Offline: the same message.
    }
    setPending(false);
    setFailed(true);
  }

  return (
    <AlertDialog open={open} onOpenChange={change}>
      <div className="se-danger mt-3">
        <div>
          <p className="font-bold">{text.action}</p>
          <p className="se-cap">{text.note}</p>
        </div>
        <AlertDialogTrigger className={alertDialogButton.destructive}>
          <Trash2 aria-hidden="true" className="size-4" />
          {text.action}
        </AlertDialogTrigger>
      </div>
      <AlertDialogContent className="max-w-[420px] gap-0 rounded-[20px] p-[22px]" onEscapeKeyDown={(event) => pending && event.preventDefault()}>
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-[14px] bg-destructive-soft text-destructive">
          <Trash2 className="size-5" />
        </span>
        <AlertDialogTitle className="mt-3 mb-1.5 text-[22px] font-[850] tracking-[-0.02em]">{text.title}</AlertDialogTitle>
        <AlertDialogDescription>{text.body}</AlertDialogDescription>
        <form onSubmit={remove} className="mt-4">
          <label htmlFor="delete-word" className="text-sm font-bold">
            {text.typeWord}
          </label>
          <input
            id="delete-word"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            disabled={pending}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="mt-1.5 h-11 w-full rounded-md border border-input bg-card px-3.5 text-base"
          />
          <p role="alert" className="mt-3 text-sm text-destructive empty:hidden">
            {failed ? text.failed : ""}
          </p>
          <AlertDialogFooter className="mt-5">
            <AlertDialogCancel type="button" disabled={pending}>
              {t.logout.cancel}
            </AlertDialogCancel>
            <button type="submit" disabled={!ready || pending} aria-busy={pending || undefined} className={alertDialogButton.destructive}>
              {pending ? (
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : (
                <Trash2 aria-hidden="true" className="size-4" />
              )}
              {pending ? text.pending : text.confirm}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
