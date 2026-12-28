---
type: epic
title: "Ujian Akhir (Next)"
parent: initiative-excel-practice
covers: [CAP-14]
after: []
assignee: ""
risk: high
status: done
---

# Ujian Akhir (Next)

## Description

Ujian Akhir: beberapa file data mentah menjadi laporan multi-sheet + Summary + Pivot dari file lain, dengan batas 60 menit, tanpa hint, dan penghitung 5 lolos berturut-turut.

## Outcome

El Zavier membuktikan kelulusan; sinyalnya success signal Akhir di spec.

## Requirements

- R1 (CAP-14): satu percobaan = beberapa data mentah → laporan multi-sheet + Summary + Pivot dari file lain, dinilai otomatis.
- R2 (CAP-14): tiap percobaan memakai skenario dan data yang berbeda total dari percobaan sebelumnya.
- R3 (CAP-14, exam-bridge › Batas waktu): sisa waktu tampil di layar; di menit 60 file otomatis dikirim dan Excel ditutup (aturan Finish); server menutup percobaan di menit 60, kiriman sesudahnya ditolak dan dihitung tidak lolos.
- R4 (CAP-14, CAP-7): jatah hint 0.
- R5 (CAP-14, Success Akhir): lolos = ≤60 menit, 0 hint, skor ≥90; penghitung naik hanya bila berturut-turut, reset ke nol saat gagal; status Lulus pada hitungan ke-5.
- R6 (CAP-12, CAP-11): percobaan Ujian Akhir ikut streak dan rekor waktu.

## Done when

1. Tiap percobaan memakai skenario runtime dan data yang berbeda total dari percobaan sebelumnya.
2. Sisa waktu tampil di layar percobaan; pada menit ke-60 file otomatis dikirim dan dinilai apa adanya; upload sesudahnya ditolak.
3. Lolos = ≤60 menit, 0 hint, skor ≥90; penghitung naik hanya bila berturut-turut dan reset ke nol saat gagal; status Lulus muncul pada hitungan ke-5.
4. Semua di atas berjalan di Production.

## Boundaries

Ujian Akhir saja. Bukan: Level 5–9 (epic 6).

## References

- parent — _bmad-output/initiative-excel-practice/initiative-excel-practice.md
- spec — _bmad-output/specs/spec-excel-practice/SPEC.md, CAP-14
- bridge — _bmad-output/specs/spec-excel-practice/exam-bridge.md, section Batas waktu Ujian Akhir
- architecture — _bmad-output/planning-artifacts/architecture/architecture-excel-practice-2026-10-22/ARCHITECTURE-SPINE.md, sections AD-5 (state closed) dan Deferred

## Notes

- Decision: skenario Ujian Akhir memakai bank skenario + generator saat build (≥20 skenario, data dari seed baru tiap percobaan), bukan AI runtime Claude API. Mengubah SPEC CAP-14 / content-generation.md (user, rekomendasi agent, 2026-12-08).
- Decision: data mentah dikirim dengan pola Level 8 — satu .xlsm berisi beberapa sheet data, peserta memindahkan tiap sheet ke file sendiri (nama bebas); tanpa unduhan zip (user, 2026-12-08).
- Decision: batas 60 menit ditegakkan server (deadline, tolak kiriman terlambat) dan template v2 dengan timer VBA Application.OnTime yang menjalankan Finish otomatis; diawali spike di Excel 2021 (user, 2026-12-08).
- Decision: 7.1 selesai — timer VBA OnTime terbukti di Excel 2021 (6/6 tes: tepat waktu, edit mode/dialog menunda beberapa detik, workbook lain tetap terbuka, BeforeClose membatalkan, buka setelah deadline langsung Finish); pola dipakai di template v2 (user, 2026-12-08).
- Decision: 7.2 selesai — deadline_at (trigger DB, UA saja), pagar status deadline + 30 s, close_expired_attempt saat disentuh tanpa cron, kode TIME_LIMIT_PASSED, WHE_DeadlineUtc saat Start, hitung mundur; migrasi 20261208000001 di dev lalu prod (diverifikasi), CI hijau; PR #51 (user, 2026-12-08).
- Decision: 7.3 selesai — template v2 (exam.v2.xlsm: modTimer, FinishAuto, TIME_LIMIT_PASSED) dipakai semua item baru, sidik jari v2 terdaftar, kiriman dicocokkan dengan template_version attempt; laptop check Preview lulus (hitung mundur, Finish otomatis diterima), CI hijau; PR #52 (user, 2026-12-24).
- Decision: 7.4 selesai — modul final-exam (22 skenario, 3 sheet sumber dipindah ke file sendiri, 9 soal 15/25/20/40, tanpa hint), gerbang L09-T lolos, addWorksheets + app.xml; tes emas Excel 2021 lulus, CI hijau, PR #53; Production: UA dinilai 100, tanpa error runtime. Tes penolakan TIME_LIMIT_PASSED di Excel tidak dijalankan (tercakup tes kontrak/server) (user, 2026-12-28).
- Decision: 7.5 selesai — lolos UA = dinilai, skor ≥ 90, 0 hint, dalam batas waktu; gagal (termasuk terlambat, open lewat deadline, abandon) mereset penghitung; Lulus permanen pada 5 berturut-turut, UA tetap bisa di-Start; tampil n/5 di Results, History, Dashboard, peta; UA masuk Records; tanpa migrasi, CI hijau, PR #54; Production: 1/5 sesuai, tanpa error runtime (user, 2026-12-28).
- Decision: 7.6 selesai — bukti Production: lolos 100 (1/5), gagal skor 40 mereset ke 0/5, Finish otomatis menit ke-60 diterima dalam grace; Abandon dan penolakan TIME_LIMIT_PASSED tidak diuji ulang di Production; tanpa error runtime. Sapu bersih dokumen (SPEC, content-generation, catatan parked) belum dikerjakan dan dibawa ke pekerjaan berikutnya. Epic 7 selesai (user, 2026-12-28).

- Waits on epic-level-5-9 because: butuh Level 9 dan penilaian Pivot.
- Parked (dari epic 3, refactor sweep 3.10, 2026-11-19): setiap soal wajib punya 1–3 hint walau `hintQuota` level 0 (3.4); putuskan saat konten Ujian Akhir ditulis (hint opsional, atau tidak disimpan, bila jatah 0).
