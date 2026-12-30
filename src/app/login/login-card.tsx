"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useMessages } from "#messages";
import {
  AUTH_MESSAGE_TYPE,
  DEFAULT_NEXT,
  callbackFallbackUrl,
  googleSignInPath,
  loginErrorFromParam,
  safeNext,
  type AuthMessage,
} from "@/adapters/supabase/auth-rules";
import { cn } from "@/lib/utils";
import type { LoginError } from "@/messages";
import { submitLogin, type LoginRequest } from "./actions";
import { CODE_LENGTH, MAX_NAME, checkCode, checkEmail, checkName, checkPassword, cleanEmail, cleanName, type LoginFields } from "./login-fields";
import { useTurnstile } from "./use-turnstile";

const POPUP_NAME = "whe-google-sign-in";
const POPUP_WIDTH = 500;
const POPUP_HEIGHT = 640;
const POPUP_POLL_MS = 500;

function isAuthMessage(data: unknown): data is AuthMessage {
  if (typeof data !== "object" || data === null) return false;
  const message = data as Partial<AuthMessage>;
  return message.type === AUTH_MESSAGE_TYPE && typeof message.status === "string";
}

const deviceZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    // The server leaves the profile for a later sign-in when no zone arrives.
    return "";
  }
};

/**
 * Google's part of the card (EXPERIENCE.md › State Patterns › Login): the
 * click opens the Google popup, whose `/auth/callback` reports back with a
 * same-origin `postMessage`.
 */
function useGoogleSignIn(next: string, setError: (error: LoginError | null) => void) {
  const [pending, setPending] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const pollRef = useRef<number | null>(null);
  const settledRef = useRef(false);

  function stopPolling() {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (!isAuthMessage(event.data)) return;
      if (popupRef.current !== null && event.source !== popupRef.current) return;
      settledRef.current = true;
      stopPolling();
      popupRef.current = null;
      switch (event.data.status) {
        case "success":
          // Full navigation so the server renders with the new session cookie; stay pending meanwhile.
          window.location.assign(safeNext(event.data.next));
          return;
        case "not_allowed":
          setPending(false);
          setError("closed");
          return;
        case "cancelled":
          setPending(false);
          return;
        default:
          setPending(false);
          setError("network");
      }
    }
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      stopPolling();
    };
  }, [setError]);

  function signIn(event: MouseEvent | KeyboardEvent) {
    // The link is the no-JS fallback (tab flow); with JS the popup takes over.
    event.preventDefault();
    if (pending) return;
    setError(null);

    const url = googleSignInPath(next, deviceZone());
    const left = Math.round(window.screenX + (window.outerWidth - POPUP_WIDTH) / 2);
    const top = Math.round(window.screenY + (window.outerHeight - POPUP_HEIGHT) / 2);

    // Called synchronously in the click handler so the browser allows the popup.
    const popup = window.open(
      url,
      POPUP_NAME,
      `popup,width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top}`,
    );
    if (!popup || popup.closed) {
      setError("popupBlocked");
      return;
    }

    popupRef.current = popup;
    settledRef.current = false;
    setPending(true);
    stopPolling();
    pollRef.current = window.setInterval(() => {
      if (!popup.closed) return;
      stopPolling();
      popupRef.current = null;
      if (settledRef.current) return;
      // Closed without a result: a cancel, or a sign-in whose popup lost its
      // opener (COOP). Reload Login: with a session the proxy sends it on to
      // `next`; without one it comes back idle, with no error.
      window.location.replace(callbackFallbackUrl("cancelled", next));
    }, POPUP_POLL_MS);
  }

  return { href: googleSignInPath(next), pending, onSignIn: signIn };
}

type Step = "signIn" | "signUp" | "confirm" | "requestReset" | "reset";
type Field = keyof LoginFields;

/** The field an error is about: marked, described by the message, and focused. */
const FIELD_OF: Partial<Record<LoginError, Field>> = {
  name: "name",
  email: "email",
  credentials: "password",
  passwordShort: "password",
  passwordLong: "password",
  code: "code",
  codeLength: "code",
};
/** Supabase sends one mail per address a minute. */
const RESEND_SECONDS = 60;
const EMPTY: LoginFields = { name: "", email: "", password: "", code: "" };

/**
 * Login Card (CAP-17, 11.1; DESIGN.md › Login Card): sign in, sign up,
 * the code from the mail, and a forgotten password, one step at a time in the
 * same card; Google beside the first two. Every failure lands in the one
 * inline slot above the button.
 */
