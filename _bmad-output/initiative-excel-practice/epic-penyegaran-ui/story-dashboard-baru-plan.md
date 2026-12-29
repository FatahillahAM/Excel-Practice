---
title: "Dashboard baru"
ticket: 4
status: in-progress
---

## Rencana 9.4 (2026-12-29)

Acuan: DESIGN.md "Penyegaran UI (epic 9)" › Dashboard (R3) dan mockup `refresh/dashboard.html`.

- Tanpa migrasi: `listRecordAttempts` (skor, mulai, diterima; tanpa batas baris), `streak_days`, `freezes`, `finalExamStanding`, `loadProgress`, koleksi Tips. Prod: 77 percobaan dinilai, 2 tanpa skor (tidak ikut rata-rata).
- Core murni baru: rekor streak terpanjang, peta 4 minggu, milestone 3/7/14/30/60/100, statistik (rata-rata 10 terakhir, total latihan, menit per hari 7 hari terakhir), pilihan Tip harian yang stabil per tanggal lokal.
- Halaman: sapaan + jam, Continue, streak, tiga statistik, progres per level, Ujian Akhir, Tip. Tiap bagian gagal sendiri-sendiri (Suspense terpisah).
- Tanpa chip "Add location": cukup kota dari zona waktu (keputusan 9.1).

Keputusan user:
1. Waktu latihan: maksimal 60 menit per percobaan; Records tidak berubah.
2. Latihan yang sedang berjalan menggantikan kartu Continue.
3. Streak chip + popover di header semua halaman.
