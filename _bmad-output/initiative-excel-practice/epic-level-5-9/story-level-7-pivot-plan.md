---
title: 'Level 7 Pivot'
type: 'feature'
ticket: '4'
created: '2026-12-03'
status: draft
route: 'full'
route_source: 'auto'
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/specs/spec-excel-practice/level-curriculum.md', '{project-root}/_bmad-output/specs/spec-excel-practice/pivot-grading.md']
---

## Intent

Modul `07-pivot` beserta checker baru untuk PivotTable, PivotChart, dan Slicer. Jatah hint 2. **Tergantung hasil spike 6.1.**

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Checker baru (menunggu spike)

- `pivot_present`: field di area yang benar (Rows/Columns/Values/Filters) dan agregasi yang benar (Sum vs Count).
- `pivot_values`: nilai hasil cocok dengan kunci dari generator.
- `pivotchart_present` dan `slicer_present`: hanya dipakai kalau spike membuktikan keduanya bisa dibaca.

## Item (draf)

P1 Pivot pertama (Rows + Sum), P2 Columns dan Filters, P3 agregasi lain (Count/Average) dan Value Field Settings, P4 PivotChart, P5 Slicer, lalu Test.

## Topik pelajaran

PivotTable dasar, area field, Value Field Settings, PivotChart, Slicer.

## Review Triage Log
