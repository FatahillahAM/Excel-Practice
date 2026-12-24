---
title: "Template v2 dengan timer Finish otomatis"
ticket: 3
status: built
---

## Intent

Template `exam.v2.xlsm` = v1 + timer VBA dari spike 7.1: membaca `WHE_DeadlineUtc` (ditulis Start sejak 7.2), menampilkan "Sisa waktu m:ss" di status bar, dan di deadline menjalankan Finish otomatis (simpan, kirim, tutup). `modFinish` v2 memetakan `TIME_LIMIT_PASSED`. v1 tetap dirilis dan tidak disentuh.

## Keputusan desain

- **Satu template untuk semua item**: begitu `exam.v2.xlsm` + sidik jarinya terdaftar, `CURRENT_TEMPLATE_VERSION = 2` untuk Level 1–9 dan UA. Timer diam bila `WHE_DeadlineUtc` = `TEMPLATE`/kosong/bukan ISO UTC. Sampai file ada, semua tetap v1 (tes menjaga: file v2 tanpa entri registry → gagal).
- **`FinishAuto(ByVal fromTimer As Boolean)`** di `modFinish` (argumen menyembunyikannya dari Alt+F8/Assign Macro). Diterima → tutup tanpa MsgBox. Ditolak/gagal → MsgBox seperti Finish, workbook tetap terbuka (upload web masih bisa sampai deadline + 30 s). Timer memanggilnya sekali (`finishStarted`); file yang dibuka setelah deadline langsung FinishAuto.
- **Sidik jari v2 mem-pin `modFinish`, `modTimer`, `ThisWorkbook`** (AD-4: modul lain tetap harus kosong). Sumber v1 dibekukan di `assets/templates/vba/v1/modFinish.bas` karena golden `vba.test.ts` mengikat `exam.v1.xlsm` ke sumbernya; `vba/modFinish.bas` kini sumber v2. Golden v2 aktif otomatis saat entri 2 ada.
- **`ThisWorkbook.txt`**: `Workbook_Open` + `Workbook_Activate` → `StartTimer` (idempoten; Activate memulihkan timer setelah Close dibatalkan), `Workbook_BeforeClose` → `StopTimer` (batalkan OnTime).
- **`WHE_DeadlineUtc` = `TEMPLATE`** di custom property v2: `patchTemplate` `addProperties` sudah menulis di tempat bila property ada (dites), jadi kode generate tidak berubah.
- **AFTER_V1 dihapus**: `modfinish-source.test.ts` kini menuntut semua `macroMessages` dan kode tolak ada di `.bas` v2.
- **Cek laptop tanpa UA**: file Practice biasa dengan `WHE_DeadlineUtc` diisi tangan (property tidak masuk sidik jari). Flag Preview untuk Start UA tidak diimplementasikan (butuh item/generator/penilai UA = 7.4).

## File

- `assets/templates/vba/modFinish.bas` (v2), `vba/v1/modFinish.bas` (beku), `vba/modTimer.bas`, `vba/ThisWorkbook.txt`, `assets/templates/README.md` (prosedur v2 + cek laptop).
- `src/adapters/workbook/templates.ts` (catatan v2), `src/messages/id.ts` (komentar).
- Tes: `modfinish-source.test.ts`, `modtimer-source.test.ts` (baru), `vba.test.ts`, `templates.test.ts`, `template-patch.test.ts`, `generate.test.ts`.

## Tes

- Sumber VBA: ASCII/CRLF, `TIME_LIMIT_PASSED` → teks `macroMessages`, FinishAuto hanya melewati MsgBox sukses, timer ≤15 s, baca `WHE_DeadlineUtc`, StopTimer membatalkan OnTime, ejaan identifier konsisten lintas modul (VBE me-recase).
- Registry: file v2 ⇔ entri 2 ⇔ `CURRENT_TEMPLATE_VERSION = 2`; v2 pin tiga modul; `custom.xml` v2 punya empat property `TEMPLATE`; golden v2 modul = sumber repo.
- Patch: `addProperties` property yang sudah ada ditulis di tempat.

## Langkah user

1. Buat `exam.v2.xlsm` di Excel 2021 sesuai README › Membuat `exam.v2.xlsm`, unggah ke `assets/templates/`.
2. Agent: daftarkan sidik jari, `CURRENT_TEMPLATE_VERSION = 2`, jalankan tes.
3. Cek laptop di Preview (README langkah 7): Finish otomatis tepat waktu dan diterima; offline → pesan, workbook terbuka.

## Done when

1. `exam.v2.xlsm` terdaftar dengan pin `modFinish`/`modTimer`/`ThisWorkbook`, menjadi template saat ini; v1 byte-identik.
2. File v2 dengan deadline: status bar hitung mundur, di deadline terkirim dan tertutup tanpa klik; tanpa deadline tidak ada timer.
3. Kiriman setelah deadline + 30 s menampilkan teks `TIME_LIMIT_PASSED` di Excel (diuji penuh di 7.4).
4. Typecheck, lint, vitest hijau.

## Keputusan user (2026-12-08)

- Setelah v2 terdaftar, semua item (L1–L9 dan UA) memakai v2.
- Finish otomatis yang gagal kirim menampilkan pesan dan workbook tetap terbuka.
- Uji laptop timer di Preview memakai file Practice dengan WHE_DeadlineUtc diisi manual; uji TIME_LIMIT_PASSED penuh menunggu 7.4.

## Hasil laptop check (24 Des 2026, Preview, Excel 2021)

- File L01-P1 (template_version 2), `WHE_DeadlineUtc` diisi manual = 15:56:54 UTC.
- Status bar menampilkan "Sisa waktu" dan menghitung mundur; Finish berjalan sendiri saat waktu habis (file tersimpan 15:56:54 UTC).
- Dev DB: attempt `ca69b586…` status `graded`, skor 0 (soal sengaja tidak dikerjakan): kiriman Finish otomatis diterima.
- File Practice berisi `WHE_DeadlineUtc = TEMPLATE` (sesuai desain: hanya Ujian Akhir yang diberi deadline ISO saat Start; timer diam tanpa ISO).
- Penolakan `TIME_LIMIT_PASSED` di Excel diuji di 7.4 saat UA bisa di-Start.
