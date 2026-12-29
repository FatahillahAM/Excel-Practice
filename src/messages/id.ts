/**
 * Indonesian system messages (Consistency Conventions › Copy). Text is taken
 * verbatim from EXPERIENCE.md › Message set; the UI maps codes to these and
 * never shows server text.
 */

/** Login Card inline error slot (EXPERIENCE.md › Message set, Login rows). */
export const loginMessages = {
  notAllowed: "Akun ini nggak terdaftar. Masuk pakai akun Google kamu sendiri, ya.",
  popupBlocked: "Pop-up login diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi, ya.",
  network: "Koneksi lagi bermasalah. Coba lagi sebentar, ya.",
} as const;

export type LoginError = keyof typeof loginMessages;

/** Signed-in surfaces (EXPERIENCE.md › Message set, State Patterns › Settings). */
export const shellMessages = {
  /** "First-load failure" row, verbatim. */
  firstLoadFailed: "Datanya belum kemuat. Coba lagi, ya.",
  /** History with no graded attempt yet: one line, with a link to Dashboard. */
  historyEmpty: "Belum ada hasil. Mulai latihan dari Dashboard, ya.",
  /** Records with no graded attempt yet: one line, with a link to Dashboard (illustrative). */
  recordsEmpty: "Belum ada rekor. Selesaikan latihan dari Dashboard dulu, ya.",
  /** Tips & Tricks with no Tip yet: one line, with a link to Dashboard (illustrative). */
  tipsEmpty: "Belum ada Tips. Selesaikan latihan dari Dashboard dulu, ya.",
  /** Settings › Saved / error (illustrative). */
  preferenceSaveFailed: "Pengaturan belum tersimpan. Coba lagi, ya.",
} as const;

/** Settings (9.7, mockup `refresh/pages.html`). */
export const settingsMessages = {
  appearance: "Tema disimpan di perangkat ini.",
  motion: "Animasi Level Map, panel, dan kartu.",
  motionDevice: "Animasi juga mati kalau perangkatmu meminta gerakan dikurangi.",
  motionExample: "Contoh: node aktif berdenyut pelan. Saat Reduce motion nyala, cuma satu cincin diam.",
  streak: "Hari berganti jam 00:00 di zona waktu ini.",
  zoneSet: "Diatur saat pertama kali login.",
  freezesNew: "Jatah baru tiap Senin.",
  account: "Progres, streak, dan rekor tersimpan di akunmu.",
  logout: "Keluar dari perangkat ini saja.",
} as const;

/** The "Log out?" dialog (9.7, mockup `refresh/pages.html`). */
export const logoutMessages = {
  body: "Kamu akan keluar dari perangkat ini. Progres, streak, dan rekor tetap aman di akunmu.",
} as const;

/** Tips & Tricks (9.5, mockup `refresh/pages.html`). */
export const tipsMessages = {
  intro: "Semua Tips dari latihan yang sudah kamu kerjakan, siap dibaca ulang.",
  /** No card matches. `group`: "Level 3" or "Ujian Akhir"; `null` for all. A search or a shortcut is always set: every level chip has Tips. */
  noMatch: (group: string | null, shortcut: string | null, query: string): string => {
    const tips = `Nggak ada Tips${group === null ? "" : ` ${group}`}${shortcut === null ? "" : ` dengan shortcut ${shortcut}`}`;
    const q = query.trim();
    return q === "" ? `${tips}.` : `${tips} yang cocok dengan "${q}".`;
  },
} as const;

/** History (9.6, mockup `refresh/pages.html`). */
export const historyMessages = {
  intro: "Semua percobaan yang sudah dinilai, yang terbaru di atas. Klik satu untuk lihat hasil dan Tips-nya.",
  noneInFilter: "Belum ada percobaan di filter ini.",
};

