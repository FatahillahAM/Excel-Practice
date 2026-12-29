---
title: "Settings diperbarui dan konfirmasi Logout"
ticket: 7
status: built
---

## Rencana 9.7 (2026-12-29)

Acuan: `mockups/refresh/pages.html` (Settings, dialog Logout), DESIGN.md "Page patterns" dan "Logout dialog". Tanpa migrasi, tanpa dependensi baru.

### Keputusan user (2026-12-29)

- Teks dialog Logout tetap seperti mockup; tidak menyebut latihan yang sedang berjalan.
- User ingin bahasa bisa diganti di Settings (English / Indonesia), sampai ke isi belajar. Dikerjakan setelah 9.7 (tiket 9 dan epic sendiri), bukan di sini. 9.7 tidak menampilkan pilihan yang belum berfungsi.
- Sampai pilihan itu ada, tiga keterangan kecil mengikuti aturan bahasa (R7), yaitu Indonesia. Pasangan Inggrisnya untuk tiket 9:

| Indonesia (dipakai 9.7) | English (mockup) |
|---|---|
| Animasi juga mati kalau perangkatmu meminta gerakan dikurangi. | Motion also stays off whenever your device asks for less motion. |
| Diatur saat pertama kali login. | Set at first login |
| Jatah baru tiap Senin. | New ones every Monday |

### Settings

- Header profil: kotak inisial EZ, label Settings, h1 "El Zavier", chip Google account, Level n (`loadCurriculumSummary`), dan n-day streak (`loadStreak`, dibaca sekali bersama header). Chip Level atau streak hilang kalau datanya gagal dibaca; tidak pernah menampilkan angka tebakan.
- Email tidak tampil lagi (mockup): `Account.email` dihapus dari `getAccount` bila tidak ada pemakai lain.
- Empat kartu, dua kolom di desktop dan satu kolom di HP:
  - Appearance: dua kartu pratinjau Dark dan Light (`aria-pressed`), nilai yang sama dengan toggle di header.
  - Motion: switch Reduce motion dan contoh node Level yang berdenyut atau diam.
  - Streak: zona waktu dan sisa Freezes ("1 of 2 left"), hanya dibaca. Zona dan Freezes gagal sendiri-sendiri; "Not set" tetap ada.
  - Account: Signed in as El Zavier, tautan Setup Guide, kotak Log out.
- "Saved on this device." dan pesan gagal simpan tampil di kartu yang diubah (tema atau gerakan), bukan selalu di kartu Motion.

### Konfirmasi Logout

- Satu dialog bersama di layout `(app)`, dibuka dari empat tempat: sidebar, drawer HP, menu avatar, dan Settings. Hanya dialog ini yang mengirim `POST /auth/signout`; tes penjaga menolak form lain ke rute itu.
- Fokus awal di Cancel; Esc = Cancel; klik di luar tidak menutup. Setelah Cancel, fokus kembali ke tombol asal, atau ke tombol menu / avatar kalau asalnya sudah tertutup. Drawer dan menu avatar ditutup dulu sebelum dialog tampil.
- Log out: spinner "Logging out…", kedua tombol dan Esc nonaktif sampai pindah ke Login. Kalau halaman dibuka lagi dengan tombol Back browser, dialog kembali normal.
- HP: kartu di bawah layar, tombol selebar kartu, Log out di atas. Dialog Abandon tidak ikut berubah.

### Dokumen

- DESIGN.md dan EXPERIENCE.md: baris lama "Ends session immediately; no confirmation" dan "Signed in as <Google account>" disesuaikan.

### Verifikasi

- Tes komponen: dialog dari keempat tempat, fokus, Esc, klik luar, keadaan mengirim; Settings normal, zona kosong, streak gagal, akun gagal.
- Sebelum PR: `next build` + `next start` dengan Supabase tiruan; di browser: logout sungguhan dari keempat tempat sampai halaman Login, 320 / 390 / 820 / 1280 px, gelap dan terang, Reduce motion, dan semua halaman lain dibuka.
- Teks yang berbeda dari mockup dan screenshot dikirim ke user untuk disetujui sebelum PR.

## Hasil build (2026-12-29)

- Settings baru (`settings/page.tsx`, `settings-preferences.tsx`) dan dialog Logout bersama (`src/components/shell/logout.tsx`) di layout `(app)`. Tes penjaga: hanya file itu yang mengirim ke `/auth/signout`.
- `getAccount` (email) dihapus; Settings memakai pembacaan bersama di `progress.ts` (`loadProfileZone`, `loadStreak`, `loadCurriculumSummary`).
- Status simpan sekarang per pengaturan (`saveStates`), jadi pesannya tampil di kartu yang diubah.
- Dicek di `next start` dengan Supabase tiruan: logout sungguhan dari sidebar, drawer, menu avatar, dan Settings sampai Login (cookie sesi hilang, Back tetap di Login); fokus, Esc, klik luar; 320 / 390 / 820 / 1024 / 1280 px, gelap dan terang, Reduce motion, keadaan gagal; semua halaman menu terbuka.
- Teks yang berbeda dari mockup: `story-settings-teks.md`, disetujui user (2026-12-29).
- Tanpa migrasi.
