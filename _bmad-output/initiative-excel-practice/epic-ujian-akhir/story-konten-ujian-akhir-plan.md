---
title: "Konten Ujian Akhir"
ticket: 4
status: built
---

## Rencana 7.4 Konten Ujian Akhir

Keputusan user (2026-12-24):
- 3 file sumber (pola L08): satu `.xlsm` UA berisi sheet Produksi (log harian), Downtime (log mesin), Master Mesin (lookup); peserta memindahkan tiap sheet ke file sendiri, nama bebas (`ANY_SOURCE`).
- Poin 15/25/20/40: Rapikan data 15 · Rumus lintas file (XLOOKUP/SUMIFS, `external_link`) 25 · Pivot dari file lain 20 (`pivot_source_external` + `pivot_values`) · Summary 40 (KPI 10, before/after 10, Top N 10, grafik 5 `chart_present`, CF 5 `conditional_format`).
- Gerbang: Start UA terbuka setelah Test L09 lolos.
- Tanpa hint: item berjatah 0 dikecualikan dari aturan 1–3 hint (menutup catatan parked 3.4/3.10).

Lingkup:
1. Modul `src/content/final-exam/` (bukan level ke-10): bank ≥20 skenario manufaktur (pabrik, lini, mesin, produk), generator seed baru per percobaan, satu item `UA` 100 poin, tanpa Materi/hint.
2. Registry: `FINAL_EXAM.underConstruction = false`; Start mengenali `UA` (template v2, deadline dari DB, `WHE_DeadlineUtc`), gerbang L09-T lolos; progres/dashboard menampilkan kartu UA.
3. Penilaian memakai checker yang ada; tidak ada checker baru kecuali bila rapikan data butuh.
4. Teks (`story-ujian-akhir-teks.md`) untuk persetujuan user; panduan fixture Excel 2021 untuk user; tes emas dari fixture; `all-items.test.ts` mencakup UA.
5. Verifikasi Excel penuh setelah merge: Start UA di Preview (dev override `final_exam_time_limit_s` pendek), Finish otomatis saat waktu habis, kiriman sesudah deadline+30 s ditolak `TIME_LIMIT_PASSED`.

Tanpa migrasi (kecuali gerbang butuh — dicek implementer).

## Hasil build (2026-12-26)

- Teks disetujui user; fixture `ua-correct.xlsm` disimpan Excel 2021 oleh user: tes emas lulus (Excel tidak menampilkan dialog perbaikan).
- tsc, lint bersih; vitest 3018 lulus, 160 dilewati (env-gated).
- Sisa untuk setelah merge: Start UA di Preview/Production, Finish otomatis, penolakan TIME_LIMIT_PASSED. Batas lolos 90 dan status Lulus di 7.5.
