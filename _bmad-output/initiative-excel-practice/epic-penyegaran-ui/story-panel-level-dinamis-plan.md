---
title: "Panel Level dinamis"
ticket: 3
status: built
---

## Hasil build (2026-12-28)

- Panel: kolom ≥1024 px, sheet kanan 640–1023 px, bottom sheet <640 px (88dvh, scroll di dalam, footer tetap); jeda 170 ms setelah pop, slide in/out, swap konten, stagger baris; empty state "No level selected"; klik node Test menyorot dan scroll ke baris Test; reduced motion tanpa jeda/animasi. Isi panel ditata ulang sesuai mockup (baris kartu, Best/Record).
- Review: fokus saat node yang sama diklik ketika panel sedang tertutup, timer tidak dibatalkan saat resize, scroll samping sesaat di desktop, warna "Open" baris Test, keyframe duplikat dihapus.
- Ditunda: pesan HP pengganti Start/Practice again (gating tidak diubah), baris Materi "Bacaan singkat…", subjudul "Side track", drag-to-close.
- tsc, lint bersih; vitest 3128 lulus, 162 dilewati. Tanpa migrasi.
