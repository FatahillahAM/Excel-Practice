---
title: "Uji end-to-end Ujian Akhir di Production dan sapu bersih"
ticket: 6
status: in-progress
---

## Rencana 7.6 (2026-12-28)

Checklist Done when (bukti per butir diisi di bawah):
1. Lolos: user menjalankan UA di Production sampai Finish, skor ≥ 90, 0 hint → penghitung naik (2/5). Bukti: SQL attempts + tampilan.
2. Gagal: user Abandon UA (atau skor < 90) → penghitung kembali 0/5. Bukti: SQL + tampilan.
3. Terlambat: user Start UA, menutup Excel, membuka lagi setelah deadline + 30 s → Finish otomatis, server menolak TIME_LIMIT_PASSED, percobaan closed/gagal. Bukti: SQL + log Vercel + pesan di Excel.
4. Log Vercel tanpa runtime error selama uji.
5. Sapu bersih dokumen: SPEC CAP-14 dan content-generation.md sesuai keputusan (bank skenario + generator, bukan AI runtime; pola L08 untuk data; timer VBA), deferred-work / catatan parked yang sudah tertutup ditandai, epic 7 status done.

## Bukti
