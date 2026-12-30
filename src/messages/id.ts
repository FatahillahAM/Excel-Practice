/**
 * Every app text in Indonesian (Consistency Conventions › Copy; 9.9): the
 * language a device starts in. `en.ts` has the same shape (`Messages`), so a
 * text without its pair does not compile. Components read them with
 * `useMessages()` / `getMessages()` (`#messages`); the UI maps codes to these
 * and never shows server text. Learning content (Materi, questions, hints,
 * Tips, reasons) is not here and stays Indonesian; the Excel macro's texts are
 * in `macro.ts`.
 */

/** A run of text, or a key / menu path shown in `Kbd` (menus verbatim, as in Windows, browser and Excel English). */
export type TextPart = string | { kbd: string };

const duration = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)}j ${minutes % 60}m` : `${minutes}m`);
const practice = (number: number) => `Latihan ${number}`;
const testOf = (level: number) => `Tes Level ${level}`;
const FINAL_EXAM = "Ujian Akhir";
const NETWORK = "Koneksi lagi bermasalah. Coba lagi sebentar, ya.";
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh"];

const passRule = (minutes: number) => `Lolos = skor 90 ke atas, tanpa petunjuk, dalam ${minutes} menit.`;

export const id = {
  /** For `Intl` dates. */
  locale: "id-ID",

  common: {
    tryAgain: "Coba lagi",
    loadFailed: "Datanya belum kemuat. Coba lagi, ya.",
    clearFilters: "Hapus filter",
    filterByLevel: "Filter per level",
    all: "Semua",
    goToDashboard: "Ke Beranda",
    backToDashboard: "Kembali ke Beranda",
    shortcuts: "Pintasan",
    google: "Akun Google",
    emailAccount: "Akun email",
    today: "Hari ini",
    yesterday: "Kemarin",
    /** Whole minutes: "5j 20m", "40m". */
    duration,
  },

  /** What a level's items are called. */
  item: {
    practice,
    test: "Tes",
    testOf,
    /** An item by its kind: "Latihan 4", "Tes". */
    of: (item: { kind: string; number: number }) => (item.kind === "test" ? "Tes" : practice(item.number)),
    /** The level's name; the Indonesian one is the content's. */
    levelName: (name: string) => name,
  },

  nav: {
    dashboard: "Beranda",
    levels: "Peta Level",
    materi: "Materi",
    history: "Riwayat",
    records: "Rekor",
    tips: "Tips & Trik",
    setup: "Panduan Setup",
    settings: "Pengaturan",
    menu: "Menu",
    general: "Umum",
    sidebar: "Bilah samping",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
    account: (name: string) => `Menu akun, ${name}`,
    levelsPassed: "Level lulus",
    levelsPassedOf: (passed: number, total: number) => `${passed} dari ${total} level lulus`,
  },

  /** The 404 page (9.8). */
  notFound: {
    title: "Halaman tidak ditemukan",
    body: "Alamatnya salah, atau halamannya sudah tidak ada.",
    toDashboard: "Ke Beranda",
  },

  login: {
    title: "Masuk",
    intro: "Masuk untuk lanjut latihan.",
    google: "Masuk dengan Google",
    accountDeleted: "Akunmu sudah dihapus.",
    connecting: "Menghubungkan…",
    or: "atau",
    submit: "Masuk",
    working: "Sebentar…",
    name: "Nama",
    email: "Email",
    password: "Password",
    showPassword: "Tampilkan password",
    forgot: "Lupa password?",
    noAccount: "Belum punya akun?",
    haveAccount: "Sudah punya akun?",
    signUp: { title: "Buat akun", submit: "Daftar", google: "Daftar dengan Google", passwordHint: "Minimal 8 karakter" },
    confirm: {
      title: "Cek emailmu",
      body: (email: string) => `Kalau ${email} bisa didaftarkan, kami mengirim kode 6 angka ke sana. Sudah pernah daftar? Masuk saja.`,
      code: "Kode 6 angka",
      submit: "Verifikasi",
      resend: "Kirim ulang kode",
      resendIn: (seconds: number) => `Kirim ulang kode (${seconds} detik)`,
      resent: "Permintaan kode baru sudah dikirim.",
    },
    reset: {
      title: "Lupa password",
      body: "Masukkan emailmu. Kami kirim kode untuk membuat password baru.",
      submit: "Kirim kode",
      codeBody: (email: string) => `Kalau ${email} terdaftar, kami mengirim kode 6 angka ke sana. Masukkan kodenya dan password barumu.`,
      newPassword: "Password baru",
      save: "Simpan password",
      back: "Kembali ke Masuk",
    },
    /** The Google popup, for a moment before it closes. */
    signingIn: "Sedang masuk…",
    /** Inline error slot (EXPERIENCE.md › Message set, Login rows). */
    errors: {
      closed: "Pendaftaran akun baru sedang ditutup. Kalau sudah punya akun, masuk saja, ya.",
      credentials: "Email atau password salah.",
      code: "Kode salah atau sudah kedaluwarsa.",
      codeLength: "Isi kode 6 angka dari email.",
      name: "Isi namamu dulu, ya.",
      email: "Alamat email belum benar.",
      passwordShort: "Password minimal 8 karakter.",
      passwordLong: "Password terlalu panjang. Paling banyak 72 karakter, ya.",
      passwordRefused: "Password ini terlalu mudah ditebak. Minta kode baru, lalu pakai password lain, ya.",
      captcha: "Pemeriksaan keamanan gagal. Muat ulang halaman ini, lalu coba lagi, ya.",
      tooMany: "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi, ya.",
      popupBlocked: "Pop-up login diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi, ya.",
      network: NETWORK,
    },
  },

  theme: { label: "Tema", light: "Terang", dark: "Gelap" },

  /** Settings (9.7, mockup `refresh/pages.html`; Language 9.9). */
  settings: {
    appearance: "Tampilan",
    appearanceIntro: "Tema disimpan di perangkat ini.",
    language: "Bahasa",
    languageIntro: "Bahasa menu, tombol, dan pesan. Materi dan soal masih berbahasa Indonesia.",
    motion: "Gerakan",
    motionIntro: "Animasi Peta Level, panel, dan kartu.",
    reduceMotion: "Kurangi gerakan",
    motionDevice: "Animasi juga mati kalau perangkatmu meminta gerakan dikurangi.",
    motionExample: "Contoh: node aktif berdenyut pelan. Saat Kurangi gerakan nyala, cuma satu cincin diam.",
    streakIntro: "Hari berganti jam 00:00 di zona waktu ini.",
    zone: "Zona waktu",
    zoneSet: "Diatur saat pertama kali login.",
    zoneMissing: "Belum diatur",
    freezes: "Jeda",
    freezesNew: "Jatah baru tiap Senin.",
    freezesLeft: (left: number, quota: number) => `${left} dari ${quota} tersisa`,
    account: "Akun",
    accountIntro: "Progres, hari beruntun, dan rekor tersimpan di akunmu.",
    signedInAs: (name: string) => `Masuk sebagai ${name}`,
    logoutNote: "Keluar dari perangkat ini saja.",
    saved: "Tersimpan di perangkat ini.",
    saveFailed: "Pengaturan belum tersimpan. Coba lagi, ya.",
  },

  /** Log out, and its dialog (9.7). */
  logout: {
    action: "Keluar",
    title: "Keluar?",
    body: "Kamu akan keluar dari perangkat ini. Progres, hari beruntun, dan rekor tetap aman di akunmu.",
    cancel: "Batal",
    pending: "Sedang keluar…",
  },

  /** Settings' Delete account and its dialog (11.2). */
  deleteAccount: {
    action: "Hapus akun",
    note: "Progres, riwayat, dan file latihanmu ikut terhapus.",
    title: "Hapus akun ini?",
    body: "Semua progres, hari beruntun, rekor, riwayat, dan file latihan akan dihapus permanen. Ini tidak bisa dibatalkan.",
    /** Typed to confirm, in capitals; `typeWord` names it. */
    word: "HAPUS",
    typeWord: "Ketik HAPUS untuk melanjutkan",
    confirm: "Hapus permanen",
    pending: "Menghapus…",
    failed: "Akun belum terhapus. Coba lagi, ya.",
  },

  /** The public Privacy page (11.2). Keep it true: change it with what the app stores and which services it uses. */
  privacy: {
    title: "Privasi",
    back: "Kembali",
    since: "Berlaku sejak 30 Desember 2026.",
    sections: [
      {
        title: "Data yang disimpan",
        body: [
          "Nama dan email.",
          "Password, dalam bentuk teracak yang tidak bisa kami baca (hanya akun email).",
          "Zona waktu.",
          "Jawaban, nilai, waktu, dan hint tiap percobaan, serta file Excel yang kamu kirim.",
        ],
      },
      { title: "Untuk apa", body: "Hanya untuk masuk ke akunmu, menilai latihan, dan menampilkan progresmu. Tidak ada iklan, tidak ada pelacak, dan datamu tidak dijual." },
      { title: "Siapa yang bisa melihat", body: "Pengguna lain tidak bisa melihat datamu. Pengelola aplikasi bisa mengakses database untuk memperbaiki masalah." },
      {
        title: "Layanan yang dipakai",
        body: [
          "Supabase: akun, database, dan file.",
          "Vercel: server web.",
          "Google: masuk dengan Google dan pengiriman email kode.",
          "Cloudflare: pemeriksaan anti-bot di halaman login.",
        ],
      },
      { title: "Cookie", body: "Dipakai supaya kamu tetap masuk dan untuk menyimpan pilihan tema dan bahasa." },
      { title: "Menghapus data", body: "Buka Pengaturan › Hapus akun. Akun dan semua datanya langsung dihapus permanen." },
    ] as { title: string; body: string | string[] }[],
    contact: { title: "Kontak", body: "Ada pertanyaan soal data? Tulis ke" },
  },

  /** The Dashboard (9.4): the line under the title and the cards. */
  dashboard: {
    /** The greeting for the hour. */
    greeting: (hour: number): string => (hour < 4 ? "Masih begadang" : hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam"),
    /** "pagi ini" … "malam ini", for `line`. */
    dayPart: (hour: number): string => (hour < 11 ? "pagi ini" : hour < 15 ? "siang ini" : hour < 18 ? "sore ini" : "malam ini"),
    localTime: "Waktu setempat",
    zoneTitle: "Zona waktu hari beruntun (Pengaturan)",
    line: {
      /** No graded attempt yet. */
      welcome: (part: string) => `Selamat datang! Satu latihan ${part} cukup buat mulai hari beruntun.`,
      keepStreak: (part: string, days: number) => `Satu latihan ${part} cukup buat jaga ${days} hari beruntunmu.`,
      startAgain: (part: string) => `Satu latihan ${part} cukup buat mulai hari beruntun lagi.`,
      frozen: "Hari ini pakai jeda, jadi hari beruntunmu tetap aman.",
      /** `next`: "Latihan 4" or "Tes". */
      done: (next: string | null) => `Mantap, hari beruntunmu aman hari ini.${next === null ? "" : ` Mau lanjut ${next}?`}`,
      finalExam: "Semua level sudah lulus. Tinggal kejar 5 kali lolos Ujian Akhir berturut-turut.",
    },
    continue: "Lanjut belajar",
    openMap: "Buka Peta Level",
    /** Practices still to do before the Test. */
    practicesToGo: (toGo: number, level: number) => `Tinggal ${toGo} latihan lagi, lalu ${testOf(level)} terbuka.`,
    practicesAhead: (count: number, level: number) => `Ada ${count} latihan di level ini, lalu ${testOf(level)} terbuka.`,
    /** The Test is ready. `opens`: the next level, or `null` for the Ujian Akhir. */
    testReady: (level: number, opens: number | null) => `Semua latihan selesai. Lulus ${testOf(level)} untuk buka ${opens === null ? FINAL_EXAM : `Level ${opens}`}.`,
    testFailed: (level: number, passScore: number) => `${testOf(level)} belum lulus, butuh skor ${passScore}. Coba lagi, ya.`,
    /** The Ujian Akhir's rule, and the passes in a row so far. */
    finalExamRule: (minutes: number, passes: number) => `${passRule(minutes)}${passes > 0 ? ` Sudah ${passes} kali lolos berturut-turut.` : ""}`,
    finalExamGoal: "Lulus setelah 5 kali lolos berturut-turut.",
    finalExamToGo: (toGo: number) => `${toGo} kali lolos lagi berturut-turut untuk Lulus.`,
    progress: "Progres per level",
    inProgress: (level: number) => `Level ${level} sedang berjalan`,
    finalExamOpen: "Ujian Akhir terbuka",
    testDone: "Tes ✓",
    levelsLabel: "Level",
    average: "Skor rata-rata",
    noneGraded: "Belum ada percobaan yang dinilai",
    lastGraded: (count: number) => (count === 1 ? "Percobaan terakhir yang dinilai" : `${count} percobaan terakhir yang dinilai`),
    compared: "dibanding 10 percobaan sebelumnya",
    done: "Latihan selesai",
    doneParts: { practices: (count: number) => `${count} latihan`, tests: (count: number) => `${count} Tes`, finalExams: (count: number) => `${count} Ujian Akhir` },
    allTime: "Total",
    time: "Waktu latihan",
    timePerDay: "Waktu latihan per hari",
    /** After "+3", and as a line of its own. */
    last7Days: "7 hari terakhir",
    last7DaysLine: "7 hari terakhir",
    tipOfTheDay: "Tips hari ini",
    /** Where a Tip is from: "Level 6 · Latihan 3" or "Ujian Akhir". */
    tipFrom: (source: string) => `Dari ${source}`,
    anotherTip: "Tips lain",
    allTips: "Semua Tips",
    noTips: "Belum ada Tips. Selesaikan latihan pertamamu dulu, ya.",
  },

  /** The attempt in progress on the Dashboard, and its Abandon dialog. */
  attempt: {
    inProgress: "Percobaan sedang berjalan",
    resume: "Lanjutkan",
    sinceStart: "sejak mulai",
    abandon: "Batalkan",
    abandonTitle: "Batalkan percobaan ini?",
    abandonBody: "Percobaan ini dibatalkan dan nggak dinilai. File-nya nggak bisa dikirim lagi, ya.",
    abandonCancel: "Kembali",
    abandonConfirm: "Ya, batalkan",
    abandoning: "Membatalkan…",
    abandonFailed: "Percobaannya belum bisa dibatalkan. Coba lagi, ya.",
  },

  /** The streak card, the header's Streak Chip and Use freeze (4.2, 9.4). */
  streak: {
    title: "Hari beruntun",
    /** After the count's own numeral. */
    unit: "hari beruntun",
    count: (count: number) => `${count} hari beruntun`,
    days: (count: number) => `${count} hari`,
    weekdays: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
    dayStatus: { done: "latihan", frozen: "jeda", missed: "terlewat", pending: "belum", future: "akan datang" },
    today: { safe: "Hari ini sudah", frozen: "Hari ini jeda", at_risk: "Hari ini belum", zero: "Hari ini belum" },
    /** Until the day ends, in whole minutes. */
    timeLeft: (minutes: number) => `sisa ${Math.floor(minutes / 60)}j ${minutes % 60}m`,
    openDetails: (count: number, today: string) => `${count} hari beruntun. ${today}. Buka rinciannya`,
    closeDetails: "Tutup rincian hari beruntun",
    freezesLeft: (left: number, quota: number) => `${left} dari ${quota} jeda tersisa`,
    useFreeze: "Pakai jeda",
    freezing: "Menyimpan…",
    thisWeek: "Minggu ini",
    last4Weeks: "4 minggu terakhir",
    heat: (practised: number, days: number, frozen: number) => `4 minggu terakhir: latihan di ${practised} dari ${days} hari${frozen > 0 ? `, ${frozen} jeda` : ""}`,
    longest: "Terpanjang",
    daysThisWeek: "Hari latihan minggu ini",
    next: (target: number) => `Target berikutnya · ${target} hari`,
    toGo: (days: number) => `${days} hari lagi`,
    openDashboard: "Buka Beranda",
    /** Why Use freeze is unavailable: this week's 2 freezes are used. */
    quotaUsed: "Jatah jeda minggu ini sudah habis. Jatah baru mulai Senin.",
    /** Use freeze refused: today already has a graded attempt. */
    alreadySafe: "Hari ini sudah aman, nggak perlu jeda.",
    /** Use freeze refused: the day changed (local midnight passed) since the page loaded. */
    dayChanged: "Harinya sudah ganti. Cek hari beruntunmu lagi, ya.",
    /** The day after a reset (EXPERIENCE.md › System message set › Streak restarted). */
    restarted: "Hari beruntun mulai lagi dari 0 — yuk, latihan hari ini.",
    atRisk: "Belum latihan hari ini. Satu latihan cukup buat jaga hari beruntunmu.",
    noStreak: "Belum ada hari beruntun. Satu latihan hari ini cukup buat mulai.",
    /** Streak Chip popover, under the milestone bar. */
    milestone: (toGo: number, target: number) => `${COUNT_WORDS[toGo] ?? toGo} hari lagi tembus ${target} hari. Jangan putus, ya!`,
    freezeFailed: "Jeda belum tersimpan. Coba lagi, ya.",
  },

  /** The Level Map and its panel. */
  levels: {
    intro: "Naik dari Level 1 sampai Ujian Akhir. Klik level untuk lihat latihannya.",
    allPassed: "Semua level lulus",
    path: "Jalur level",
    skipIntro: "Lewati pembuka",
    replayIntro: "Putar pembuka lagi",
    state: { passed: "Lulus", active: "Aktif", locked: "Terkunci", under_construction: "Masih dibangun" },
    sideTrack: "Jalur samping",
    ready: "Siap",
    toGo: (count: number) => `${count} lagi`,
    nextIs: (what: string) => `Berikutnya · ${what}`,
    lulusAgain: "Lulus · coba lagi",
    noneOpen: "Belum ada level yang terbuka.",
    noneSelected: "Belum ada level dipilih",
    noneSelectedHint: "Pilih satu level di peta untuk lihat latihan, skor terbaik, dan rekor waktunya.",
    closePanel: "Tutup panel",
    practices: "Latihan",
    practicesDone: (done: number, total: number) => `${done}/${total} latihan selesai`,
    practicesDoneOf: (done: number, total: number) => `${done} dari ${total} latihan selesai`,
    practiceStatus: { done: "✓ Selesai", next: "Berikutnya", not_started: "Belum dimulai", unavailable: "Belum tersedia" },
    testOpen: "Terbuka",
    testPassed: "✓ Lulus",
    testNotPassed: "Belum lulus",
    testLocked: (practices: number, toGo: number) => `Tes terbuka setelah ${practices} latihan, tinggal ${toGo} lagi.`,
    testUnavailable: "Tes level ini belum siap.",
    /** `level`: the one whose Test opens this. */
    locked: (level: number) => `Lulus ${testOf(level)} untuk membuka.`,
    best: "Terbaik",
    record: "Rekor",
    examTime: (minutes: number) => `${minutes} menit. Sisa waktu tampil di status bar Excel; Finish jalan sendiri saat waktu habis.`,
    examNoHints: "Tanpa petunjuk. 100 poin.",
    examFiles: "Tiga sheet data dipindah dulu ke file sendiri; caranya ada di sheet Instructions.",
  },

  /** Start, and why it is not possible (Level Map, Dashboard, Records). */
  start: {
    practice: (number: number) => `Mulai ${practice(number)}`,
    test: "Mulai Tes",
    testAgain: "Ulangi Tes",
    practiceAgain: "Ulangi latihan",
    finalExam: "Mulai Ujian Akhir",
    starting: "Memulai…",
    blocked: "Lanjutkan atau batalkan dulu percobaan yang sedang berjalan.",
    unknownAttempt: "Belum bisa mengecek percobaan yang sedang berjalan. Muat ulang halaman ini, ya.",
    goToAttempt: "Ke percobaan itu",
    /** EXPERIENCE.md › Message set "Start on phone": shown instead of Start on a phone. */
    phone: "Latihan dikerjakan di Excel laptop, ya. Buka web ini di laptop untuk mulai.",
    errors: {
      /** No `profiles` row and the browser sent no zone the database accepts. */
      profileMissing: "Zona waktu kamu belum tercatat. Muat ulang halaman ini, lalu coba lagi, ya.",
      /** Generating, storing or recording the attempt failed. */
      startFailed: NETWORK,
      dailyLimit: "Batas 40 percobaan hari ini sudah tercapai. Lanjut besok, ya.",
    },
    /** The Start gate refused the item; `test_locked` shows `levels.testLocked` instead. */
    refused: {
      level_locked: "Level ini belum terbuka. Lulus Tes level sebelumnya dulu, ya.",
      under_construction: "Level ini masih dibangun. Tunggu sebentar lagi, ya.",
      practice_locked: "Selesaikan latihan sebelumnya dulu, ya.",
      unknown_item: "Latihan ini nggak ditemukan. Muat ulang halaman ini, ya.",
    },
  },

  /** Exam in progress (EXPERIENCE.md › Component Patterns › Exam Status Line, Message set). */
  exam: {
    title: "Pengerjaan",
    inProgress: (what: string) => `${what}, sedang berjalan`,
    statusLabel: "Status pengerjaan",
    open: (what: string) => `Excel terbuka — ${what}`,
    received: "File diterima, sedang dinilai…",
    receivedFailed: "File diterima, penilaian gagal.",
    gradedNoDetails: "Percobaan ini dinilai tanpa rincian hasil.",
    abandoned: "Percobaan ini sudah dibatalkan.",
    closed: "Percobaan ini sudah ditutup.",
    timeLeft: "Sisa waktu",
    downloadMissing: "File belum terunduh?",
    downloadAgain: "Unduh lagi",
    finishMissing: "Finish tidak jalan?",
    retrying: "Mencoba lagi…",
    playAnimation: "Putar animasi",
    pauseAnimation: "Hentikan animasi",
    /** Exam Status Line, line 2 while the attempt is open. */
    finishHint: "Klik Finish di file kalau sudah selesai, ya.",
    /** After 15 s in `received` (AD-11). */
    gradingSlow: "Penilaian agak lama, tunggu sebentar ya.",
    /** `grading_failed` (alert, with "Try again"). */
    gradingFailed: "Penilaian gagal. Coba lagi, ya — file kamu aman.",
    retryFailed: NETWORK,
    /** Ujian Akhir (7.2): the time left reached 0 while the attempt is still open. */
    timeUp: "Waktu habis, kirim lewat Finish sedang diproses.",
    closedByTime: "Waktu habis, percobaan dihitung tidak lolos.",
    /** Exam Timer announcements: only at 10, 5 and 1 minutes left. */
    minutesLeft: (minutes: number) => `Sisa waktu ${minutes} menit.`,
  },

  /** Hint group on the exam screen (EXPERIENCE.md › Message set, Hint rows). */
  hint: {
    for: "Petunjuk untuk",
    button: "Petunjuk (−5)",
    /** The button's accessible name. */
    buttonFor: (question: number, left: number) => `Petunjuk untuk Soal ${question}, minus 5 poin, sisa ${left}`,
    left: (left: number) => `sisa ${left}`,
    noneLeft: "Petunjuk habis",
    allShown: (question: number) => `Semua petunjuk untuk Soal ${question} sudah tampil`,
    count: (count: number) => `${count} petunjuk`,
    listLabel: "Petunjuk yang sudah dibuka",
    heading: (number: number, question: number) => `Petunjuk ${number} · Soal ${question}`,
    revealedNotice: (left: number) => `Petunjuk terbuka, sisa ${left}.`,
    refreshedNotice: "Daftar petunjuk diperbarui.",
    /** Finish, upload or Abandon came first. */
    notOpen: "Petunjuk cuma bisa dibuka selama percobaan masih berjalan, ya.",
    failed: NETWORK,
  },

  /** Upload Dropzone. */
  upload: {
    choose: "Upload file (.xlsm)",
    drop: "Lepas untuk upload",
    uploading: "Mengupload…",
    /** One per AD-6 rejection code, the size limit and a failed request (EXPERIENCE.md › Message set). */
    errors: {
      NOT_EXCEL: "Ini bukan file Excel. Pilih file .xlsm dari percobaan ini, ya.",
      IDENTITY_ALTERED: "Identitas file ini rusak atau berubah. Pakai file .xlsm asli dari tombol Mulai dan jangan Save As ke format lain, ya.",
      NOT_THIS_ATTEMPT: "File ini bukan dari percobaan yang sedang berjalan. Upload file yang kamu unduh waktu klik Mulai, ya.",
      ALREADY_GRADED: "File ini sudah dinilai. Hasilnya ada di Riwayat, ya.",
      ATTEMPT_CLOSED: "Percobaan ini sudah ditutup, jadi file-nya nggak bisa dinilai. Mulai percobaan baru, ya.",
      /** Ujian Akhir (7.2): sent after the deadline and its grace. */
      TIME_LIMIT_PASSED: "Waktu habis, jadi file ini nggak bisa dinilai. Percobaan ini dihitung tidak lolos.",
      /** Larger than 4 MiB, refused before sending or by the server's 413. */
      FILE_TOO_LARGE: "File ini terlalu besar (maksimal 4 MB). Pakai file .xlsm asli dari tombol Mulai, ya.",
      failed: NETWORK,
    },
  },

  /** Results (EXPERIENCE.md › Results). */
  results: {
    title: "Hasil",
    practice: (number: number, score: string) => `${practice(number)} — ${score}`,
    testPassed: (score: string) => `Tes lulus — ${score}`,
    testFailed: (score: string, passScore: number) => `Tes belum lulus — ${score}, butuh ${passScore}`,
    /** The end of the levels with content; `next` is `null` for the Ujian Akhir. */
    levelComplete: (level: number, next: number | null, open: boolean) => `Level ${level} selesai — ${next === null ? FINAL_EXAM : `Level ${next}`} ${open ? "sudah terbuka" : "segera hadir"}`,
    correctOf: (total: number) => `dari ${total} benar`,
    time: "waktu",
    newRecord: "Rekor baru",
    noHints: "Tanpa petunjuk",
    hints: (count: number) => `Petunjuk ×${count}`,
    answers: "Jawaban",
    wrongAnswers: "Jawaban salah",
    allCorrect: "Semua benar!",
    correct: "Benar",
    wrong: "Salah",
    /** A question by its number, as the Instructions sheet names it. */
    question: (number: number) => `Soal ${number}`,
    questions: "Soal",
    seeTip: "Lihat tips",
    tipOf: (index: number, count: number) => `Tips ${index} dari ${count}`,
    tips: "Tips",
    /** What a screen reader calls the Tips track and its cards. */
    carousel: "daftar geser",
    slide: "kartu",
    previousTip: "Tips sebelumnya",
    nextTip: "Tips berikutnya",
  },

  /** Ujian Akhir pass counter and Lulus (7.5): Results, the Dashboard, the Level Map. */
  finalExam: {
    name: FINAL_EXAM,
    counter: (passes: number, needed: number) => `${passes}/${needed} lolos berturut-turut`,
    /** The status tag once the counter has reached 5 (permanent). */
    lulusTag: "Lulus",
    rule: (minutes: number) => `${passRule(minutes)} Lulus setelah 5 kali lolos berturut-turut.`,
    /** Once Lulus: it can still be taken. */
    lulusPanel: "Kamu sudah Lulus. Ujian Akhir tetap bisa diulang; tiap percobaan tetap masuk hari beruntun dan rekor.",
    passed: "Lolos! Skor 90 ke atas, tanpa petunjuk, tepat waktu.",
    /** This attempt was the 5th pass in a row for the first time. */
    lulusNow: "Selamat, kamu Lulus Ujian Akhir! 5 kali lolos berturut-turut.",
    notPassed: {
      score: "Belum lolos — butuh skor 90.",
      hints: "Belum lolos — Ujian Akhir harus tanpa petunjuk.",
      time: "Belum lolos — file diterima setelah waktu habis.",
      abandoned: "Belum lolos — percobaan dibatalkan.",
      unreadable: "Belum lolos — hasilnya nggak bisa dibaca.",
    },
    reset: "Penghitung mulai lagi dari 0.",
    lulusKept: "Status Lulus-mu tetap.",
  },

  /** The Materi Sheet (5.7), the Materi page (9.5) and a lesson's own headings (5.8). */
  materi: {
    row: (cards: number) => `Materi · ${cards} kartu`,
    sheetTitle: (item: string) => `Materi ${item}`,
    /** Under the row above Start in the Level panel (9.8). */
    beforeStart: "Bacaan singkat sebelum mulai. Tidak dinilai.",
    helper: "Bacaan singkat sebelum mulai. Tidak dinilai, dan bisa dibuka lagi waktu mengerjakan.",
    close: "Tutup",
    /** A card's link to its full lesson (5.8). */
    readLesson: "Baca materi lengkap",
    intro: "Pelajaran lengkap per topik, dari dasar. Boleh dibaca kapan saja, urut atau lompat.",
    search: "Cari topik",
    topics: (count: number) => `${count} topik`,
    levels: (count: number) => `${count} level`,
    upNext: "Berikutnya",
    reviewToday: "Ulang hari ini",
    read: "Baca",
    /** `before`: "Latihan 4" or "Tes Level 6"; `otherLevel`: the topic's level when it is not the active one. */
    upNextNote: (before: string, otherLevel: number | null) =>
      otherLevel === null ? `Cocok dibaca sebelum ${before}.` : `Topik dari Level ${otherLevel}, cocok dibaca sebelum ${before}.`,
    /** Every level is passed. */
    reviewNote: "Semua level sudah lulus. Ulang satu topik per hari, yuk.",
    noMatch: "Nggak ada topik yang cocok. Coba kata lain, ya.",
    previous: "Sebelumnya",
    next: "Berikutnya",
    otherTopics: "Topik lain",
    example: "Contoh",
    formula: "Rumus",
    result: "Hasil",
    rowNumber: "Baris",
    syntax: "Susunan rumus",
    mistakes: "Kesalahan yang sering terjadi",
    keyboard: "Pintasan keyboard",
    steps: "Langkah",
  },

  /** History (9.6). */
  history: {
    intro: "Semua percobaan yang sudah dinilai, yang terbaru di atas. Klik satu untuk lihat hasil dan Tips-nya.",
    empty: "Belum ada hasil. Mulai latihan dari Beranda, ya.",
    back: "Kembali ke Riwayat",
    graded: (() => "Percobaan dinilai") as (count: number) => string,
    average: "Skor rata-rata",
    perfect: (() => "Skor 100") as (count: number) => string,
    time: "Total waktu latihan",
    last: (count: number) => (count === 1 ? "Percobaan terakhir" : `${count} percobaan terakhir`),
    /** The chart's description. */
    trend: (count: number, low: number, high: number) => `Skor ${count === 1 ? "percobaan terakhir" : `${count} percobaan terakhir`}: ${low === high ? `${count === 1 ? "" : "semuanya "}${low}` : `antara ${low} dan ${high}`}`,
    testAndFinal: "Tes dan Ujian Akhir",
    filter: "Filter percobaan",
    practice: "Latihan",
    noneInFilter: "Belum ada percobaan di filter ini.",
    showAll: "Tampilkan semua percobaan",
    showing: (shown: number, total: number) => `Menampilkan ${shown} dari ${total}`,
    showMore: "Tampilkan lagi",
    passed: "Lulus",
    /** A row's accessible name. */
    rowScore: (score: number) => `skor ${score}/100`,
    rowTime: (time: string) => `waktu ${time}`,
  },

  /** Records (9.5). */
  records: {
    eyebrow: "Rekor pribadi",
    intro: "Waktu tercepat per latihan. Kalahkan rekormu sendiri, nilainya nggak harus 100.",
    empty: "Belum ada rekor. Selesaikan latihan dari Beranda dulu, ya.",
    newest: "Rekor terbaru",
    /** Under the newest record: when, and by how much ("1:12") it beat the item's record before it. */
    newestFaster: (when: string, by: string) => `${when} · lebih cepat ${by} dari sebelumnya`,
    newestFirst: (when: string) => `${when} · rekor pertama`,
    itemsWithRecord: (() => "Latihan dan Tes dengan rekor") as (count: number) => string,
    fastest: "Tercepat (80+)",
    fastestInLevel: "Tercepat di level ini (80+)",
    count: (count: number) => `${count} rekor`,
    finalExamLabel: "Ujian penutup",
    /** The Ujian Akhir card without a record. */
    finalExam: {
      locked: `Belum ada rekor. Ujian Akhir terbuka setelah ${testOf(9)} lulus.`,
      active: "Belum ada rekor. Ujian Akhir sudah terbuka, tinggal dicoba.",
      under_construction: "Belum ada rekor. Ujian Akhir masih dibangun.",
    },
  },

  /** Tips & Tricks (9.5). */
  tips: {
    intro: "Semua Tips dari latihan yang sudah kamu kerjakan, siap dibaca ulang.",
    empty: "Belum ada Tips. Selesaikan latihan dari Beranda dulu, ya.",
    search: "Cari Tips",
    count: (count: number) => `${count} Tips`,
    levels: (count: number) => `${count} level`,
    allLevels: "Semua level",
    filterByShortcut: "Filter per pintasan",
    all: "Semua Tips",
    showMore: "Tampilkan Tips lain",
    more: "Selengkapnya",
    less: "Ringkas",
    /** No card matches. `group`: "Level 3" or "Ujian Akhir"; `null` for all. A search or a shortcut is always set: every level chip has Tips. */
    noMatch: (group: string | null, shortcut: string | null, query: string) => {
      const tips = `Nggak ada Tips${group === null ? "" : ` ${group}`}${shortcut === null ? "" : ` dengan pintasan ${shortcut}`}`;
      const q = query.trim();
      return q === "" ? `${tips}.` : `${tips} yang cocok dengan "${q}".`;
    },
  },

  /** Setup Guide (EXPERIENCE.md › Setup Steps, CAP-16). */
  setup: {
    stillBlocked: "Masih diblokir? Upload muncul di halaman pengerjaan setelah klik Mulai.",
    steps: (folder: string, trustCenterPath: string): { title: string; body: TextPart[] }[] => [
      {
        title: "Buat folder kerja",
        body: [
          "Buka ",
          { kbd: "File Explorer > This PC > Local Disk (C:)" },
          ", klik ",
          { kbd: "New folder" },
          ", beri nama ",
          { kbd: "ExcelPractice" },
          " sampai jadi ",
          { kbd: folder },
          ". Semua file latihan selalu disimpan dan dibuka dari sini.",
        ],
      },
      {
        title: "Simpan unduhan di sana",
        body: [
          "Di Chrome atau Edge, buka ",
          { kbd: "Settings > Downloads > Location > Change" },
          " lalu pilih folder ",
          { kbd: folder },
          ". Atau nyalakan ",
          { kbd: "Ask where to save each file before downloading" },
          " (Chrome) / ",
          { kbd: "Ask me what to do with each download" },
          " (Edge) dan pilih folder itu setiap kali klik Mulai.",
        ],
      },
      {
        title: "Percayai folder itu di Excel",
        body: [
          "Di Excel, buka ",
          { kbd: trustCenterPath },
          ", klik ",
          { kbd: "Browse…" },
          " dan pilih folder ",
          { kbd: folder },
          ", centang ",
          { kbd: "Subfolders of this location are also trusted" },
          ", lalu ",
          { kbd: "OK" },
          ". Cukup sekali. Kalau ada file latihan yang sedang terbuka, tutup lalu buka lagi.",
        ],
      },
      {
        title: "Buka file dari folder itu",
        body: [
          "Buka file ",
          { kbd: ".xlsm" },
          " dari folder ",
          { kbd: folder },
          ", bukan dari bar unduhan browser. Kalau sudah selesai mengerjakan, klik tombol Finish di sheet Instructions (di dalam workbook, bukan di menu Excel).",
        ],
      },
      {
        title: "Buka blokir kalau Excel masih memblokir",
        body: [
          "Kalau masih muncul bar merah “Microsoft has blocked macros…”: tutup Excel, klik kanan file → ",
          { kbd: "Properties > General" },
          ", centang ",
          { kbd: "Unblock" },
          ", klik ",
          { kbd: "OK" },
          ", lalu buka lagi.",
        ],
      },
    ],
  },
};

export type Messages = typeof id;
export type LoginError = keyof Messages["login"]["errors"];
export type StartError = keyof Messages["start"]["errors"];
