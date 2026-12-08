---
type: epic
title: "Level 5–9 (Next)"
parent: initiative-excel-practice
covers: [CAP-13]
after: []
assignee: ""
risk: high
status: done
---

# Level 5–9 (Next)

## Description

Level 5–9 (Rapikan data, Rumus modern, Pivot, Lintas file, Summary) dimainkan dengan alur Exam yang sama, skenarionya dibuat AI saat runtime, dan label Under Construction hilang.

## Outcome

Kurikulum lengkap menuju Ujian Akhir; sinyalnya CAP-13 di spec.

## Requirements

- R1 — Kelima level (5–9) bisa dimainkan dari Start sampai Results dengan alur Exam yang sama; 5 Practice + 1 Test per level, jatah hint 2/2/2/1/1 (level-curriculum.md).
- R2 — Data dan kunci jawaban dibuat generator per percobaan; soal hanya fungsi Office 2021 (level-curriculum.md › Batas fungsi).
- R3 — PivotTable, PivotChart, dan Slicer dinilai menurut pivot-grading.md setelah spike (CAP-13).
- R4 — File sumber Level 8 dikerjakan di folder kerja lokal; external link tetap jalan di laptop dan PC kantor (CAP-13, CAP-16).
- R5 — Hasil Power Query, grafik, dan conditional formatting dinilai dari file sesuai hasil spike.
- R6 — Setiap Practice punya Materi dan setiap level punya halaman pelajaran di menu Materi.
- R7 — Label Under Construction hilang untuk Level 5–9; lulus Test Level 4 membuka Level 5.

## Done when

1. Kelima level bisa dimainkan dari Start sampai Results tanpa perubahan pada mesin Exam, penilaian, streak, atau UI peta level.
2. Skenario dari bank saat build, terikat ke skema generator (Decision 2026-12-03; AI runtime dipindah ke Ujian Akhir).
3. PivotTable dinilai menurut `pivot-grading.md` setelah spike Pivot disetujui; file sumber Level 8 bekerja di folder kerja lokal di laptop dan PC kantor.
4. Semua di atas berjalan di Production.

## Boundaries

Konten Level 5–9 dan adapter AI. Bukan: Ujian Akhir (epic 7).

## References

- parent — _bmad-output/initiative-excel-practice/initiative-excel-practice.md
- spec — _bmad-output/specs/spec-excel-practice/SPEC.md, CAP-13
- curriculum — _bmad-output/specs/spec-excel-practice/level-curriculum.md
- content — _bmad-output/specs/spec-excel-practice/content-generation.md
- pivot — _bmad-output/specs/spec-excel-practice/pivot-grading.md
- architecture — _bmad-output/planning-artifacts/architecture/architecture-excel-practice-2026-10-22/ARCHITECTURE-SPINE.md, sections AD-2, AD-10 dan Deferred

## Notes

- Decision: 6.2 selesai — Level 5 di Production (L05-P1 graded, hintQuota 2), log Vercel tanpa warning/error; PR #45 CI hijau (user, 2026-12-03).
- Decision: 6.3 selesai — Level 6 terbuka setelah Test L05 lulus (100), L06-P1 graded 100, penilaian tanpa restart; L7–9 Under Construction dan Materi 5 topik dicek user di Production; PR #46 CI hijau (user, 2026-12-03).
- Decision: 6.4 selesai — Level 7 Pivot di Production: L07-P1–P5 dan Test 100, penilaian tanpa restart, log Vercel 24 jam tanpa runtime error; 8 fixture Excel 2021 hijau; PR #47 (user, 2026-12-04).
- Decision: 6.5 selesai — Level 8 Lintas file di Production: L08-P1, P3–P5 dan Test 100 (P2 0 karena attempt lama mengunci nama file), penilaian tanpa restart, log Vercel 24 jam tanpa runtime error; 9 fixture Excel 2021 hijau; PR #48. Nama file dan sheet sumber dibuat bebas lewat PR #49 (user, 2026-12-07).
- Decision: 6.6 selesai — Level 9 Summary di Production: L09-P1–P5 dan Test 100, penilaian grafik dan conditional formatting tanpa restart, log Vercel 24 jam tanpa runtime error; 7 fixture Excel 2021 hijau; PR #50 (user, 2026-12-08).
- Decision: 6.7 selesai — uji end-to-end Production: Test L04–L09 lulus 100, semua P1–P5 dan Test level 5–9 graded, hintQuota 2/2/2/1/1, Level 8 jalan di laptop dan PC kantor, teks akhir "Level 9 complete — Ujian Akhir is coming soon" disetujui, Materi 5–9 terbaca; deferred-work tanpa entri epic 6; all-items mencakup L01–L09. Epic Level 5–9 selesai (user, 2026-12-08).

- Decision: spike 6.1 selesai — semua fitur terbaca dari Excel 2021. pivot-grading: struktur (field/area/agregasi) + nilai; PivotChart dan Slicer cek keberadaan pada field yang benar. Power Query: tabel hasil + langkah M kunci (menggantikan Decision PQ sebelumnya). Level 8: external link rumus sebagai inti, Pivot dari file lain dinilai struktur + Materi Change Data Source. Parser dibuat di tiket level pemakainya (user, 2026-12-03).

- Decision: skenario Level 5–9 memakai bank skenario saat build seperti Level 1–4, bukan AI runtime; AI runtime (Claude API) dipindah ke epic Ujian Akhir. Mengubah SPEC CAP-13 / content-generation.md (user, rekomendasi agent, 2026-12-03).
- Decision: Power Query dinilai dari tabel hasilnya; langkah query diajarkan lewat Materi dan Tips; final setelah spike (user, 2026-12-03).
- Decision: Level 5–6 dirilis lebih dulu; Level 7–9 setelah spike disetujui (user, 2026-12-03).

- Waits on epic-konten-level-1-4 because: memakai pola modul level yang sudah terbukti.
- Open question: persetujuan penilaian Pivot berlapis, menunggu spike dengan file Office 2021 sebelum Level 7.
