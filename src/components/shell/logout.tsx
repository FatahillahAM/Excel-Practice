"use client";

import { LogOut } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useMessages } from "#messages";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  alertDialogButton,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { AccountMethod, UserInitials, UserName } from "./user-name";

type OpenLogout = (returnFocusTo: HTMLElement | null) => void;

const LogoutContext = createContext<OpenLogout | null>(null);

/** Opens the "Log out?" dialog. The argument takes focus again after Cancel: the control that is still there then. */
export function useLogout(): OpenLogout {
  const open = useContext(LogoutContext);
  if (!open) throw new Error("useLogout must be used inside <LogoutProvider>");
  return open;
}

/**
 * The one way out (9.7; DESIGN.md › Logout dialog): every "Log out" of the
 * shell opens this confirm dialog, and only its form posts to
 * `/auth/signout`. It lives in the (app) layout, so it outlasts the drawer or
 * menu it was opened from. Focus starts on Cancel, `Esc` is Cancel, a click
 * outside does nothing. While the form is on its way ("Logging out…") nothing
 * in the dialog can be used; the page is then replaced by Login.
 */
export function LogoutProvider({ children }: { children: ReactNode }) {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const returnFocusTo = useRef<HTMLElement | null>(null);

  const openLogout = useCallback<OpenLogout>((target) => {
    returnFocusTo.current = target;
    setPending(false);
    setOpen(true);
  }, []);

  // Back from Login to a page the browser kept as it was: not stuck on "Logging out…".
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setPending(false);
      setOpen(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <LogoutContext value={openLogout}>
      {children}
      <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <AlertDialogContent
          data-slot="logout-dialog"
          className="max-w-[420px] gap-0 rounded-[20px] p-[22px] max-sm:top-auto max-sm:bottom-4 max-sm:translate-y-0"
          onEscapeKeyDown={(event) => pending && event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusTo.current?.focus();
          }}
        >
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-[14px] bg-destructive-soft text-destructive">
            <LogOut className="size-5" />
          </span>
          <AlertDialogTitle className="mt-3 mb-1.5 text-[22px] font-[850] tracking-[-0.02em]">{t.logout.title}</AlertDialogTitle>
          <AlertDialogDescription>{t.logout.body}</AlertDialogDescription>
          <div className="mt-3.5 flex items-center gap-2.5 rounded-md bg-muted px-3 py-2.5">
            <span aria-hidden="true" className="avatar-tile size-8 rounded-[9px] text-xs">
              <UserInitials />
            </span>
            <p className="min-w-0 text-[13px] leading-[1.35] font-bold wrap-anywhere">
              <UserName /> <span className="block text-xs font-medium text-muted-foreground"><AccountMethod /></span>
            </p>
          </div>
          <form action="/auth/signout" method="post" className="mt-5" onSubmit={() => setPending(true)}>
            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={pending}>
                {t.logout.cancel}
              </AlertDialogCancel>
              <button type="submit" disabled={pending} className={alertDialogButton.destructive}>
                {pending ? (
                  <>
                    <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                    {t.logout.pending}
                  </>
                ) : (
                  <>
                    <LogOut aria-hidden="true" className="size-4" />
                    {t.logout.action}
                  </>
                )}
              </button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </LogoutContext>
  );
}

/** Settings' "Log out". */
export function LogoutButton({ className }: { className?: string }) {
  const t = useMessages();
  const openLogout = useLogout();
  return (
    <button type="button" aria-haspopup="dialog" onClick={(event) => openLogout(event.currentTarget)} className={cn(alertDialogButton.destructive, className)}>
      <LogOut aria-hidden="true" className="size-4" />
      {t.logout.action}
    </button>
  );
}