export function LoginCard() {
  const t = useMessages();
  const text = t.login;
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [step, setStep] = useState<Step>("signIn");
  const [fields, setFields] = useState(EMPTY);
  const [error, setError] = useState<LoginError | null>(() => loginErrorFromParam(params.get("error")));
  const [note, setNote] = useState(() => (params.get("deleted") === "1" ? text.accountDeleted : ""));
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const google = useGoogleSignIn(next, setError);
  const { container, takeToken } = useTurnstile(t.locale.slice(0, 2));

  // The `?error=` reason and `?deleted=1` are shown once: drop them from the URL so a reload or retry does not bring them back.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error") && !url.searchParams.has("deleted")) return;
    url.searchParams.delete("error");
    url.searchParams.delete("deleted");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    if (wait === 0) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const focus = (field: Field) => form.current?.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();

  function fail(reason: LoginError) {
    setError(reason);
    const field = FIELD_OF[reason];
    if (field) focus(field);
  }

  function go(to: Step) {
    setStep(to);
    setError(null);
    setNote("");
    setFields((now) => ({ ...now, code: "", ...(to === "signIn" || to === "reset" ? { password: "" } : {}) }));
  }

  // A new step starts at its first field (not on arrival: that would open a phone's keyboard).
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    form.current?.querySelector("input")?.focus();
  }, [step]);

  async function send(kind: LoginRequest["kind"]) {
    if (busy || google.pending) return;
    setError(null);
    setNote("");
    const values = { ...fields, email: cleanEmail(fields.email), name: cleanName(fields.name) };
    const wrong =
      (kind === "signUp" ? checkName(values.name) : null) ??
      checkEmail(values.email) ??
      (kind === "confirm" || kind === "reset" ? checkCode(values.code) : null) ??
      (kind === "signUp" || kind === "reset" ? checkPassword(values.password) : null) ??
      (kind === "signIn" && values.password === "" ? "credentials" : null);
    if (wrong) return fail(wrong);

    setBusy(true);
    try {
      const needsToken = kind !== "confirm" && kind !== "reset";
      const result = await submitLogin({ kind, fields: values, captchaToken: needsToken ? await takeToken() : "", timeZone: deviceZone() });
      if (result.status === "ok") {
        // Full navigation so the server renders with the new session cookie; stay busy meanwhile.
        window.location.assign(next);
        return;
      }
      setBusy(false);
      if (result.status === "error") return fail(result.error);
      if (kind === "resend") setNote(text.confirm.resent);
      else if (step === "reset") setNote(text.confirm.resent);
      else if (kind === "requestReset") go("reset");
      else {
        // The password stays: the code step sets it (`confirmSignUp`).
        setStep("confirm");
        setFields((now) => ({ ...now, code: "" }));
      }
      // After a sign-in that found an unconfirmed address no mail was sent yet.
      setWait(kind === "signIn" ? 0 : RESEND_SECONDS);
    } catch {
      setBusy(false);
      setError("network");
    }
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    void send(step);
  }

  const input = (name: Field, label: string, props: { type?: string; autoComplete: string; hint?: string; code?: boolean; maxLength?: number }) => (
    <TextField
      name={name}
      label={label}
      value={fields[name]}
      onChange={(value) => setFields((now) => ({ ...now, [name]: props.code ? value.replace(/\D/g, "").slice(0, CODE_LENGTH) : value }))}
      invalid={error !== null && FIELD_OF[error] === name}
      showLabel={text.showPassword}
      {...props}
    />
  );
  const email = cleanEmail(fields.email);

  const steps: Record<Step, { title: string | null; body: string; fields: ReactNode; submit: string }> = {
    signIn: {
      title: null,
      body: text.intro,
      fields: (
        <>
          {input("email", text.email, { type: "email", autoComplete: "username" })}
          {input("password", text.password, { type: "password", autoComplete: "current-password" })}
          <TextButton className="-mt-1 self-end" onClick={() => go("requestReset")}>
            {text.forgot}
          </TextButton>
        </>
      ),
      submit: text.submit,
    },
    signUp: {
      title: text.signUp.title,
      body: "",
      fields: (
        <>
          {input("name", text.name, { autoComplete: "name", maxLength: MAX_NAME })}
          {input("email", text.email, { type: "email", autoComplete: "username" })}
          {input("password", text.password, { type: "password", autoComplete: "new-password", hint: text.signUp.passwordHint })}
        </>
      ),
      submit: text.signUp.submit,
    },
    confirm: {
      title: text.confirm.title,
      body: text.confirm.body(email),
      fields: input("code", text.confirm.code, { autoComplete: "one-time-code", code: true }),
      submit: text.confirm.submit,
    },
    requestReset: {
      title: text.reset.title,
      body: text.reset.body,
      fields: input("email", text.email, { type: "email", autoComplete: "username" }),
      submit: text.reset.submit,
    },
    reset: {
      title: text.reset.title,
      body: text.reset.codeBody(email),
      fields: (
        <>
          {input("code", text.confirm.code, { autoComplete: "one-time-code", code: true })}
          {input("password", text.reset.newPassword, { type: "password", autoComplete: "new-password", hint: text.signUp.passwordHint })}
        </>
      ),
      submit: text.reset.save,
    },
  };
  const now = steps[step];
  const entry = step === "signIn" || step === "signUp";

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="space-y-2 text-center">
        {now.title !== null && <h2 className="text-xl font-extrabold tracking-[-0.02em]">{now.title}</h2>}
        {now.body !== "" && <p className="text-sm text-muted-foreground wrap-anywhere">{now.body}</p>}
      </div>

      {/* `post`: a submit before hydration must not put the password in the address (the default is GET). */}
      <form ref={form} method="post" noValidate onSubmit={submit} className="flex flex-col gap-4">
        {now.fields}
        <div ref={container} className="empty:hidden" />
        <p id="login-error" role="alert" className="text-center text-sm text-destructive empty:hidden">
          {error ? text.errors[error] : ""}
        </p>
        <p role="status" className="text-center text-sm text-muted-foreground empty:hidden">
          {note}
        </p>
        <button type="submit" disabled={busy || google.pending} aria-busy={busy || undefined} className={PRIMARY}>
          {busy && <Spinner />}
          {busy ? text.working : now.submit}
        </button>
      </form>

      {(step === "confirm" || step === "reset") && (
        <TextButton className="self-center" disabled={busy || wait > 0} onClick={() => void send(step === "confirm" ? "resend" : "requestReset")}>
          {wait > 0 ? text.confirm.resendIn(wait) : text.confirm.resend}
        </TextButton>
      )}

      {entry ? (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {text.or}
            <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleButton {...google} disabled={busy} label={step === "signUp" ? text.signUp.google : text.google} />
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-muted-foreground">
            {step === "signIn" ? text.noAccount : text.haveAccount}
            <TextButton onClick={() => go(step === "signIn" ? "signUp" : "signIn")}>{step === "signIn" ? text.signUp.submit : text.submit}</TextButton>
          </p>
        </>
      ) : (
        <TextButton className="self-center" disabled={busy} onClick={() => go("signIn")}>
          {text.reset.back}
        </TextButton>
      )}
    </div>
  );
}

