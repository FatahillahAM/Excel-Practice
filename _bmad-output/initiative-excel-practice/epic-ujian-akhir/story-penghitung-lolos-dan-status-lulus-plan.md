---
title: "Penghitung lolos dan status Lulus"
ticket: 5
status: built
---

## Rencana 7.5 Penghitung lolos dan status Lulus

Keputusan user (2026-12-28):
- Lulus permanen: setelah 5 lolos berturut-turut status Lulus tidak hilang walau percobaan berikutnya gagal (penghitung tetap tampil dan bisa reset).
- Ujian Akhir tetap bisa di-Start setelah Lulus; tiap percobaan tetap ikut streak dan rekor waktu.

Aturan (R5, R6):
- Lolos = status graded, skor ≥ 90, 0 hint terpakai, dikirim ≤ 60 menit (sebelum deadline + grace yang sudah ditegakkan server).
- Gagal (mereset penghitung ke 0): skor < 90, hint > 0, ditutup karena lewat waktu (closed), percobaan open yang sudah lewat deadline + grace, dan abandon.
- Penghitung = jumlah lolos berturut-turut dari percobaan UA terakhir ke belakang; Lulus = pernah mencapai 5.
- Dihitung dari tabel attempts (tanpa migrasi, kecuali ternyata perlu — implementer berhenti dan lapor).

Tampilan:
- Results UA: varian lolos hanya untuk "lolos" UA (≥90 dsb.), bukan PASS_SCORE 80; tampil label penghitung "n/5 passes in a row" (label UI, bahasa Inggris) dan pesan Lulus saat mencapai 5.
- Dashboard dan peta: kartu UA menampilkan hitungan n/5 dan status Lulus.
- Streak dan rekor waktu memasukkan percobaan UA.

Teks baru untuk persetujuan user di `story-penghitung-lolos-teks.md`.

## Hasil build (2026-12-28)

- Teks disetujui user (label UI Inggris "n/5 passes in a row", pesan Indonesia, nama "Ujian Akhir" dan "Lulus").
- tsc, lint bersih; vitest 3084 lulus; test:db 151 lulus (2 baru). Tanpa migrasi.
