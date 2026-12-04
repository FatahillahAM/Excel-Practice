---
title: 'Level 7 Pivot'
type: 'feature'
ticket: 4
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

Modul `07-pivot` beserta checker baru untuk PivotTable, PivotChart, dan Slicer. Jatah hint 2. Spike 6.1 sudah membuktikan PivotTable, nilai pivot, PivotChart, dan Slicer terbaca dari file Excel 2021 (Decision 2026-12-03).

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Data

Sama dengan Level 6: log produksi di A1:F{n} dengan kolom Kode Batch, Mesin, Produk, Shift, Jumlah, Cacat. Ada 14–24 baris, dengan minimal 10 skenario domain manufaktur dari bank yang sudah ada. Nilai patokan (misalnya item Filter atau Slicer yang dipilih) ditulis di sel parameter.

## Aturan penempatan pivot

- Prompt meminta **Insert > PivotTable > Existing Worksheet** di sel yang disebut (misalnya H3) pada sheet soal, supaya pivot terlihat di samping data.
- Grader **tidak bergantung pada posisi**. Pivot dicari dari `pivotTable*.xml` lewat field-nya. Kalau ternyata dibuat di New Worksheet, pivot itu tetap dinilai.
- Nilai dicocokkan **per label**, jadi urutan baris bebas. Grand Total diabaikan. Pivot yang belum di-Refresh setelah data berubah dinilai salah (`pivot-grading.md`).

## Checker baru (adapter `src/adapters/workbook/pivot.ts` dan `checkers.ts`)

| Checker | Isi cek | Bukti spike |
|---|---|---|
| `pivot_present` | Ada pivot dengan field tertentu di Rows, Columns, Filters, dan Values beserta agregasinya (Sum, Count, Average). Kalau gagal, keterangannya menyebut lapisan yang salah, misalnya "Jumlah ada di Rows, seharusnya di Values". | `rowFields`, `colFields`, `pageFields`, `dataField subtotal`, dan nama field di cache |
| `pivot_values` | Pasangan label dan nilai di sel pivot cocok dengan kunci generator. Toleransi angka sama dengan checker nilai yang ada. | Sel sheet pivot |
| `pivot_filter` | Item yang dipilih di Filters atau Slicer sama dengan sel parameter. | `pageField item` dan `slicerCache` `s="1"` |
| `pivotchart_present` | Ada grafik dengan `c:pivotSource` yang menunjuk ke pivot itu, dengan jenis yang diminta (Column atau Bar). | `charts/chart*.xml` |
| `slicer_present` | Ada Slicer untuk field yang diminta dan tersambung ke pivot itu. | `slicerCaches/slicerCache*.xml` `sourceName` |

Fixture tes unit memakai file `pivot.xlsm` dari spike, ditambah fixture Level 7 yang disimpan user.

## Item

| Item | Soal (poin) |
|---|---|
| P1 Pivot pertama | Pivot dengan Rows Produk dan Values Sum of Jumlah, struktur (50) dan nilai (50) |
| P2 Columns dan Filters | Rows Mesin, Columns Shift, Filters Produk = item di parameter: struktur (35), filter (25), nilai (40) |
| P3 Value Field Settings | Rows Mesin, Values Count of Kode Batch dan Average of Cacat: struktur dan agregasi (50), nilai (50) |
| P4 PivotChart | Pivot Rows Produk dengan Sum of Cacat (struktur 30, nilai 30), lalu PivotChart Clustered Column (40) |
| P5 Slicer | Pivot Rows Mesin dengan Sum of Jumlah (30), Slicer Shift (35), item Slicer = parameter dan nilai terfilter (35) |
| Test | 6 soal: struktur Rows dan Columns, nilai, agregasi Count atau Average, Filters, PivotChart, Slicer. Lulus jika nilai ≥ 80. |

Item yang memerlukan dua pivot tidak ada, supaya file tetap sederhana.

## Topik pelajaran (5)

PivotTable dasar, area field (Rows, Columns, Values, Filters), Value Field Settings (Sum, Count, Average), Refresh, PivotChart, dan Slicer. Pintasan: [[Alt+F5]] Refresh dan [[Alt+N+V]] Insert PivotTable. Tidak ada fungsi M365.

## Rencana kerja

1. Implementer membangun adapter pivot, checker, modul `07-pivot`, pelajaran, dan tes. `LAST_AVAILABLE_LEVEL` diubah ke 7.
2. Draf teks dikirim ke user (`story-level-7-pivot-teks.md`) untuk disetujui.
3. Review gabungan oleh dua reviewer, lalu patch diterapkan.
4. Fixture: agent menyiapkan bahan dan panduan `level-7-fixture-panduan.md`. User membuat pivot, chart, dan slicer di Excel 2021, lalu Save dan upload. Tes emas dijalankan pada file tersebut.
5. PR, merge, cek Production, lalu tandai selesai.

## Review Triage Log
- Review gabungan (2026-12-03): 0 blocker, 3 should-fix (indeks data hanya dari sumbu Values, findPivot menghukum field ekstra, alasan label hilang tidak membocorkan item), nit (3D chart beda tipe, replacer `$&`, komentar batas field tanggal) — diterapkan; nit slicer cache identity dilewati (tidak terjadi di Level 7). User menyetujui teks. 8 fixture Excel 2021 hijau; asersi urutan dua Values di fixture salah dibuat bebas urutan, sesuai panduan.
