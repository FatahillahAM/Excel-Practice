---
title: "Level Map 3D dan animasi pembuka"
ticket: 2
status: built
---

## Hasil build (2026-12-28)

- Node hex CSS 3D semua status (selesai, aktif berdenyut, Ready, terkunci, Under Construction, Ujian Akhir dengan Lulus dan n/5), node Test kecil per level, jalur melengkung (posisi dihitung di server), opener ~3 s yang bisa dilewati + Replay intro, pop/shake saat klik, reduced motion (OS dan switch Settings), panel aktif masuk setelah opener di desktop.
- Review: opener dilewati lewat click/keydown/wheel/touchmove (bukan pointerdown) supaya klik pertama tidak hilang; jarak label jalur samping di 360 px; hapus !important; clip hanya saat opener; tes keyframe yang berarti.
- Dibawa ke 9.3: jeda pop→panel, animasi panel kanan/bawah, empty state, sorot baris Test.
- tsc, lint bersih; vitest 3119 lulus, 162 dilewati. Tanpa migrasi.
