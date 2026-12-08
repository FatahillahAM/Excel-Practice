---
title: "Mesin percobaan berbatas waktu"
ticket: 2
status: built
---

## Intent

Mesin percobaan untuk Ujian Akhir: satu item final dengan batas 60 menit yang ditegakkan server (R3) dan jatah hint 0 (R4). Story ini hanya mesinnya (deadline, penutupan `open → closed`, tolak kiriman terlambat, hitung mundur di layar). Konten ujian (7.4), timer VBA template v2 (7.3), dan penghitung 5 lolos (7.5) tidak termasuk. Ujian Akhir tetap Under Construction sampai 7.4; mesin diuji lewat item uji di Preview.

## Pola yang sudah ada (dipakai, tidak diubah)

- `item_id` `'UA'` sudah diizinkan check di `20261102000001_attempts.sql`; status `closed` sudah ada di check, di `lifecycle.ts` (`open: { time_limit: "closed" }`), dan di fence `attempts_status_ad5` (edge `open → closed`).
- AD-6 langkah (5): `closed` → `ATTEMPT_CLOSED` sudah ada di `submit()`. AD-7: hanya `graded` masuk progress, jadi `closed` otomatis tidak menambah streak/rekor.
- `FINAL_EXAM_NAME`, Level Node bendera, Exam Status Line (`exam-status.tsx`, `exam-time.ts` dengan anchor detik dari server, AD-8).

## Keputusan desain

- **Item id `UA`**, satu item (tanpa P1–P5/T). Registry: entri `final-exam` terpisah dari `levels` di `src/content/levels/index.ts` (bukan Level 10), dengan `timeLimitS: 3600`, `hintQuota: 0`, `underConstruction: true` sampai 7.4. Snapshot attempt menyimpan `timeLimitS` dan `hintQuota: 0`.
- **Deadline disimpan di DB saat Start**: kolom `attempts.deadline_at timestamptz`, diisi trigger insert `started_at + interval '60 minutes'` untuk `item_id = 'UA'` (jam DB, AD-8; app tidak mengirim nilai). Check: `deadline_at is not null` ⇔ `item_id = 'UA'`.
- **Toleransi (grace) 30 detik** untuk kiriman macro: spike mengukur Finish otomatis tertunda s.d. 9 s (edit mode) / 7 s (dialog), ditambah waktu simpan + upload HTTP. Kiriman dengan jam server ≤ `deadline_at + 30 s` diterima dan dinilai apa adanya, sesudahnya ditolak. Konstanta `FINAL_EXAM_GRACE_S = 30` di core dan sama di DB (lihat **[Keputusan user 1]**).
- **Penutupan tanpa cron (lazy close)**: fungsi core `isPastDeadline(attempt, now)` + use case `closeIfExpired(attemptId)` yang memanggil RPC `close_expired_attempt(id)` (security definer, service role saja, `for update`, `open → closed` hanya bila `now() > deadline_at + grace`). Dipanggil di: status route (polling), `submit()` sebelum langkah (5), Start (sebelum cek satu-attempt-terbuka, agar index unik tidak memblokir), `open-attempt.ts` (Dashboard/Attempt Card), Abandon. Derivasi progress (7.5) memperlakukan `open` yang lewat deadline sama dengan `closed`, jadi tidak perlu job terjadwal agar hasil benar. Tanpa cron di 7.2 (lihat **[Keputusan user 2]**).
- **Kiriman terlambat**: urutan AD-6 tetap; di langkah (5) attempt `open` yang lewat deadline+grace ditutup dulu lalu ditolak. Kode baru `TIME_LIMIT_PASSED` (bukan `ATTEMPT_CLOSED`) supaya web dan VBA bisa bilang "waktu habis"; berlaku juga untuk attempt yang sudah `closed` karena waktu. Menambah kode = naik `WHE_TemplateVersion` (AD-6) → v2 di 7.3 memetakan kode ini; v1 menampilkan pesan generik. Hasil tercatat: `status = 'closed'`, `result` null, `received_at` null; 7.5 menghitungnya tidak lolos (reset penghitung). File terlambat tidak disimpan.
- **Kiriman tepat waktu, dinilai setelah deadline**: `received` lalu `graded` seperti biasa; durasi = `received_at − started_at` (≤ 60:30).
- **Hint**: `hintQuota 0` di snapshot; fence `reveal_hint` sudah menolak di atas quota. `HintPanel` tidak dirender bila quota 0 (sudah ditangani `exam-status.tsx`), cukup dites.
- **Hitung mundur**: status route mengembalikan `remainingS = max(0, deadline_at + 0 − now())` (tanpa grace; grace tidak ditampilkan). Exam Status Line memakai `remainingAt(base, anchorMs, nowMs)` baru di `exam-time.ts` (pola anchor sama dengan `elapsedAt`), label "Time left mm:ss"; `aria-live` hanya di 10, 5, 1 menit (EXPERIENCE.md › Exam Timer). Di 0: dropzone upload nonaktif, teks "Waktu habis, kirim lewat Finish sedang diproses", polling lanjut sampai `received`/`closed`. Layar `closed`: pesan "Waktu habis, percobaan dihitung tidak lolos" + tombol ke Dashboard.
- **Deadline ke template**: 7.2 sudah menulis custom property `WHE_DeadlineUtc` (ISO 8601 UTC, dari `deadline_at` hasil insert) di `adapters/workbook/generate.ts` untuk attempt `UA`; v1 mengabaikannya. 7.3 tinggal mengganti VBA (lihat **[Keputusan user 3]**).