/** Records (9.5, mockup `refresh/pages.html`). */
export const recordsMessages = {
  intro: "Waktu tercepat per latihan. Kalahkan rekormu sendiri, nilainya nggak harus 100.",
  today: "Hari ini",
  yesterday: "Kemarin",
  /** Under the newest record: when, and by how much ("1:12") it beat the item's record before it. */
  newestFaster: (when: string, by: string) => `${when} · lebih cepat ${by} dari sebelumnya`,
  newestFirst: (when: string) => `${when} · rekor pertama`,
  /** The Ujian Akhir card without a record. */
  finalExam: {
    locked: "Belum ada rekor. Ujian Akhir terbuka setelah Test Level 9 lulus.",
    active: "Belum ada rekor. Ujian Akhir sudah terbuka, tinggal dicoba.",
    under_construction: "Belum ada rekor. Ujian Akhir masih dibangun.",
  },
} as const;

/** The Dashboard (9.4): the line under the title and the cards' explanations (mockup `refresh/dashboard.html`). */
export const dashboardMessages = {
  /** The line under the title. `part` is "pagi ini" … "malam ini" (`dayPart`). */
  line: {
    /** No graded attempt yet. */
    welcome: (part: string) => `Selamat datang! Satu latihan ${part} cukup buat mulai streak.`,
    keepStreak: (part: string, days: number) => `Satu latihan ${part} cukup buat jaga streak ${days} hari.`,
    startAgain: (part: string) => `Satu latihan ${part} cukup buat mulai streak lagi.`,
    frozen: "Hari ini pakai freeze, jadi streak tetap aman.",
    /** `next`: "Practice 4" or "Test". */
    done: (next: string | null) => (next === null ? "Mantap, streak aman hari ini." : `Mantap, streak aman hari ini. Mau lanjut ${next}?`),
    finalExam: "Semua level sudah lulus. Tinggal kejar 5 kali lolos Ujian Akhir berturut-turut.",
  },
  /** Continue: practices still to do before the Test. */
  practicesToGo: (toGo: number, level: number) => `Tinggal ${toGo} latihan lagi, lalu Test Level ${level} terbuka.`,
  practicesAhead: (count: number, level: number) => `Ada ${count} latihan di level ini, lalu Test Level ${level} terbuka.`,
  /** Continue: the Test is ready. `opens` is "Level 7" or "Ujian Akhir". */
  testReady: (level: number, opens: string) => `Semua latihan selesai. Lulus Test Level ${level} untuk buka ${opens}.`,
  testFailed: (level: number, passScore: number) => `Test Level ${level} belum lulus, butuh skor ${passScore}. Coba lagi, ya.`,
  /** Continue: the Ujian Akhir's rule, and the passes in a row so far. */
  finalExamRule: (minutes: number, passes: number) =>
    `Lolos = skor 90 ke atas, tanpa hint, dalam ${minutes} menit.${passes > 0 ? ` Sudah ${passes} kali lolos berturut-turut.` : ""}`,
  /** Ujian Akhir card. */
  finalExamGoal: "Lulus setelah 5 kali lolos berturut-turut.",
  finalExamToGo: (toGo: number) => `${toGo} kali lolos lagi berturut-turut untuk Lulus.`,
  /** Tip of the day without a collected Tip. */
  noTips: "Belum ada Tips. Selesaikan latihan pertamamu dulu, ya.",
} as const;

/** The streak card, the header's Streak Chip and Use freeze (4.2, 9.4). */
export const streakMessages = {
  /** Why Use freeze is unavailable: this week's 2 freezes are used. */
  quotaUsed: "Jatah freeze minggu ini sudah habis. Jatah baru mulai Senin.",
  /** Use freeze refused: today already has a graded attempt. */
  alreadySafe: "Hari ini sudah aman, nggak perlu freeze.",
  /** Use freeze refused: the day changed (local midnight passed) since the page loaded. */
  dayChanged: "Harinya sudah ganti. Cek streak-mu lagi, ya.",
  /** Streak card the day after a reset (EXPERIENCE.md › System message set › Streak restarted). */
  restarted: "Streak mulai lagi dari 0 — yuk, latihan hari ini.",
  /** At risk: today is not practised yet. */
  atRisk: "Belum latihan hari ini. Satu latihan cukup buat jaga streak.",
  /** No streak (and no reset to report). */
  noStreak: "Belum ada streak. Satu latihan hari ini cukup buat mulai.",
  /** Streak Chip popover, under the milestone bar. */
  milestone: (toGo: number, target: number) =>
    `${["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh"][toGo] ?? toGo} hari lagi tembus ${target} hari. Jangan putus, ya!`,
  /** Use freeze failed (database or network). */
  freezeFailed: "Freeze belum tersimpan. Coba lagi, ya.",
} as const;

