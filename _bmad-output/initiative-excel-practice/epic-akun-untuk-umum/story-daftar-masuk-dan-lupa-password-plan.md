---
title: "Daftar, masuk, dan lupa password"
ticket: 1
status: built
---

# Daftar, masuk, dan lupa password (11.1)

Rencana dan teks utama disetujui user 2026-12-30 ("Setuju, build 11.1"). Semua teks lain dan versi Inggris disetujui sesudah melihat tangkapan layar ("Setuju, buka PR 11.1").

## Yang dibangun

- `/login` satu kartu dengan langkah: Masuk, Daftar, Kode, Lupa password, Password baru. Tombol Google di Masuk dan Daftar.
- `src/app/login/login-fields.ts`: aturan isian, dipakai form dan Server Action. `actions.ts`: satu Server Action `submitLogin` yang memeriksa ulang semua isian.
- `src/adapters/supabase/password-auth.ts`: daftar, verifikasi, kirim ulang, masuk, minta reset, reset. `finishSignIn` di `auth.ts` dipakai bersama Google (profil dibuat dengan zona waktu browser).
- `use-turnstile.ts`: Turnstile bila `NEXT_PUBLIC_TURNSTILE_SITE_KEY` diisi; tanpa itu form tetap jalan.
- `ALLOWED_EMAIL` tidak lagi menyaring login, hanya menandai pemilik (El Zavier).
- Batas 40 percobaan baru per akun per hari menurut zona waktu akun (`start-actions.ts`), termasuk UA. Tanpa migrasi.

## Keputusan

- Sesudah kode benar, password dan nama yang baru diketik menggantikan yang tersimpan dan sesi lain ditutup. Orang lain yang lebih dulu mendaftarkan email itu tidak bisa ikut masuk.
- Email yang sudah terdaftar mendapat jawaban yang sama dengan email baru.
- Kalau "Confirm email" mati di Supabase, sesi ditolak: email belum terbukti milik pendaftar.
- Pendaftaran tetap tertutup sampai hook dimatikan di 11.3; sampai saat itu halaman berkata pendaftaran sedang ditutup.

## Untuk 11.3

- Langkah dashboard ada di `supabase/README.md` (Before opening sign-up). Batas per IP Supabase dipakai bersama semua pengunjung karena panggilan datang dari server aplikasi.

## Verifikasi

- tsc, lint, vitest penuh lulus. Semua alur dibuka lewat `next start` dengan Supabase tiruan: 360 px dan 1280 px, dua bahasa, terang dan gelap.
- Turnstile dan email sungguhan belum diuji (menunggu setelan 11.3).