## Desain per file

- `supabase/migrations/2026121X000001_attempts_deadline.sql`: kolom `deadline_at` + grant select ke `authenticated`; trigger insert pengisi deadline; check UA ⇔ deadline; fungsi `close_expired_attempt(uuid)` (revoke dari public/authenticated); fence tambahan di trigger status: `open → received` ditolak (23514) bila `now() > deadline_at + interval '30 seconds'`, `open → closed` hanya bila lewat deadline+grace dan hanya untuk UA.
- `src/core/services/attempts/deadline.ts` (baru): `FINAL_EXAM_GRACE_S`, `isPastDeadline`, `remainingSeconds`; ekspor dari `index.ts`.
- `src/core/submission/rejection-codes.ts`, `submit.ts`: kode `TIME_LIMIT_PASSED`, port `closeIfExpired` sebelum langkah (5).
- `src/adapters/supabase/attempts.ts`: kolom `deadline_at`, RPC close. `src/adapters/workbook/generate.ts`: `WHE_DeadlineUtc`.
- `src/content/levels/index.ts` (+ tipe `LevelModule` bila perlu): entri final exam `UA`, `timeLimitS`, `hintQuota 0`, Under Construction.
- `src/app/(app)/levels/start-actions.ts`: lazy close sebelum Start; snapshot memuat `timeLimitS`.
- `src/app/api/attempts/[attemptId]/status/route.ts`: lazy close + `remainingS`/`deadlineAt`.
- `src/app/(app)/exam/[attemptId]/exam-status.tsx`, `exam-time.ts`, `upload-dropzone.tsx`: hitung mundur, nonaktif di 0, layar `closed`. Pesan EXPERIENCE.md untuk `TIME_LIMIT_PASSED`.

## Migrasi

Dev dulu (Supabase dev, `supabase db push` / MCP `apply_migration`), jalankan tes kontrak terhadap dev, cek Preview; prod setelah PR di-merge, lalu cek kolom dan fence di prod. Migrasi lama tidak diedit.

## Tes

- Unit: `deadline.test.ts` (batas tepat deadline, +30 s, +31 s), `lifecycle.test.ts` (`time_limit` hanya dari `open`), `submit` (tepat waktu diterima, terlambat → `TIME_LIMIT_PASSED` dan attempt `closed`, `closed` → kode sama), `exam-time.test.ts` (`remainingAt` tidak negatif, jam mundur).
- Route: status (lazy close, `remainingS`), macro/upload (terlambat ditolak, parity kode di kedua channel), Start (attempt UA kedaluwarsa tidak memblokir Start baru).
- DOM: Exam Status Line hitung mundur, pengumuman 10/5/1, dropzone nonaktif di 0, tanpa HintPanel, layar `closed`.
- Kontrak DB (`supabase/tests/contract.db.test.ts`): deadline diisi trigger dan tidak bisa ditulis app; check UA ⇔ deadline; `open → received` lewat deadline+grace ditolak 23514; `close_expired_attempt` menolak sebelum deadline, tidak bisa dipanggil `authenticated`; `reveal_hint` UA ditolak (quota 0).
- Workbook: `generate.test.ts` memeriksa `WHE_DeadlineUtc` hanya untuk UA.

