---
title: "Materi, Tips & Trick, dan Records diperbarui"
ticket: 5
status: built
---

## Rencana 9.5 (2026-12-29)

Acuan: `mockups/refresh/pages.html` (Materi, Records, Tips) dan DESIGN.md "Page patterns". Tanpa migrasi, tanpa dependensi baru, tanpa perubahan aturan rekor, penilaian, atau gating Start.

### Keputusan user (2026-12-29)

- Kotak "Fastest" di Records hanya memakai rekor dengan skor ≥ 80 (tersembunyi bila tidak ada). Rekor per latihan tetap waktu tercepat dengan skor berapa pun.
- Strip Materi: "Up next" selama ada level aktif; setelah semua level lulus menjadi "Review today", satu topik per hari dari semua level (stabil per tanggal di zona waktu profil).
- Tips tampil 24 per klik dengan "Show more tips"; cari dan filter tetap atas semua Tips dan mengembalikan jumlah ke 24.

### Bersama

- Kartu header halaman, chip filter, dan kotak kosong sebagai komponen bersama (dipakai lagi di 9.6 dan 9.7). Chip = tombol dengan `aria-pressed`; baris chip menggulir ke samping di HP, halaman tidak.

### Materi

- Daftar dari registry tetap statis dan tampil tanpa menunggu database. Status level (Passed/Active) dan strip masuk lewat Suspense; bila gagal dibaca, daftar tetap tampil tanpa status dan tanpa strip.
- Semua topik tetap bisa dibuka kapan saja; level terkunci tidak mengunci Materi.
- Up next = topik kartu Materi pertama (`lessonId`) dari practice berikutnya di level aktif; bila tinggal Test, topik pertama level itu. "Sekitar 5 menit" dari mockup tidak dipakai (tidak ada datanya).
- Cari judul topik, nama level, dan fungsi; cocokan ditandai `mark`. Chip level + cari bekerja bersama.

### Records

- Hero: rekor terbaru (`receivedAt` terbaru) dengan selisih dari rekor sebelumnya, atau keterangan rekor pertama; jumlah item yang punya rekor; Fastest.
- Kartu per level (3/2/1 kolom), ★ untuk tercepat di level itu, Practice again sebagai tombol ikon (desktop saja, sesuai mockup), kartu Ujian Akhir putus-putus bila belum terbuka. `canStart`, `canStartFinalExam`, dan kunci saat ada percobaan berjalan tidak berubah; alasan kunci tetap terbaca.

### Tips & Tricks

- Strip Tip of the day memakai `dailyTips` yang sama dengan Dashboard. Chip level (plus Ujian Akhir), chip shortcut (satu aktif, urut dari yang paling sering), jumlah hasil, kartu 3/2/1 kolom, isi 4 baris + "Show more".
- `TipsCard` di Results tidak berubah.

### Data Production (2026-12-29)

- 45 topik; 55 item punya rekor (14 di antaranya skor < 80); 146 Tips (9 dari Ujian Akhir), 33 shortcut berbeda, isi terpanjang 301 karakter.

## Hasil build (2026-12-29)

- Materi, Records, dan Tips & Tricks baru; komponen bersama di `src/components/pages/` untuk 9.6 dan 9.7.
- Disetujui user setelah build: bintang per level hanya skor ≥ 80, label "Fastest (80+)", kalimat Review today lebih pendek (`story-materi-tips-records-teks.md`).
- Berbeda dari mockup: chip turun baris mulai 640 px; 3 kolom mulai 1200 px; satu pemberitahuan kunci di atas kartu Records.
- Review: Materi tetap tampil bila status level gagal dibaca; "Show more" diukur ulang setelah font dimuat; tinggi strip di HP; kunci React untuk shortcut ganda.
- Tanpa migrasi. Tes kontrak DB berjalan di CI.

### Perbaikan setelah Production (2026-12-29)

- `/tips` gagal di Production (digest 648833490): strip Tip of the day (server) memanggil `tipGroupLabel` dari modul `"use client"`. Lolos dari tsc, tes DOM, `next build`, dan render contoh karena semuanya tidak menjalankan batas server/client.
- Fungsi dipindah ke `core/progress`; `src/app/client-boundary.test.ts` menjaga semua modul server. Sebelum PR halaman berikutnya: buka semua halaman lewat `next start` dengan Supabase tiruan.
