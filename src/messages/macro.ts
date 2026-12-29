/**
 * The Finish macro's message boxes (`assets/templates/vba/modFinish.bas`, CAP-3,
 * CAP-18): one per answer of the macro route, the local size check and the
 * failures before or during the send. Always Indonesian, in both app languages
 * (9.9): the text is inside the template file, so it still says "Start", the
 * web button's old Indonesian name. The rejection rows are the Upload rows
 * (the Message set rows are "Upload + macro"), except `NOT_EXCEL`,
 * which has its own "Not an Excel file" (Macro) row; `sent`, `sendFailed`,
 * `tlsFailed`, `tempFailed` and `saveFailed` are the "Macro …" rows. The `.bas` holds each string
 * as a literal (the em dash as `ChrW$(8212)`, the file is ASCII), which
 * `modfinish-source.test.ts` checks, so this object is the one source.
 */
export const macroMessages = {
  /** "Macro sent" row: HTTP 200 with `"ok":true`, also a duplicate. */
  sent: "File terkirim! Hasilnya muncul di web, ya.",
  NOT_THIS_ATTEMPT: "File ini bukan dari percobaan yang sedang berjalan. Upload file yang kamu unduh waktu klik Start, ya.",
  ALREADY_GRADED: "File ini sudah dinilai. Hasilnya ada di History, ya.",
  IDENTITY_ALTERED: "Identitas file ini rusak atau berubah. Pakai file .xlsm asli dari Start dan jangan Save As ke format lain, ya.",
  ATTEMPT_CLOSED: "Percobaan ini sudah ditutup, jadi file-nya nggak bisa dinilai. Mulai percobaan baru, ya.",
  /** Template v2 only (ticket 7.3, `modFinish.bas`); v1 (`vba/v1/modFinish.bas`) shows `sendFailed` for this code. */
  TIME_LIMIT_PASSED: "Waktu habis, jadi file ini nggak bisa dinilai. Percobaan ini dihitung tidak lolos.",
  /** "Not an Excel file" (Macro) row: unlike the Upload row it says to upload this same file. */
  NOT_EXCEL: "Server nggak bisa membaca file ini sebagai file Excel. Upload file ini lewat web, ya.",
  /** "Too large" row: larger than `MAX_SUBMISSION_BYTES` locally, or HTTP 413; the same text as upload. */
  FILE_TOO_LARGE: "File ini terlalu besar (maksimal 4 MB). Pakai file .xlsm asli dari Start, ya.",
  /** "Macro send failed" row: network, timeout, 500, any other HTTP status or an unknown code. */
  sendFailed: "File belum terkirim. Filenya sudah tersimpan — upload lewat web, ya.",
  /** "Macro TLS failed" row: WinHTTP certificate or secure-channel error, usually a wrong laptop clock. */
  tlsFailed:
    "Koneksi aman ke server gagal. Biasanya karena tanggal dan jam laptop salah, bukan internet kamu. Cek jamnya lalu klik Finish lagi, atau upload lewat web, ya.",
  /** "Macro TEMP copy failed" row: `TEMP`/`TMP` empty, or the copy could not be written or read there. */
  tempFailed: "Salinan file nggak bisa dibuat di folder TEMP Windows. Filenya sudah tersimpan — upload lewat web, ya.",
  /** "Macro save failed" row: `ThisWorkbook.Save` failed or the file is read-only, so nothing is sent. Save As, because Ctrl+S on a read-only file opens Save As with a possibly wrong type. */
  saveFailed:
    "File belum bisa disimpan, jadi belum dikirim. Pakai File > Save As, simpan sebagai .xlsm di folder kerja kamu, lalu klik Finish lagi, ya.",
  /** Properties missing or still `TEMPLATE` (the raw template): wording kept, `assets/templates/README.md` relies on it. */
  incomplete: "File ini tidak berisi data ujian yang lengkap.",
  incompleteNext: "Unduh ulang file ujian dari aplikasi.",
  /** Line under a rejection: the code the server answered, so it can be reported (EXPERIENCE forbids codes alone). */
  codeLabel: "Kode: ",
  /** Line under any other failure: the HTTP status or the error text and number. */
  detailLabel: "Detail: ",
} as const;

export type MacroMessage = keyof typeof macroMessages;
