# Panduan spike 7.1: timer Finish otomatis

Tujuannya membuktikan bahwa file Excel bisa menyimpan dan menutup dirinya sendiri saat waktu habis. Di spike ini waktunya dipercepat menjadi **2 menit**, dan file **tidak** mengirim apa pun ke server.

## 1. Siapkan file uji (sekali saja)

1. Buat folder baru, misalnya `C:\ExcelPractice\spike-7-1`. Taruh di folder kerja yang sudah jadi Trusted Location (panduan Setup), supaya macro langsung jalan.
2. Unduh dua file dari branch `claude/laughing-shannon-vnoryl` folder `assets/templates/vba/spike-7-1/`:
   - `modTimerSpike.bas`
   - `ThisWorkbook-spike.txt`
3. Buka Excel 2021 → **Blank workbook**.
4. Tekan **Alt+F11** untuk membuka VBA editor.
5. **File → Import File…** → pilih `modTimerSpike.bas`. Module `modTimerSpike` muncul di kiri.
6. Di panel kiri, klik dua kali **ThisWorkbook**. Buka `ThisWorkbook-spike.txt` di Notepad, salin semua isinya, lalu tempel di jendela ThisWorkbook.
7. Tutup VBA editor. **File → Save As** → pilih **Excel Macro-Enabled Workbook (\*.xlsm)** → simpan sebagai `spike-timer.xlsm` di folder tadi.
8. Tutup file.

## 2. Cara menjalankan satu tes

1. Buka `spike-timer.xlsm`. Status bar di kiri bawah menampilkan **Sisa waktu 1:59**, lalu terus berkurang.
2. Lakukan langkah tes (tabel di bawah) dan tunggu sampai waktu habis.
3. Catat apa yang terjadi.
4. Sebelum tes berikutnya: buka file lagi. Kalau file langsung tertutup sendiri (deadline lama sudah lewat), itu memang Tes 6. Untuk mereset: buka file sambil menahan **Shift** (macro tidak jalan), tekan **Alt+F8** → pilih `ResetDeadline` → **Run**, lalu **Save** dan tutup. Buka lagi seperti biasa untuk mulai tes baru.

## 3. Daftar tes

| # | Langkah selama 2 menit | Yang dicatat |
|---|---|---|
| 1 | Diamkan saja | Apakah file tersimpan lalu Excel tertutup sendiri? |
| 2 | Sekitar 20 detik sebelum habis, klik sel A1 dan mulai mengetik tanpa menekan Enter. Biarkan sampai 30 detik setelah waktu habis, lalu tekan Enter | Apakah file tertutup selagi mengetik, atau baru setelah Enter? Apakah teks yang diketik ikut tersimpan? |
| 3 | Sekitar 20 detik sebelum habis, buka **Ctrl+1** (Format Cells) dan biarkan terbuka sampai 30 detik setelah waktu habis, lalu klik **Cancel** | Kapan file tertutup? |
| 4 | Sebelum waktu habis, buka workbook kosong lain (**Ctrl+N**) dan ketik sesuatu di sana tanpa disimpan | Hanya `spike-timer.xlsm` yang tertutup, workbook lain tetap terbuka? |
| 5 | Sekitar 1 menit setelah dibuka, tutup `spike-timer.xlsm` (Excel tetap terbuka dengan workbook lain). Tunggu 2 menit | Apakah file terbuka lagi sendiri? (Seharusnya **tidak**.) |
| 6 | Setelah Tes 5, buka lagi `spike-timer.xlsm` tanpa reset | Apakah file langsung tersimpan dan tertutup? |

Kalau ada kotak pesan error, ambil screenshot atau catat teksnya.

## 4. Kirim hasilnya

1. Upload `timer-log.txt` (ada di folder yang sama) ke `assets/templates/vba/spike-7-1/hasil/` di branch kerja.
2. Tulis hasil tiap tes di chat, misalnya: "Tes 2: tertutup baru setelah Enter, teks tersimpan".
