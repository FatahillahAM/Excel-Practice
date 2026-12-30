---
type: epic
title: "Jalur co-authoring (Next)"
parent: initiative-excel-practice
covers: [CAP-15]
after: []
assignee: ""
risk: low
---

# Jalur co-authoring (Next)

## Description

Jalur sampingan berisi latihan dan Tips co-authoring di OneDrive, tampil terpisah dari jalur level, tanpa skor otomatis.

## Outcome

El Zavier berlatih co-authoring tanpa memengaruhi gerbang level; sinyalnya CAP-15 di spec.

## Requirements

Semua memetakan ke CAP-15.

- R1: node Co-authoring di Level Map selalu terbuka, terpisah dari jalur level, dan panelnya memuat daftar latihan.
- R2: tiap latihan punya langkah untuk dua editor yang bisa dijalankan sendirian (Excel 2021 di laptop dan Excel web dengan akun Microsoft kedua) maupun dengan rekan.
- R3: tiap latihan punya file .xlsx tanpa macro berisi data contoh yang diunduh dari web lalu disimpan user ke OneDrive.
- R4: daftar cek dicentang user sendiri dan tersimpan di akun, sama di laptop dan HP; tanpa skor.
- R5: jalur ini tidak mengubah gerbang level, streak, rekor, History, atau statistik.
- R6: isi hanya memuat fitur yang terbukti ada di Excel 2021 atau Excel web; nama menu persis seperti di Excel.
- R7: teks aplikasi ada dalam dua bahasa; isi latihan dan Tips berbahasa Indonesia sampai epic 10.

## Done when

1. Node Co-authoring di Level Map membuka latihan dan kartu Tips, bukan lagi Under Construction.
2. Latihan jalur ini tidak memberi skor otomatis dan tidak mengubah gerbang level, streak, atau rekor.
3. Semua di atas berjalan di Production.

## Boundaries

Jalur sampingan co-authoring. Bukan: penilaian otomatis co-authoring (non-goal spec).

## References

- parent — _bmad-output/initiative-excel-practice/initiative-excel-practice.md
- spec — _bmad-output/specs/spec-excel-practice/SPEC.md, CAP-15 dan Non-goals
- curriculum — _bmad-output/specs/spec-excel-practice/level-curriculum.md, Jalur sampingan

## Notes

- Waits on epic-progres-streak-dashboard because: node side track Under Construction di Level Map dibuat di sana.
- Decision: berlatih bisa sendiri (Excel 2021 biasa di laptop + Excel web dengan akun Microsoft kedua); selesai ditandai dengan centang yang tersimpan di akun (satu tabel baru); file .xlsx latihan diunduh dari web (user, 2026-12-29).
- Assumption: Tips co-authoring tampil di halaman Co-authoring saja, karena koleksi Tips & Trik dikumpulkan dari hasil percobaan; aplikasi tidak menyambung ke OneDrive dan tidak meminta login Microsoft.
- Source conflict: CAP-15 / Excel 2021 — "What's new in Excel 2021 for Windows" menyebut co-authoring tersedia (tidak di LTSC), sedangkan halaman cara co-authoring Microsoft meminta Microsoft 365; dibuktikan di 8.1.
- Decision: epic 8 ditunda sebelum 8.1 dimulai; breakdown di atas belum disetujui dan ditinjau lagi bila user membutuhkan co-authoring. Node di Level Map tetap Under Construction (user, 2026-12-29).
