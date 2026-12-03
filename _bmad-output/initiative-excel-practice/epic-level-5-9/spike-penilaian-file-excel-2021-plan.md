---
title: 'Spike penilaian file Excel 2021'
type: 'spike'
ticket: '1'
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

Buktikan fitur mana yang bisa dibaca adapter workbook (`src/adapters/workbook/read.ts`) dari file `.xlsm` yang disimpan Excel 2021. Hasilnya menentukan cara menilai Level 5 (Power Query), 7 (Pivot), 8 (lintas file), dan 9 (grafik dan conditional formatting), serta keputusan `pivot-grading.md`.

## Langkah

1. Agent menulis panduan langkah demi langkah. User membuat 6 file kecil di Excel 2021, lalu meng-upload-nya ke `src/adapters/workbook/__fixtures__/spike-6-1/`:
   - **pivot.xlsm:** PivotTable (Rows, Values Sum), PivotChart, dan Slicer.
   - **powerquery.xlsm:** query Trim/Remove Duplicates yang dimuat ke tabel.
   - **sumber.xlsx** dan **link.xlsm:** rumus external link ke `sumber.xlsx`, plus Pivot dari file lain.
   - **chart-cf.xlsm:** grafik garis tren dan conditional formatting (Highlight dan Data Bar).
   - **tanggal.xlsm:** DATE, TEXT, dan nilai tanggal berformat.
2. Agent membongkar isi XML setiap file (`pivotTable*.xml`, `pivotCacheDefinition`, `slicers`, `connections.xml`/`customXml` DataMashup, `externalLink*.xml`, `charts/chart*.xml`, `conditionalFormatting`) dan mencatat apa yang bisa dibaca dengan andal.
3. Agent menulis parser kecil beserta tes atas fixture untuk setiap fitur yang terbukti terbaca.

## Hasil (diisi setelah spike)

| Fitur | Terbaca? | Sumber XML | Lapisan penilaian |
|---|---|---|---|
| PivotTable field/area/agregasi | | | |
| Nilai hasil Pivot | | | |
| PivotChart | | | |
| Slicer | | | |
| Power Query (langkah) | | | |
| Tabel hasil Power Query | | | |
| External link (path relatif) | | | |
| Grafik (jenis, seri) | | | |
| Conditional formatting (aturan, rentang) | | | |

## Done when

Tabel hasil terisi dengan bukti, `pivot-grading.md` diputuskan (disetujui user), dan Decision dicatat di epic.

## Review Triage Log