/** Start's inline error slot (Level 1 · Practice 1 on /levels). */
export const startMessages = {
  /** No `profiles` row and the browser sent no zone the database accepts (illustrative, like `preferenceSaveFailed`). */
  profileMissing: "Zona waktu kamu belum tercatat. Muat ulang halaman ini, lalu coba lagi, ya.",
  /** Generating, storing or recording the attempt failed (the Login "network" row). */
  startFailed: "Koneksi lagi bermasalah. Coba lagi sebentar, ya.",
} as const;

export type StartError = keyof typeof startMessages;

/** EXPERIENCE.md › Message set "Start on phone" (decided): shown instead of Start / Practice again on a phone. */
export const phoneStartMessage = "Latihan dikerjakan di Excel laptop, ya. Buka web ini di laptop untuk mulai.";

/** The Start gate refused the item, per reason (illustrative); `test_locked` shows the Test lock line instead. */
export const startRefusedMessages = {
  level_locked: "Level ini belum terbuka. Lulus Test level sebelumnya dulu, ya.",
  under_construction: "Level ini masih dibangun. Tunggu sebentar lagi, ya.",
  practice_locked: "Selesaikan latihan sebelumnya dulu, ya.",
  unknown_item: "Latihan ini nggak ditemukan. Muat ulang halaman ini, ya.",
} as const;

/** Attempt Card's Abandon dialog (Dashboard; illustrative, like `startMessages`). */
export const attemptMessages = {
  /** The dialog's body: what Abandon does. */
  abandonBody: "Percobaan ini dibatalkan dan nggak dinilai. File-nya nggak bisa dikirim lagi, ya.",
  /** Abandon did not go through, for any reason (illustrative). */
  abandonFailed: "Percobaannya belum bisa dibatalkan. Coba lagi, ya.",
} as const;

/** Exam in progress (EXPERIENCE.md › Component Patterns › Exam Status Line, Message set). */
export const examMessages = {
  /** Exam Status Line, line 2 while the attempt is open. */
  finishHint: "Klik Finish di file kalau sudah selesai, ya.",
  /** "Grading slow" row: after 15 s in `received` (AD-11). */
  gradingSlow: "Penilaian agak lama, tunggu sebentar ya.",
  /** "Grading failed" row: the attempt is `grading_failed` (alert, with "Try again"). */
  gradingFailed: "Penilaian gagal. Coba lagi, ya — file kamu aman.",
  /** Try again did not go through (the Login "network" row). */
  retryFailed: "Koneksi lagi bermasalah. Coba lagi sebentar, ya.",
  /** Ujian Akhir (7.2): the time left reached 0 while the attempt is still open (upload off; the macro's auto-Finish may still arrive within the grace). */
  timeUp: "Waktu habis, kirim lewat Finish sedang diproses.",
  /** Ujian Akhir: the attempt was closed by the time limit. */
  closedByTime: "Waktu habis, percobaan dihitung tidak lolos.",
  /** Exam Timer announcements (EXPERIENCE.md › Exam Timer): only at 10, 5 and 1 minutes left. */
  minutesLeft: (minutes: number) => `Sisa waktu ${minutes} menit.`,
} as const;

