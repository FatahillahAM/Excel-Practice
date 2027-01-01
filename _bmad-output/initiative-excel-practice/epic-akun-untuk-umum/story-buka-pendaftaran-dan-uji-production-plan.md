---
title: "Buka pendaftaran dan uji Production"
ticket: 3
status: done
---

# Buka pendaftaran dan uji Production (11.3)

Tanpa kode dan tanpa migrasi, kecuali uji menemukan masalah. Langkah dashboard dikerjakan user; password dan kunci rahasia hanya diisi di dashboard, tidak di repo dan tidak di chat. Pendaftaran tetap tertutup (hook Before User Created) sampai langkah 6.

## Langkah

1. **Email.** Gmail khusus aplikasi dengan verifikasi 2 langkah dan App Password; SMTP `smtp.gmail.com` port 465 di Supabase; template *Confirm sign up* dan *Reset password*; provider Email: Confirm email on, kode 6 angka, password minimal 8.
   - Uji: "Lupa password" dengan email pemilik. Kode harus sampai. Kodenya tidak dipakai, jadi akun pemilik tidak berubah.
2. **Turnstile.** Widget untuk domain Production. Site key ke Vercel (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, Production), redeploy, baru secret key ke Supabase. Urutan terbalik mematikan login email.
3. **Kontak.** `CONTACT_EMAIL` di Vercel (Production), sekali redeploy dengan langkah 2.
4. **Batas permintaan** di Supabase: semua pengunjung memakai IP server aplikasi, jadi batas per IP dinaikkan.
5. **Google** "In production".
6. **Buka.** Hook dimatikan, sesudah 1–5 terbukti.

## Uji Production

| # | Uji | Bukti |
|---|---|---|
| 1 | Daftar lewat email baru, masukkan kode | Level 1, streak 0; satu baris profil |
| 2 | Daftar lewat akun Google lain | Level 1, streak 0; satu baris profil |
| 3 | Lupa password akun email uji | Masuk dengan password baru |
| 4 | Mulai satu percobaan di akun uji | Tidak tampil di akun lain |
| 5 | Hapus kedua akun uji dari Pengaturan | Baris dan file akun itu hilang |
| 6 | Akun El Zavier | Tetap 87 percobaan, 77 dinilai, 168 file |

## Teks email

Satu template untuk dua bahasa: Indonesia dulu, Inggris di bawahnya. Tanpa tautan.

- *Confirm sign up*, subjek: "Kode pendaftaran kamu"
- *Reset password*, subjek: "Kode untuk password baru"

## Kembali ke keadaan tertutup

Hidupkan lagi hook Before User Created. Akun yang sudah ada tetap bisa masuk.

## Hasil (2027-01-01)

Semua uji lolos di Production, dicek di database dan log:

- Daftar lewat email dengan kode, lalu satu file dikirim dan dinilai; lupa password; login dengan password.
- Google dengan email yang sama bergabung ke akun yang sama; sesudah akun itu dihapus, Google membuat akun baru yang kosong.
- Hapus akun: akun, percobaan, dan 2 file hilang, tanpa file yatim.
- Dibaca sebagai tiap akun, RLS hanya memberi baris milik akun itu.
- El Zavier: 87 percobaan, 77 dinilai, 168 file. Tanpa error di Vercel.

Batas yang dipasang: 20 email per jam (Gmail sekitar 500 per hari); per 5 menit 300 token refresh, 60 verifikasi, 60 daftar/masuk. Google "In production", tanpa logo dan tanpa pengajuan verifikasi.

Captcha protection menyala di Supabase (dicek user di dashboard, 2027-01-01). Log 24 jam terakhir bersih, dicek beberapa menit sesudah uji.
