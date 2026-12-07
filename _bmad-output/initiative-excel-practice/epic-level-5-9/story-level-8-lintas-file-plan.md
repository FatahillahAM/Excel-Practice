---
title: 'Level 8 Lintas file'
type: 'feature'
ticket: 5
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

Percobaan dengan lebih dari satu file di folder kerja lokal (CAP-16). Materinya external link serta Pivot/Power Query dari file lain. Jatah hint 1. Spike 6.1: external link, Pivot dari file lain, dan Power Query dari file lain terbaca dari file Excel 2021 (Decision 2026-12-03).

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Keputusan desain: file sumber dibuat learner sendiri (tanpa ubah mesin Exam)

- Download tetap **satu file** `.xlsm` per attempt, sama seperti route `exam/[attemptId]/download` sekarang. Tidak ada kontrak download multi-file atau perubahan mesin Exam.
- Template tetap `exam.v1.xlsm` (sheet Instructions dan Data). Data sumber ada di `Data!A1:F{n}`, area soal mulai kolom H. Langkah pertama tiap item: blok A1:F{n}, Ctrl+X, Ctrl+N, Ctrl+V di A1, ganti nama sheet jadi `Sumber`, lalu Save As `sumber-l08-pN.xlsx` (Test: `sumber-l08-t.xlsx`) di **folder yang sama** dengan file soal. Data tidak lagi ada di file soal, jadi rumus terpaksa merujuk ke file lain (user, 2026-12-04: opsi A, karena sheet baru butuh template v2 = perubahan mesin Exam).
- Upload tetap satu file. Excel menyimpan nilai cache dan nama file sumber di `externalLinks/externalLink*.xml` file soal, jadi server cukup membaca file yang diupload.
- Path absolut di link (catatan spike) tidak dinilai. Yang dinilai hanya nama file sumber (basename) dan nilai cache. Materi menjelaskan Edit Links / Change Source saat file dipindah dari laptop ke PC kantor.
- Copy (bukan Cut) tidak dinilai sendiri: kalau data masih ada di file soal tapi rumus/Pivot/query merujuk file sumber yang benar, nilainya penuh (celah yang diterima).

## Checker baru

| Checker | Isi cek | Bukti spike |
|---|---|---|
| `external_link` | Rumus di sel jawaban merujuk `[sumber-…xlsx]Sumber!…` (nama file sesuai prompt). Nilai dicek lewat `value_equals_key` yang sudah ada, dari nilai cache. Kalau gagal, keterangannya membedakan "rumus belum merujuk file lain" dan "file yang dirujuk bukan sumber-l08-pN.xlsx". | `externalLink*.xml` + `_rels` (path relatif), rumus menyimpan prefix `[n]` |
| `pivot_source_external` | PivotTable bersumber koneksi ke file lain (`cacheSource type="external"`, nama file di `connections.xml`). Struktur dan nilai memakai `pivot_present` / `pivot_values` dari 6.4. | `connections.xml`, `pivotCacheDefinition` |
| `query_source_file` | Query Power Query membaca file sumber (`File.Contents("…sumber-l08-pN.xlsx")` di Section1.m). Hasil memakai `values_equal_key` / `is_table` dari 6.2. | DataMashup (adapter `power-query.ts`) |

## Item

| Item | Isi | Soal (poin) |
|---|---|---|
| P1 Link pertama | Pindahkan Sumber ke file baru, lalu rumus `=[sumber]Sumber!D2` untuk total per lini (referensi sel langsung dan penjumlahan) | link (40), nilai (60) |
| P2 SUMIFS lintas file | SUMIFS dan COUNTIFS dengan range di file sumber | link + metode (40), nilai (60) |
| P3 Cari data lintas file | XLOOKUP / INDEX+MATCH ke tabel di file sumber | link + metode (40), nilai (60) |
| P4 Pivot dari file lain | Insert PivotTable > From External Data Source > file sumber | sumber eksternal (40), struktur (30), nilai (30) |
| P5 Power Query dari file lain | Data > Get Data > From File > From Workbook, lalu Close & Load To tabel di G1 | sumber file (40), hasil tabel (60) |
| Test | 6 soal: link sel, SUMIFS, XLOOKUP lintas file, Pivot eksternal (sumber + nilai), Power Query dari file. Lulus ≥ 80. |

Jatah hint 1 (sesuai epic). Tidak ada fungsi M365 (XLOOKUP ada di Office 2021).

## Topik pelajaran (5)

External link dan cara menulisnya; Edit Links, Change Source, dan Update Values (pindah PC); SUMIFS dan XLOOKUP ke file lain (file sumber harus terbuka atau nilainya dari cache); Pivot dari file lain; Power Query dari workbook lain.

## Rencana kerja

1. Implementer: adapter external link (kalau belum cukup dari spike), 3 checker baru, modul `08-lintas-file`, pelajaran, dan tes. `LAST_AVAILABLE_LEVEL` diubah ke 8.
2. Draf teks dikirim ke user (`story-level-8-lintas-file-teks.md`).
3. Review gabungan oleh dua reviewer, lalu patch.
4. Fixture: bahan + panduan `level-8-fixture-panduan.md`. User membuat file sumber dan link di Excel 2021, Save, upload. Uji juga satu file yang dipindah ke folder lain (link putus, nilai cache tetap) untuk membuktikan penilaian tidak bergantung path absolut.
5. PR, merge, cek Production, tandai selesai.

## Review Triage Log
- Review gabungan (2026-12-04): 0 blocker, 3 should-fix (not_hard_coded di linkChecks + aturan `*0`, Web.Contents untuk OneDrive/SharePoint, buang `?…#…` dari nama file), nit (ODBC DBQ, alasan khusus pivot dari query, sameFileName bersama, catatan Copy vs Cut) — diterapkan; 3-D ref dan defined name dilewati. User menyetujui teks. 9 fixture Excel 2021: semua skor sesuai harapan (termasuk link putus = 100, salinan = 0, range internal = 60). Dua asersi tes fixture diperbaiki: rentang drift guard P1 memuat sel jawaban I2:I4 (bug tes), dan cek "A2 kosong" dibuang karena beberapa file menyimpan log (Copy, celah yang diterima).
