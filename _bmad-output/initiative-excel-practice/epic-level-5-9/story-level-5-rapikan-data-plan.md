---
title: 'Level 5 Rapikan data'
type: 'feature'
ticket: 2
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

Modul `05-rapikan-data`: membersihkan data mentah produksi. Jatah hint 2.

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Item (draf)

- **P1 Spasi dan huruf:** `TRIM`, `PROPER`/`UPPER`, `CLEAN`.
- **P2 Potong teks:** `LEFT`, `MID`, `RIGHT`, `FIND`, `LEN` (misalnya kode batch "LN2-0315-A").
- **P3 Tanggal:** `DATE`, `YEAR`/`MONTH`/`DAY`, `TEXT`, `DATEDIF`/selisih hari, `EDATE`.
- **P4 Duplikat:** Remove Duplicates (dinilai dari hasil: jumlah baris unik, cek `UNIQUE` tidak wajib) serta `COUNTIF` untuk menandai duplikat.
- **P5 Power Query dasar:** dinilai dari tabel hasil (`is_table`, nilai sel). Langkah query diajarkan di Materi.
- **Test:** campuran P1–P5.

## Checker baru (kemungkinan)

Pemeriksaan nilai tanggal dan teks hasil. Untuk Remove Duplicates: jumlah dan isi baris yang tersisa. Detailnya menyesuaikan hasil spike 6.1 (tanggal dan Power Query).

## Topik pelajaran

TRIM/CLEAN, potong teks, fungsi tanggal, Remove Duplicates, Power Query dasar.

## Review Triage Log
- Review gabungan (2026-12-04): 0 blocker, 4 should-fix (catatan locale TEXT, tanggal jelas di pelajaran, Ctrl+Shift+3, isTable di P5 Q1), 5 nit — semua diterapkan. User menyetujui semua teks 6.2 termasuk 2 hint/soal, Test tanpa Power Query, kapital dicek lewat fungsi, dan pesan 'Level 5 complete — Level 6 is coming soon'.
- Fixture Excel 2021 (2026-12-04): 5 file user lulus. l05-p5-tanpa-upper ternyata skor 0, bukan 50: tanpa UPPERCASE, Table.Distinct (peka huruf) menyisakan 7 baris (G1:J8). Ekspektasi disesuaikan dengan perilaku Excel asli.
