---
title: "History diperbarui"
ticket: 6
status: built
---

## Rencana 9.6 (2026-12-29)

Acuan: `mockups/refresh/pages.html` (History) dan DESIGN.md "Page patterns". Tanpa migrasi, tanpa dependensi baru. `/history/[attemptId]` tidak berubah.

### Keputusan user (2026-12-29)

- Batas hijau 80 (`PASS_SCORE`), bukan 90 seperti mockup: garis putus-putus grafik di 80; lingkaran nilai ≥ 80 `primary`, 70–79 `foreground`, < 70 `input-border`. DESIGN.md ikut diperbarui.
- "New record" hanya untuk nilai ≥ 80, di History dan di badge Results. Pembandingnya tetap semua percobaan sebelumnya di item yang sama (nilai berapa pun), supaya tidak bertentangan dengan waktu di Records. Percobaan pertama dan waktu yang sama bukan rekor. Aturan rekor di halaman Records tidak berubah.

### Data

- Semua percobaan `graded`/`closed` yang punya nilai valid, bukan 50 terbaru. Baca kolom sempit saja (`result->score`, `result->hintsUsed`, waktu, item, status), semua halaman data, urut `received_at` lalu `id`, terbaru di atas. Hasil lengkap tetap dibaca saat satu percobaan dibuka.
- Hari dan jam memakai `received_at` di `profiles.time_zone` (cadangan Asia/Jakarta), sama dengan streak dan Records; "Today"/"Yesterday" dari `requestNow()`.
- Item yang tidak ada lagi di registry tetap tampil dengan id-nya, seperti sekarang.
- `loadNewRecord` ikut membaca nilai agar badge Results memakai aturan baru.

### Tampilan

- Header: Graded attempts, Average score (rata-rata semua percobaan, dibulatkan), Scores of 100, Time practised (maksimal 60 menit per percobaan, `MAX_COUNTED_SECONDS`).
- Grafik "Last 14 attempts": lama ke baru, garis 80, batang nilai 0 tetap terlihat, Test dan Ujian Akhir berwarna lain dengan legenda, ringkasan untuk pembaca layar. Kurang dari 14 percobaan: judul memakai jumlah yang ada.
- Chip All / Practice / Test / Ujian Akhir dengan jumlah; daftar per hari; 20 baris per klik "Show more"; mengganti filter mengembalikan ke 20. "Showing n of m".
- Baris: lingkaran nilai, item, nama level + jam, pill (New record, Passed, n hint), durasi, panah. Passed: Test ≥ 80; Ujian Akhir memakai `finalExamVerdict` (≥ 90, tanpa hint, dalam batas waktu). HP: pill turun ke bawah nama, panah hilang.
- Kosong, gagal dibaca, dan skeleton memakai komponen bersama dari 9.5 (`src/components/pages/`).

### Verifikasi

- Tes unit untuk ringkasan, grafik, pengelompokan hari (tengah malam, zona), aturan New record, Passed; tes komponen untuk chip dan Show more; tes adapter.
- Sebelum PR: `next build` + `next start` dengan Supabase tiruan, buka semua halaman (termasuk `/history/[id]` dan Results), desktop dan HP, tema gelap dan terang.
- Teks yang berbeda dari mockup dikirim ke user untuk disetujui.

### Data Production (2026-12-29)

- 75 percobaan bernilai (63 Practice, 10 Test, 2 Ujian Akhir) di 16 hari; rata-rata 75; 45 kali nilai 100; 5 jam 20 menit setelah batas 60 menit; 6 percobaan memakai hint; 49 bernilai ≥ 80. Dua percobaan lama L01-P1 tanpa nilai tidak tampil.
- New record dengan aturan baru: hanya Level 1 · Practice 3 (68 detik, nilai 100; sebelumnya 170 detik).

## Hasil build (2026-12-29)

- History baru sesuai mockup; `loadHistory` membaca semua percobaan (kolom sempit), `HISTORY_LIMIT` dihapus. Aturan New record (`newRecordIds`) dipakai History dan Results.
- `knownZone` dan `practiceTimeLabel` jadi milik bersama (Records, Dashboard, History).
- Dicek di `next start` dengan Supabase tiruan: semua halaman menu, satu topik Materi, `/history/[id]`, dan Results; History juga di 320, 390, 820, dan 1280 px, gelap dan terang, serta keadaan sedikit, kosong, dan gagal. Dengan waktu dan nilai dari Production: 75 / 75 / 45 / 5h 20m, 10 Passed, 1 New record, 49 lingkaran hijau.
- Teks yang berbeda dari mockup: `story-history-teks.md`, disetujui user (2026-12-29).
- Tanpa migrasi.