/** Results (EXPERIENCE.md › Results). */
export const resultsMessages = {
  /** Replaces the Wrong Answer Rows when every question is correct. */
  allCorrect: "Semua benar!",
  /** A question by its number, as the Instructions sheet names it: "Soal 2". */
  question: (number: number) => `Soal ${number}`,
} as const;

/** Ujian Akhir pass counter and Lulus (7.5; illustrative): Results, the Dashboard and the Level Map. The counter itself is a UI label, in English (`finalExamCounterText`). */
export const finalExamMessages = {
  /** The status tag once the counter has reached 5 (permanent). */
  lulusTag: "Lulus",
  /** The rule, in the Ujian Akhir panel of the Level Map; `minutes` is the time limit (60), as the panel's first line. */
  rule: (minutes: number) => `Lolos = skor 90 ke atas, tanpa hint, dalam ${minutes} menit. Lulus setelah 5 kali lolos berturut-turut.`,
  /** The Ujian Akhir panel once Lulus: it can still be taken. */
  lulusPanel: "Kamu sudah Lulus. Ujian Akhir tetap bisa diulang; tiap percobaan tetap masuk streak dan rekor.",
  /** Results: this attempt passed. */
  passed: "Lolos! Skor 90 ke atas, tanpa hint, tepat waktu.",
  /** Results: this attempt was the 5th pass in a row for the first time. */
  lulusNow: "Selamat, kamu Lulus Ujian Akhir! 5 kali lolos berturut-turut.",
  /** Results: why this attempt did not pass (a graded attempt: score, hints, or, defensively, time or an unreadable Result). */
  notPassed: {
    score: "Belum lolos — butuh skor 90.",
    hints: "Belum lolos — Ujian Akhir harus tanpa hint.",
    time: "Belum lolos — file diterima setelah waktu habis.",
    abandoned: "Belum lolos — percobaan dibatalkan.",
    unreadable: "Belum lolos — hasilnya nggak bisa dibaca.",
  },
  /** Results: after a failure, the counter goes back to 0. */
  reset: "Penghitung mulai lagi dari 0.",
  /** Results: after a failure once Lulus, the status stays. */
  lulusKept: "Status Lulus-mu tetap.",
} as const;

/** Hint group on the exam screen (EXPERIENCE.md › Message set, Hint rows; illustrative). */
export const hintMessages = {
  /** "Hint — attempt no longer open" row: Finish, upload or Abandon came first. */
  notOpen: "Hint cuma bisa dibuka selama percobaan masih berjalan, ya.",
  /** "Hint — network / server" row (the Login "network" row). */
  failed: "Koneksi lagi bermasalah. Coba lagi sebentar, ya.",
} as const;

/** Materi Sheet (5.7): the Practice's short reading, before Start and on the Exam screen. */
export const materiMessages = {
  /** The Level Detail Panel row and the Exam button: "Materi · 4 kartu". */
  row: (cards: number) => `Materi · ${cards} kartu`,
  /** The sheet's description, under the title. */
  helper: "Bacaan singkat sebelum mulai. Tidak dinilai, dan bisa dibuka lagi waktu mengerjakan.",
  /** A card's link to its full lesson (5.8). */
  readLesson: "Baca materi lengkap",
  /** The Materi page (9.5): intro, what the strip offers, and a search or level without a topic. */
  intro: "Pelajaran lengkap per topik, dari dasar. Boleh dibaca kapan saja, urut atau lompat.",
  /** Up next. `before`: "Practice 4" or "Test Level 6"; `otherLevel`: the topic's level when it is not the active one. */
  upNext: (before: string, otherLevel: number | null) =>
    otherLevel === null ? `Cocok dibaca sebelum ${before}.` : `Topik dari Level ${otherLevel}, cocok dibaca sebelum ${before}.`,
  /** Review today: every level is passed. */
  review: "Semua level sudah lulus. Ulang satu topik per hari, yuk.",
  noMatch: "Nggak ada topik yang cocok. Coba kata lain, ya.",
  /** The Materi pages (5.8): title, previous and next lesson. */
  pageTitle: "Materi",
  previous: "Sebelumnya",
  next: "Berikutnya",
} as const;

