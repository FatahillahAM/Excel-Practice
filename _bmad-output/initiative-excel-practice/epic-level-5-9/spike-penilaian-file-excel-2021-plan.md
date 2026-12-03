---
title: 'Spike penilaian file Excel 2021'
type: 'spike'
ticket: '1'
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
| PivotTable field/area/agregasi | Ya | `pivotTables/pivotTable1.xml` (`rowFields`, `colFields`, `dataField fld`) dan nama field di `pivotCacheDefinition` | Struktur: field per area dan agregasi |
| Nilai hasil Pivot | Ya | sel sheet pivot (nilai cache tersimpan) | Nilai dicocokkan dengan kunci generator |
| PivotChart | Ya | `charts/chart1.xml` `<c:pivotSource>` dan jenis grafik (`barChart`) | Ada dan menunjuk ke pivot yang benar |
| Slicer | Ya | `slicerCaches/slicerCache1.xml` (`sourceName`, item terpilih `s="1"`) | Ada untuk field yang benar, opsional: item terpilih |
| Power Query (langkah) | Ya | `customXml/item1.xml` DataMashup (base64 → zip → `Formulas/Section1.m`), terlihat langkah `Text.Trim`, `Text.Upper`, `Text.Proper`, `Table.Distinct` | Bisa: cek langkah M ada |
| Tabel hasil Power Query | Ya | `tables/table2.xml` + `queryTables` + nilai sheet | Nilai tabel dicocokkan dengan kunci |
| External link | Ya, dengan catatan | `externalLinks/_rels`: path relatif `sumber.xlsx` **dan** absolut `C:\Users\...\Downloads\sumber.xlsx`; rumus menyimpan nilai cache | Rumus merujuk file sumber dan nilainya cocok |
| Pivot dari file lain | Ya, dengan catatan | `cacheSource type="external"` + `connections.xml` (OLEDB, path **absolut**) | Struktur terbaca; path absolut bisa putus saat pindah PC |
| Grafik (jenis, seri) | Ya | `charts/chart1.xml` (`lineChart`, `c:f` rentang kategori dan nilai) | Jenis dan rentang seri |
| Conditional formatting | Ya | `<conditionalFormatting sqref>` di sheet (`cellIs lessThan 700`, `dataBar`) | Jenis aturan, operator, nilai, dan rentang |
| Fungsi tanggal/teks | Ya | rumus dan nilai cache di sel | Checker yang sudah ada |

**Kesimpulan:** semua fitur terbaca dari file Excel 2021. Risiko satu-satunya ada di Level 8: Pivot/koneksi dari file lain menyimpan path absolut, jadi saat file dipindah dari laptop ke PC kantor, sumbernya harus disambungkan ulang (Change Data Source). External link rumus juga menyimpan path relatif, jadi lebih aman.

**Usulan keputusan:**
- `pivot-grading.md`: penilaian berlapis, yaitu struktur (field, area, agregasi) dan nilai. PivotChart dan Slicer cukup dicek keberadaannya pada field yang benar.
- Power Query: dinilai dari tabel hasil, **ditambah** cek langkah M kunci (misalnya `Text.Trim`, `Table.Distinct`), karena ternyata terbaca. Ini lebih ketat dari Decision 2026-12-03.
- Level 8: external link rumus menjadi inti. Pivot dari file lain cukup dinilai strukturnya, dan Materi menjelaskan Change Data Source saat pindah PC.

## Done when

Tabel hasil terisi dengan bukti, `pivot-grading.md` diputuskan (disetujui user), dan Decision dicatat di epic.

## Review Triage Log
