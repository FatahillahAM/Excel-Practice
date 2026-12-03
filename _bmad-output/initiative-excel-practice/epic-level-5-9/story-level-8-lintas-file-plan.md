---
title: 'Level 8 Lintas file'
type: 'feature'
ticket: '5'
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

Percobaan dengan lebih dari satu file di folder kerja lokal (CAP-16). Materinya external link serta Pivot/Power Query dari file lain. Jatah hint 1. **Tergantung hasil spike 6.1.**

## Pola tetap (sama dengan Level 1–4)

- Modul `src/content/levels/0N-*/` lewat `defineLevelModule`: 5 Practice + 1 Test, maksimal 6 soal per item (B6:B12), total 100 poin, Test lulus ≥80.
- Bank skenario saat build (Decision 2026-12-03), minimal 10 skenario, domain manufaktur. Data dan kunci dihitung generator. Prompt menyebut baris data terakhir.
- Hanya fungsi Office 2021, tanpa fungsi M365. Teks dalam Bahasa Indonesia santai dengan istilah Excel di-markup.
- Setiap Practice punya 2–4 kartu Materi. Topik pelajaran level ini ditambahkan di menu Materi.
- Agent menyiapkan fixture Excel. User membuka di Excel 2021, Ctrl+Alt+F9, lalu Save. Re-save diverifikasi lewat `xl/calcChain.xml`.
- `all-items.test.ts` diperluas ke level ini. Tanpa migrasi. Teks disetujui user sebelum PR.
- Level N terbuka setelah Test Level N-1 lulus. Label Under Construction level ini hilang.

## Tambahan khusus level ini

- Download percobaan berisi workbook utama ditambah file sumber. Path link harus relatif ke folder kerja supaya tetap jalan di laptop dan PC kantor (uji user di kedua perangkat).
- Checker `external_link`: rumus merujuk file sumber (dari `externalLink*.xml`) dan nilainya cocok dengan kunci.
- Pivot/Power Query dari file lain: sumber data menunjuk ke file lain (pivot-grading.md lapis struktur).
- Kemungkinan butuh perubahan pada kontrak download multi-file. Kalau ternyata menyentuh mesin Exam, akan saya angkat ke user sebelum build, karena epic ini dibatasi tanpa perubahan mesin Exam.

## Topik pelajaran

External link dan Edit Links, path relatif, Pivot dari file lain, Power Query dari file lain.

## Review Triage Log
