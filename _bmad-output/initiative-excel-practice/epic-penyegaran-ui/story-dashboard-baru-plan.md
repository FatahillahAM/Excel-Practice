---
title: "Dashboard baru"
ticket: 4
status: built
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

## Hasil build (2026-12-29)

- Dashboard: sapaan + jam, Continue / latihan berjalan, streak (minggu, 4 minggu, terpanjang, milestone, freeze), 3 statistik, progres per level, Ujian Akhir, Tip harian; streak chip + popover di header semua halaman. LevelPath dan StreakHero dihapus.
- Aturan: milestone setelah 100 tiap 100 hari; delta skor butuh 20 percobaan berskor; Practices done menghitung semua percobaan dinilai; waktu latihan maksimal 60 menit per percobaan.
- Review: refresh setelah laptop tidur lewat tengah malam, hitung mundur popover, satu `now` per request, tata letak streak 3 digit, `aria-current`; bar milestone dikembalikan ke oranye sesuai mockup.
- Teks disetujui user (`story-dashboard-baru-teks.md`), termasuk tambahan "berturut-turut".
- tsc, lint bersih; vitest 3208 lulus, 162 dilewati (tes kontrak DB berjalan di CI). Tanpa migrasi.