const BUTTON =
  "flex h-11 w-full items-center justify-center gap-2.5 rounded-md px-4 text-sm font-bold transition-[box-shadow,transform,border-width,background-color] duration-150 disabled:cursor-not-allowed disabled:text-muted-foreground";
const PRIMARY = `${BUTTON} border-b-4 border-primary-edge bg-primary text-primary-foreground hover:shadow-[0_0_0_4px_var(--glow-soft)] active:translate-y-0.5 active:border-b-2 disabled:border-b-0 disabled:bg-muted disabled:shadow-none`;
const SECONDARY = `${BUTTON} border border-input bg-card hover:bg-accent disabled:bg-muted`;

const Spinner = () => <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;

function TextButton({ className, ...props }: { className?: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      className={cn(
        "pg-tap relative cursor-pointer text-sm font-bold text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline",
        className,
      )}
      {...props}
    />
  );
}

function TextField({
  name,
  label,
  value,
  onChange,
  invalid,
  showLabel,
  type = "text",
  autoComplete,
  hint,
  code = false,
  maxLength,
}: {
  name: Field;
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  /** The name of the eye button of a password. */
  showLabel: string;
  type?: string;
  autoComplete: string;
  hint?: string;
  code?: boolean;
  maxLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const id = `login-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={password && visible ? "text" : type}
          autoComplete={autoComplete}
          autoCapitalize={name === "name" ? "words" : "none"}
          spellCheck={false}
          inputMode={code ? "numeric" : undefined}
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={[hint && `${id}-hint`, invalid && "login-error"].filter(Boolean).join(" ") || undefined}
          className={cn(
            "h-11 w-full rounded-md border border-input bg-card px-3.5 text-base aria-invalid:border-destructive",
            password && "pr-12",
            code && "text-center font-mono text-xl tracking-[0.35em]",
          )}
        />
        {password && (
          <button
            type="button"
            aria-label={showLabel}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground"
          >
            {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Before hydration and without JS: Google only, as a link to `/auth/google` (tab flow). */
export function LoginFallback() {
  const t = useMessages();
  return (
    <div className="flex w-full flex-col gap-5">
      <p className="text-center text-sm text-muted-foreground">{t.login.intro}</p>
      <GoogleButton href={googleSignInPath(DEFAULT_NEXT)} label={t.login.google} />
    </div>
  );
}

/** A link to `/auth/google` that the click handler turns into the popup. */
function GoogleButton({
  href,
  label,
  pending = false,
  disabled = false,
  onSignIn,
}: {
  href: string;
  label: string;
  pending?: boolean;
  disabled?: boolean;
  onSignIn?: (event: MouseEvent | KeyboardEvent) => void;
}) {
  const t = useMessages();
  if (pending || disabled) {
    return (
      <button type="button" disabled aria-busy={pending || undefined} className={SECONDARY}>
        {pending ? <Spinner /> : <GoogleMark />}
        {pending ? t.login.connecting : label}
      </button>
    );
  }
  return (
    <a
      href={href}
      role="button"
      onClick={onSignIn}
      onKeyDown={(event) => {
        // Links activate on Enter natively; Space must work too (button role).
        if (event.key === " " && onSignIn) onSignIn(event);
      }}
      className={SECONDARY}
    >
      <GoogleMark />
      {label}
    </a>
  );
}

/** Google "G" mark on a white disc so its colors hold on the dark theme too. */
function GoogleMark() {
  return (
    <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-white">
      <svg viewBox="0 0 48 48" className="size-3.5">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
    </span>
  );
}
