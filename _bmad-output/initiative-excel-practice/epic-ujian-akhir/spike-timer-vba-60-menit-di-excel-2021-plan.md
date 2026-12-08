---
title: 'Spike timer VBA 60 menit di Excel 2021'
type: 'spike'
ticket: 1
created: '2026-12-08'
status: in-progress
---

## Intent

Buktikan `Application.OnTime` di workbook .xlsm bisa menjalankan "Finish otomatis" (simpan, tutup seperti aturan Finish) tepat di deadline UTC yang tersimpan di file, dan catat kapan ia terlambat atau gagal. Hasilnya pola timer untuk template v2 (7.3).

## Bahan

- `assets/templates/vba/spike-7-1/modTimerSpike.bas` (deadline 2 menit, tick 15 detik, log ke `timer-log.txt`).
- `assets/templates/vba/spike-7-1/ThisWorkbook-spike.txt` (Workbook_Open / BeforeClose).
- Panduan user: `spike-7-1-panduan.md`.

## Pertanyaan yang dijawab

1. Diam: Finish otomatis jalan, terlambat berapa detik?
2. Sedang mengetik di sel (edit mode) saat deadline: kapan jalan?
3. Dialog (Format Cells) terbuka saat deadline: kapan jalan?
4. Workbook lain terbuka: hanya file ini yang tertutup?
5. File ditutup sebelum deadline: Excel tidak membuka file itu lagi?
6. File dibuka lagi setelah deadline lewat: langsung Finish otomatis?

## Hasil (diisi setelah spike)

| # | Hasil | Bukti |
|---|---|---|
| 1 | Lulus: jalan tepat di deadline (terlambat 0 s), simpan, Excel ditutup | log 13:15–13:17 |
| 2 | Lulus dengan catatan: OnTime menunggu edit mode selesai; tertutup setelah Enter (terlambat 9 s), teks yang diketik ikut tersimpan | log 13:28–13:30, laporan user |
| 3 | Lulus: dialog terbuka menunda Finish otomatis sampai dialog ditutup, lalu langsung jalan (terlambat 7 s) | log 13:34–13:36, laporan user |
| 4 | Lulus: workbook lain terbuka → hanya file ini ditutup | log 13:36:58 `other open = True`, `close this workbook only` |
| 5 | Lulus: BeforeClose membatalkan OnTime, file tidak terbuka lagi | log 13:34:08 `timer cancelled on close`, tidak ada baris sampai reset |
| 6 | Lulus: dibuka setelah deadline lewat langsung simpan dan tutup | log 13:22–13:23, 13:30:38 |

Catatan: file yang deadline-nya lewat tidak bisa dibuka untuk diperbaiki tanpa mematikan macro (Trusted Location mengabaikan Shift); reset lewat folder non-trusted → Advanced Properties → hapus `WHE_DeadlineUtc`. Untuk v2 ini perilaku yang diinginkan.

**Kesimpulan untuk template v2 (7.3):**
- Pola dipakai: deadline UTC di custom property (ditulis server saat Start), `GetSystemTime` untuk UTC, tick `OnTime` ≤15 s yang juga mengisi status bar "Sisa waktu", `Workbook_Open` mulai/cek deadline, `Workbook_BeforeClose` membatalkan OnTime.
- Di deadline v2 memanggil Finish (kirim ke server) tanpa kotak pesan yang menahan; aturan tutup sama dengan Finish.
- Edit mode dan dialog menunda Finish otomatis sampai user selesai (beberapa detik); server tetap pemegang batas: kiriman setelah deadline + toleransi kecil ditolak (7.2 menentukan toleransinya).
- File yang dibuka setelah deadline langsung Finish otomatis.

## Review Triage Log
