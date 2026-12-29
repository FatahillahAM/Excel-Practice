"use client";

import { Upload } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { useMessages } from "#messages";
import type { AttemptStatus } from "@/adapters/supabase/attempts";
import {
  UPLOAD_ACCEPT,
  UPLOAD_ENDPOINT,
  afterUpload,
  pickFile,
  tooLarge,
  uploadOutcome,
  type DropzoneState,
  type UploadOutcome,
} from "./upload";

/**
 * Upload Dropzone (EXPERIENCE.md › Upload Dropzone, DESIGN.md
 * `upload-dropzone`, `key-exam.html`): the upload path when the Finish macro
 * is blocked (CAP-4). A real `<input type="file">`, visually hidden inside its
 * label, so `Tab` reaches it and `Enter`/`Space` opens the picker; dragging a
 * file onto it is optional. One file is sent (the first), as the raw body
 * (`application/octet-stream`), to `POST /api/submissions/upload`: the file's
 * token names the attempt (AD-6), so no id travels with it.
 *
 * Uploading: its line (polite) with an indeterminate bar (`fetch` reports
 * no upload progress), input disabled. Rejected: the reason in `role="alert"`
 * with the pick-again control. Accepted or duplicate: `onReceived(status)`,
 * and the exam screen moves on (the Dropzone is rendered only while `open`).
 * `disabled` (Ujian Akhir at 0 seconds left, 7.2): nothing can be picked or dropped.
 */
export function UploadDropzone({
  onReceived,
  onSessionLost,
  disabled = false,
}: {
  onReceived: (status: AttemptStatus) => void;
  onSessionLost: () => void;
  disabled?: boolean;
}) {
  const t = useMessages();
  const [state, setState] = useState<DropzoneState>({ kind: "ready" });
  const [dragOver, setDragOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  /** The lock: set before the first await, so two drops or changes before a re-render post once. */
  const inFlight = useRef(false);
  const uploading = state.kind === "uploading";

  async function send(file: File | null) {
    if (file === null || inFlight.current || disabled) return;
    if (tooLarge(file.size)) {
      setState({ kind: "rejected", error: "FILE_TOO_LARGE" });
      return;
    }
    inFlight.current = true;
    setState({ kind: "uploading" });
    let outcome: UploadOutcome;
    try {
      const res = await fetch(UPLOAD_ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/octet-stream" },
        body: file,
        cache: "no-store",
      });
      outcome = uploadOutcome(res.status, await res.json().catch(() => null));
    } catch {
      outcome = { kind: "failed" };
    } finally {
      inFlight.current = false;
    }
    const next = afterUpload(outcome);
    setState(next.state);
    if (next.notify?.kind === "received") onReceived(next.notify.status);
    else if (next.notify?.kind === "session_lost") onSessionLost();
    // Ready for the right file: the input was disabled while uploading, so give focus back.
    if (next.refocus) window.setTimeout(() => input.current?.focus(), 0);
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragOver(false);
    void send(pickFile(event.dataTransfer.files));
  }

  function onDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = uploading || disabled ? "none" : "copy";
    if (!uploading && !disabled && !dragOver) setDragOver(true);
  }

  const rejected = state.kind === "rejected" ? t.upload.errors[state.error] : null;
  const box =
    rejected !== null
      ? "flex-col items-stretch gap-2 border-[1.5px] border-solid border-destructive bg-destructive-soft px-3.5 py-3"
      : uploading
        ? "flex-col items-stretch gap-1.5 border-[1.5px] border-solid border-input-border px-3.5 py-2"
        : "items-stretch";

  return (
    <div
      className={`flex min-h-10 w-full rounded-md ${box}`}
      onDragOver={onDragOver}
      onDragEnter={onDragOver}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
      }}
      onDrop={onDrop}
    >
      {rejected !== null && (
        <p role="alert" className="flex gap-2 text-[14px] font-medium leading-[1.45] text-foreground">
          <span aria-hidden="true" className="flex-none font-extrabold text-destructive">
            ✗
          </span>
          <span>{rejected}</span>
        </p>
      )}
      <div role="status" className={uploading ? "flex flex-col gap-1.5" : "sr-only"}>
        {uploading && (
          <>
            <span className="text-[12px] text-foreground">{t.upload.uploading}</span>
            <span aria-hidden="true" className="upload-bar block h-1.5 overflow-hidden rounded-full bg-muted">
              <span className="block h-full w-1/3 rounded-full bg-primary" />
            </span>
          </>
        )}
      </div>
      <label
        className={[
          "flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md border-[1.5px] px-3.5 text-[13px] font-semibold",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-ring",
          rejected !== null ? "self-start border-dashed border-input-border bg-card text-foreground" : "flex-1",
          rejected === null && dragOver
            ? "border-solid border-primary bg-glow-soft text-foreground"
            : rejected === null
              ? "border-dashed border-input-border text-muted-foreground hover:border-primary hover:text-foreground"
              : "",
          uploading ? "sr-only" : "",
          disabled ? "cursor-not-allowed opacity-60" : "",
        ].join(" ")}
      >
        <input
          ref={input}
          type="file"
          accept={UPLOAD_ACCEPT}
          disabled={uploading || disabled}
          className="sr-only"
          onChange={(event) => {
            const file = pickFile(event.currentTarget.files);
            // Cleared so the same file can be picked again after a rejection.
            event.currentTarget.value = "";
            void send(file);
          }}
        />
        <Upload aria-hidden="true" className="size-4" />
        {dragOver && rejected === null ? t.upload.drop : t.upload.choose}
      </label>
    </div>
  );
}
