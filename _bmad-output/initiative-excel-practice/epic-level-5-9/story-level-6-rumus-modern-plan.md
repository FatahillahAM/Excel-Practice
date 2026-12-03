---
title: 'Level 6 Rumus modern'
type: 'feature'
ticket: 3
created: '2026-12-03'
status: built
route: 'full'
route_source: 'auto'
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/specs/spec-excel-practice/level-curriculum.md', '{project-root}/_bmad-output/specs/spec-excel-practice/pivot-grading.md']
---

## Intent

Modul `06-rumus-modern`: rumus dinamis yang spill. Jatah hint 2.

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Item (draf)

- **P1 `UNIQUE`:** daftar mesin/produk unik, `UNIQUE` + `COUNTA`.
- **P2 `FILTER`:** satu dan dua syarat (`*` dan `+`), argumen `if_empty`.
- **P3 `SORT`/`SORTBY`:** urutan bertingkat, digabung dengan `FILTER`.
- **P4 `LET`:** memberi nama hasil antara, membandingkan rumus panjang dengan versi `LET`.
- **P5 Gabungan:** `SORT(UNIQUE(FILTER(...)))`, `SEQUENCE` sederhana.
- **Test:** campuran.

## Checker

Memakai `spills` dan `uses_functions` yang sudah ada. Fixture harus disimpan Excel 2021 supaya array dinamis terbaca.

## Topik pelajaran

UNIQUE, FILTER, SORT/SORTBY, LET, menggabungkan fungsi array dinamis.

## Review Triage Log
- Review gabungan (2026-12-04): 0 blocker, 2 should-fix (if_empty di Test Q3 dihapus, P2 Q4 didokumentasikan sebagai soal if_empty), 4 nit — diterapkan. User menyetujui semua teks 6.3 termasuk urutan sort Excel dan pesan 'Level 6 complete — Level 7 is coming soon'.
- Fixture Excel 2021 (2026-12-04): 5 file user lulus sesuai panduan (P5 100/65, Test 100/80/85, termasuk #SPILL! pada l06-t-terhalang).