/**
 * Upload Dropzone's inline message slot (EXPERIENCE.md › Message set): one per
 * AD-6 rejection code (verbatim), the size limit and a failed request.
 */
export const uploadMessages = {
  /** "Not an Excel file" row. */
  NOT_EXCEL: "Ini bukan file Excel. Pilih file .xlsm dari percobaan ini, ya.",
  /** "Rejected — identity altered or damaged" row. */
  IDENTITY_ALTERED:
    "Identitas file ini rusak atau berubah. Pakai file .xlsm asli dari Start dan jangan Save As ke format lain, ya.",
  /** "Rejected — not from this attempt" row (decided). */
  NOT_THIS_ATTEMPT:
    "File ini bukan dari percobaan yang sedang berjalan. Upload file yang kamu unduh waktu klik Start, ya.",
  /** "Rejected — already graded" row. */
  ALREADY_GRADED: "File ini sudah dinilai. Hasilnya ada di History, ya.",
  /** "Rejected — attempt already closed" row. */
  ATTEMPT_CLOSED: "Percobaan ini sudah ditutup, jadi file-nya nggak bisa dinilai. Mulai percobaan baru, ya.",
  /** "Rejected — time limit passed" row (Ujian Akhir, 7.2): sent after the deadline and its grace; the attempt counts as not passed. */
  TIME_LIMIT_PASSED: "Waktu habis, jadi file ini nggak bisa dinilai. Percobaan ini dihitung tidak lolos.",
  /** "Too large" row (Upload + macro): larger than 4 MiB, refused before sending or by the server's 413. */
  FILE_TOO_LARGE: "File ini terlalu besar (maksimal 4 MB). Pakai file .xlsm asli dari Start, ya.",
  /** The request failed or the server faulted (the Login "network" row). */
  failed: "Koneksi lagi bermasalah. Coba lagi sebentar, ya.",
} as const;

/**
 * The Finish macro's message boxes (`assets/templates/vba/modFinish.bas`, CAP-3,
 * CAP-18): one per answer of the macro route, the local size check and the
 * failures before or during the send. Rejection rows reuse `uploadMessages`
 * verbatim (the Message set rows are "Upload + macro"), except `NOT_EXCEL`,
 * which has its own "Not an Excel file" (Macro) row; `sent`, `sendFailed`,
 * `tlsFailed`, `tempFailed` and `saveFailed` are the "Macro …" rows. The `.bas` holds each string
 * as a literal (the em dash as `ChrW$(8212)`, the file is ASCII), which
 * `modfinish-source.test.ts` checks, so this object is the one source.
 */
export const macroMessages = {
  /** "Macro sent" row: HTTP 200 with `"ok":true`, also a duplicate. */
  sent: "File terkirim! Hasilnya muncul di web, ya.",
  NOT_THIS_ATTEMPT: uploadMessages.NOT_THIS_ATTEMPT,
  ALREADY_GRADED: uploadMessages.ALREADY_GRADED,
  IDENTITY_ALTERED: uploadMessages.IDENTITY_ALTERED,
  ATTEMPT_CLOSED: uploadMessages.ATTEMPT_CLOSED,
  /** Template v2 only (ticket 7.3, `modFinish.bas`); v1 (`vba/v1/modFinish.bas`) shows `sendFailed` for this code. */
  TIME_LIMIT_PASSED: uploadMessages.TIME_LIMIT_PASSED,
  /** "Not an Excel file" (Macro) row: unlike the Upload row it says to upload this same file. */
  NOT_EXCEL: "Server nggak bisa membaca file ini sebagai file Excel. Upload file ini lewat web, ya.",
  /** "Too large" row: larger than `MAX_SUBMISSION_BYTES` locally, or HTTP 413; the same text as upload. */
  FILE_TOO_LARGE: uploadMessages.FILE_TOO_LARGE,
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
