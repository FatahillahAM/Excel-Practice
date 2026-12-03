---
title: 'Uji end-to-end di Production dan sapu bersih'
type: 'chore'
ticket: '7'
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

Tutup epic Level 5–9: buktikan Done when di Production, lalu rapikan sisa pekerjaan.

## Checklist (user menjalankan, agent mengumpulkan bukti dari SQL prod dan log Vercel)

| # | Langkah | Bukti |
|---|---|---|
| A | Test L04 lulus, Level 5 terbuka, label Under Construction hilang untuk 5–9 | UI dan SQL |
| B | Setiap level 5–9: P1–P5 dan Test dimainkan sampai Results | SQL graded |
| C | Jatah hint 2/2/2/1/1 sesuai level | SQL snapshot `hintQuota` |
| D | Level 8 jalan di laptop dan PC kantor | laporan user |
| E | Lulus Test L09: pesan akhir menuju Ujian Akhir | UI |
| F | Materi Level 5–9 bisa dibaca | UI |

## Sapu bersih

- Disposisi entri `deferred-work.md` epic 6.
- `all-items.test.ts` mencakup L01–L09.
- Teks akhir yang sekarang berbunyi "Level 4 complete — Level 5 is coming soon" diganti dengan teks untuk akhir Level 9 (perlu persetujuan teks).

## Review Triage Log