## Done when

1. Start UA menyimpan `deadline_at = started_at + 60 menit` (jam DB) dan file berisi `WHE_DeadlineUtc`.
2. Layar percobaan menampilkan sisa waktu dari server; di 0 upload nonaktif.
3. Kiriman ≤ deadline+30 s diterima dan dinilai; sesudahnya ditolak `TIME_LIMIT_PASSED` di macro dan upload, attempt `closed` tanpa result.
4. Attempt yang lewat deadline tertutup saat dibaca (status, Dashboard, Start) tanpa cron.
5. Hint UA ditolak DB dan tidak tampil di UI.
6. Tes unit, route, DOM, kontrak hijau; migrasi di dev lalu prod; dicek di Preview dengan item uji (batas waktu diperpendek lewat env khusus Preview, bukan di Production).

## Keputusan user (maks 3)

1. **Toleransi kiriman macro**: rekomendasi **30 s** (spike ≤ 9 s + simpan/upload; cukup longgar untuk PC kantor lambat, cukup ketat agar tidak jadi waktu tambahan). Alternatif 15 s atau 60 s.
2. **Penutupan**: rekomendasi **lazy close saja, tanpa cron**; progress (7.5) memperlakukan `open` lewat deadline sebagai `closed`. Alternatif: tambah Vercel Cron / `pg_cron` tiap 5 menit agar baris DB rapi walau user tidak membuka app (tidak mengubah hasil).
3. **Kode tolak terlambat + `WHE_DeadlineUtc` di 7.2**: rekomendasi **kode baru `TIME_LIMIT_PASSED`** dan menulis `WHE_DeadlineUtc` sudah di 7.2 (v1 mengabaikan; 7.3 hanya VBA). Alternatif: pakai `ATTEMPT_CLOSED` yang ada (tanpa bump versi, pesan kurang jelas) dan menunda property ke 7.3.

**Diputuskan user (2026-12-08): ketiga rekomendasi disetujui.**

1. Grace **30 s** (`FINAL_EXAM_GRACE_S = 30`; DB `interval '30 seconds'`).
2. **Tanpa cron**: lazy close di status route, `submit()`, Start (saat index satu-attempt menolak), Dashboard (`open-attempt.ts`), Abandon; 7.5 memperlakukan `open` lewat deadline sebagai `closed`.
3. **Kode baru `TIME_LIMIT_PASSED`** (rejection-codes, `uploadMessages`, `macroMessages`, EXPERIENCE.md) dan Start menulis **`WHE_DeadlineUtc`** (ISO UTC) untuk attempt `UA`.

Catatan implementasi:
- Template v1 (`exam.v1.xlsm`, `modFinish.bas`) **tidak diubah**: v1 sudah dirilis dan sidik jarinya dipin. `modfinish-source.test.ts` mengecualikan kode/teks pasca-v1 (`AFTER_V1 = {TIME_LIMIT_PASSED}`); v1 menampilkan `sendFailed` untuk kode ini (lalu upload web menampilkan pesan `TIME_LIMIT_PASSED`). **Template v2 di 7.3 membawa sisi VBA**: `Case "TIME_LIMIT_PASSED"` + teks `macroMessages.TIME_LIMIT_PASSED`, timer dari `WHE_DeadlineUtc`, lalu `AFTER_V1` dikosongkan.
- `custom.xml` v1 tidak punya `WHE_DeadlineUtc`: `patchTemplate` mendapat `addProperties` yang menambahkan property Text baru tanpa menyentuh `vbaProject.bin`. Karena deadline baru diketahui setelah insert, Start membuat ulang workbook (token sama) untuk attempt yang punya `deadline_at`; gagal → baris dihapus (kompensasi yang sama).
- Batas waktu Preview: trigger membaca `app_meta.final_exam_time_limit_s` (bila ada, bilangan bulat positif) — hanya diisi di project dev; prod tidak punya baris itu (60 menit).
- Fence: `open → received` lewat deadline+grace ditolak 23514 constraint `attempts_deadline`; `open → closed` hanya untuk attempt ber-deadline yang lewat deadline+grace (juga untuk superuser). Tes kontrak lama yang memakai `closed` kini membuat attempt `UA` kedaluwarsa dulu (`expire()`).

## Review Triage Log
