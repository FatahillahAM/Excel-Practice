---
title: 'Level 9 Summary'
type: 'feature'
ticket: '6'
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

Modul `09-summary`: membuat laporan ringkasan (level-curriculum.md › Isi Summary): before vs after, output vs target, Top 5, dan grafik tren. Jatah hint 1. **Tergantung hasil spike 6.1** (grafik dan conditional formatting).

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Checker baru (menunggu spike)

- `chart_present`: jenis grafik dan rentang seri.
- `conditional_format`: jenis aturan dan rentangnya.
- KPI dan Top 5 dinilai lewat checker nilai yang sudah ada (`TAKE` dilarang karena khusus M365; Top 5 memakai `LARGE`, `SORT`+`INDEX`, atau `INDEX`-`MATCH`).

## Item (draf)

P1 KPI (output vs target, persen capaian), P2 before vs after kaizen, P3 Top 5 downtime, P4 grafik tren, P5 conditional formatting, lalu Test berupa satu sheet Summary utuh.

## Topik pelajaran

KPI dan persen capaian, before vs after, Top N, grafik tren, conditional formatting.

## Review Triage Log
