---
title: 'Level 9 Summary'
type: 'feature'
ticket: 6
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

Modul `09-summary`: membuat laporan ringkasan (level-curriculum.md › Isi Summary): before vs after, output vs target, Top 5, dan grafik tren. Jatah hint 1. **Tergantung hasil spike 6.1** (grafik dan conditional formatting).

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Keputusan desain (usulan, menunggu persetujuan user)

- **Data:** log produksi harian di `Data!A1:F{n+1}`, n = 14–20 baris. Kolom: A Tanggal, B Mesin, C Output, D Target, E Downtime (menit), F Periode (`Sebelum`/`Sesudah` kaizen). Jawaban mulai kolom H. Kolom dan tempat jawaban sama dengan Level 6–8.
- **Spike 6.1 sudah membuktikan** grafik (`charts/chart*.xml`: jenis dan rentang `c:f`) dan conditional formatting (`<conditionalFormatting sqref>`: jenis, operator, nilai) terbaca dari Excel 2021.
- **Adapter baru** `src/adapters/workbook/chart.ts`: membaca jenis grafik, rentang nilai, dan rentang kategori, lalu menghubungkannya ke sheet lewat drawing rels. Conditional formatting dibaca dari XML sheet.
- **Checker baru** di `src/core/grading/summary-checkers.ts`:
  - `chart_present`: ada grafik berjenis `line`/`bar`/`column` yang seri nilainya merujuk rentang yang diminta (sheet dan sel, tanpa memedulikan `$`). Rentang kategori opsional. Posisi dan judul grafik tidak dinilai.
  - `conditional_format`: aturan berjenis `cellIs` (beserta operator dan nilai) atau `dataBar` yang `sqref`-nya mencakup rentang yang diminta. Format warna tidak dinilai.
- **KPI, before/after, dan Top 5** memakai checker nilai yang sudah ada (`value_equals_key`, `uses_functions`, `not_hard_coded`). Top 5 memakai `LARGE` dan `INDEX`/`MATCH` (atau `XLOOKUP`), bukan `TAKE` yang khusus M365. Generator menjamin tidak ada nilai kembar di Top 5.
- **Jatah hint 1.** `LAST_AVAILABLE_LEVEL` menjadi 9. Ujian Akhir tetap Under Construction.

## Item

| Item | Soal | Checker utama |
|---|---|---|
| P1 KPI | total Output (SUM), total Target, % capaian (Output/Target, format persen) | nilai + fungsi |
| P2 Before vs after | rata-rata Output per periode (AVERAGEIFS), total Downtime per periode (SUMIFS), selisih dan % perubahan | nilai + fungsi |
| P3 Top 5 downtime | tabel total downtime per mesin sudah tersedia; 5 nilai terbesar (LARGE) dan nama mesinnya (INDEX/MATCH atau XLOOKUP) | nilai + fungsi |
| P4 Grafik tren | total Output per tanggal (SUMIFS) di H:I, lalu Line Chart dari rentang itu | nilai + `chart_present` |
| P5 Conditional formatting | Highlight Cells Rules → Less Than pada kolom Output dengan angka batas yang disebut di soal, Data Bars di Downtime | `conditional_format` |
| Test | satu Summary: KPI + % capaian, before/after, Top 3 downtime, grafik tren, satu CF; 6 soal, 100 poin | gabungan |

## Topik pelajaran

KPI dan persen capaian, before vs after, Top N, grafik tren, conditional formatting.

## Review Triage Log
