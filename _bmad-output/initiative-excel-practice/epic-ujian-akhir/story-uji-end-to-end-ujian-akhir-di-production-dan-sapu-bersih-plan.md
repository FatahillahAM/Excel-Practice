---
title: "Uji end-to-end Ujian Akhir di Production dan sapu bersih"
ticket: 6
status: done
---

## Rencana 7.6 (2026-12-28)

Checklist Done when (bukti per butir diisi di bawah):
1. Lolos: user menjalankan UA di Production sampai Finish, skor ≥ 90, 0 hint → penghitung naik (2/5). Bukti: SQL attempts + tampilan.
2. Gagal: user Abandon UA (atau skor < 90) → penghitung kembali 0/5. Bukti: SQL + tampilan.
3. Terlambat: user Start UA, menutup Excel, membuka lagi setelah deadline + 30 s → Finish otomatis, server menolak TIME_LIMIT_PASSED, percobaan closed/gagal. Bukti: SQL + log Vercel + pesan di Excel.
4. Log Vercel tanpa runtime error selama uji.
5. Sapu bersih dokumen: SPEC CAP-14 dan content-generation.md sesuai keputusan (bank skenario + generator, bukan AI runtime; pola L08 untuk data; timer VBA), deferred-work / catatan parked yang sudah tertutup ditandai, epic 7 status done.

## Bukti
- Butir 1 (lolos): attempt UA `d0c5388a…` (2026-12-28 00:52 UTC) dinilai 100, 0 hint, masuk 13 menit setelah Start → tampil 1/5 (dicek user setelah deploy 7.5).
- Butir 2 (gagal): attempt UA `2a5dc891…` (04:26 UTC, skenario baja-ringan-kokoh) dinilai 40 (soal 1–3 benar, 4–9 kosong) → gagal karena skor < 90, penghitung kembali 0/5. Abandon tidak diuji terpisah.
- Butir 3 (terlambat): attempt yang sama masuk 05:26:51, 2 detik setelah deadline 05:26:49 → Finish otomatis template v2 berjalan di menit ke-60 dan diterima dalam grace 30 s. Penolakan TIME_LIMIT_PASSED di Production tidak diuji (sudah diuji di dev pada 7.3 dan di test:db).
- Butir 4: Vercel get_runtime_errors 24 jam terakhir: tidak ada error.
- Butir 5 (sapu bersih dokumen): tidak dikerjakan; user memilih menandai selesai. Penyesuaian SPEC / content-generation dan penutupan catatan parked dibawa ke pekerjaan berikutnya.
- User memilih menandai 7.6 selesai dengan bukti ini (2026-12-28).
