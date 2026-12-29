---
title: "Pilihan bahasa di Settings"
ticket: 9
status: built
---

## Rencana 9.9 (2026-12-29)

Tanpa migrasi, tanpa dependensi baru. Daftar teks dua bahasa: `story-pilihan-bahasa-teks.md`.

### Keputusan user (2026-12-29)

- Semua teks di `story-pilihan-bahasa-teks.md` disetujui user sebelum build (2026-12-29).
- Teks tambahan saat build (bagian 13) dan tampilannya disetujui user sebelum PR (2026-12-29).

- Bahasa awal di perangkat yang belum memilih: Indonesia.
- Pilihan Indonesia menerjemahkan semua kata, termasuk menu, judul, tombol, dan istilah (Dashboard = Beranda, Practice = Latihan, Test = Tes, Streak = Hari beruntun, Freeze = Jeda, Hint = Petunjuk).
- Pilihan English ikut menerjemahkan nama: Ujian Akhir = Final Exam, Lulus = Graduated, Materi = Lessons.

### Yang ikut berganti

- Semua teks aplikasi: menu, judul halaman dan tab browser, tombol, label, penjelasan, pesan, teks untuk pembaca layar, Login, Setup Guide, nama level, serta format tanggal, hari, dan durasi.

### Yang belum berganti di tiket ini

- Isi belajar: Materi, soal, petunjuk, Tips, dan alasan jawaban salah (alasan disimpan sebagai teks di dalam Result). Tetap Indonesia sampai epic terjemahan isi belajar.
- Isi file Excel: sheet Instructions, tombol Finish, dan kotak pesan macro. Teks macro ada di dalam template `.xlsm`, jadi `macroMessages` tidak diubah dan masih menyebut "Start". Dibawa ke epic isi belajar.
- Nama merek "WORKING HARD with EXCEL", nama El Zavier, nama menu Excel / Windows / browser, dan halaman teknis `/health`.

### Cara kerja

- Cookie perangkat `lang` (`id` / `en`), dibaca server sebelum halaman digambar, sama seperti tema. Nilai kosong atau tidak dikenal = `id`. `<html lang>` mengikuti pilihan. Halaman Login ikut memakai pilihan perangkat.
- `src/messages/id.ts` dan `src/messages/en.ts` punya bentuk yang sama; tipe `Messages` membuat teks yang belum berpasangan gagal di `tsc`.
- Server: `getMessages()` per request. Client: `useMessages()` dari provider yang menerima kode bahasa saja (fungsi tidak bisa dikirim dari server ke client). Komponen yang dipakai di keduanya menerima `lang` sebagai prop.
- `src/core` tidak mengimpor teks: fungsi yang sekarang mengembalikan label (`itemLabel`, `hintLabel`, durasi, nama kelompok Tips) mengembalikan data, dan lapisan UI yang memberi teks. Label untuk isi file Excel tidak berubah.
- `lang="id"` dilepas dari teks aplikasi dan tetap ada di isi belajar, supaya pembaca layar memakai lafal yang benar saat aplikasi berbahasa Inggris.

### Kartu Bahasa di Settings

- Kartu baru setelah Appearance, dengan dua pilihan: "Indonesia" dan "English", masing-masing ditulis dalam bahasanya sendiri. Kartu Account menjadi selebar halaman di desktop.
- Saat dipilih: cookie disimpan, lalu seluruh halaman berganti bahasa tanpa pindah halaman. "Tersimpan di perangkat ini." tampil di kartu itu. Kalau gagal, bahasa tetap yang lama dan pesan gagal muncul.
- Fokus tetap di pilihan yang diklik, dan pergantian diumumkan ke pembaca layar.

### Dokumen

- R7 di epic, aturan bahasa di SPEC, ARCHITECTURE-SPINE (Copy, Preferences), DESIGN.md, dan EXPERIENCE.md disesuaikan: dua bahasa, awalnya Indonesia, isi belajar masih Indonesia.

### Verifikasi

- Tes: kunci `id` dan `en` sama dan tidak ada yang kosong; tes penjaga menolak teks tampilan yang ditulis langsung di `src/app` dan `src/components`; cookie (kosong, tidak dikenal, id, en); kartu Bahasa (pilih, gagal simpan, sesi habis).
- Tes komponen yang ada memakai teks dari `messages`, bukan teks Inggris lama.
- Sebelum PR: `next build` + `next start` dengan Supabase tiruan; semua halaman, dialog, dan pesan dibuka dalam dua bahasa di 320 / 390 / 820 / 1280 px, dicek tidak ada teks terpotong dan tidak ada bahasa yang tercampur di luar isi belajar.
- Teks yang berubah dari daftar yang disetujui dikirim lagi ke user sebelum PR.
