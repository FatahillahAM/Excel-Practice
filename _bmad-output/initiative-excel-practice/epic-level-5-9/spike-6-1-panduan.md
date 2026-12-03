# Panduan spike 6.1: membuat 6 file di Excel 2021

File bahan (data sudah terisi) ada di `src/adapters/workbook/__fixtures__/spike-6-1/bahan/`. Unduh semuanya ke **satu folder yang sama** di laptop atau PC kantor.

Cara mengerjakan setiap file:
- Buka file bahan di Excel 2021 dan ikuti langkahnya.
- Simpan dengan **File > Save As > Excel Macro-Enabled Workbook (\*.xlsm)** dan nama yang tertulis di judul langkah. Pengecualian: `sumber.xlsx` disimpan tetap sebagai `.xlsx`.

## 1. pivot.xlsm (dari `pivot.xlsx`)

1. Klik salah satu sel data, lalu **Insert > PivotTable > New Worksheet > OK**.
2. Seret **Lini** ke Rows dan **Output** ke Values. Pastikan tertulis "Sum of Output".
3. Seret **Shift** ke Columns.
4. Klik di dalam PivotTable, lalu **PivotTable Analyze > PivotChart > Clustered Column > OK**.
5. **PivotTable Analyze > Insert Slicer**, centang **Lini**, lalu OK. Klik "Lini 2" di slicer supaya pivot terfilter.
6. Simpan sebagai `pivot.xlsm`.

## 2. powerquery.xlsm (dari `powerquery.xlsx`)

1. Klik sel data, lalu **Data > From Table/Range**. Centang **My table has headers** lalu OK. Power Query Editor akan terbuka.
2. Klik kolom **Kode**, lalu **Transform > Format > Trim**, lalu **Format > UPPERCASE**.
3. Klik kolom **Mesin**, lalu **Transform > Format > Trim**, lalu **Format > Capitalize Each Word**.
4. Pilih kolom Kode, lalu **Home > Remove Rows > Remove Duplicates**.
5. **Home > Close & Load**. Hasilnya muncul sebagai tabel di sheet baru.
6. Simpan sebagai `powerquery.xlsm`.

## 3. sumber.xlsx dan link.xlsm (dua file, satu folder)

1. Buka `sumber.xlsx` dan biarkan tetap terbuka. Tidak perlu diubah.
2. Buka `link.xlsx`. Di sel **B2**, ketik:
   `=SUMIFS([sumber.xlsx]Sumber!$D:$D,[sumber.xlsx]Sumber!$B:$B,A2)`
   lalu salin ke B3:B4.
3. Masih di `link.xlsx`, buat Pivot dari file lain:
   1. Klik **Insert > PivotTable > From External Data Source > Choose Connection**.
   2. Pilih **Browse for More**, lalu pilih `sumber.xlsx` dan sheet **Sumber$**.
   3. Pilih **New Worksheet**.
   4. Seret **Lini** ke Rows dan **Output** ke Values.
4. Simpan sebagai `link.xlsm`, lalu tutup kedua file.

## 4. chart-cf.xlsm (dari `chart-cf.xlsx`)

1. Pilih kolom **Tanggal** dan **Output** (A1:A25 dan D1:D25, tahan Ctrl), lalu **Insert > Line Chart > Line**.
2. Pilih D2:D25, lalu **Home > Conditional Formatting > Highlight Cells Rules > Less Than**, isi **700**, lalu OK.
3. Masih di D2:D25, pilih **Conditional Formatting > Data Bars > Gradient Fill** (warna bebas).
4. Simpan sebagai `chart-cf.xlsm`.

## 5. tanggal.xlsm (dari `tanggal.xlsx`)

1. Isi rumus di baris 2, lalu salin ke bawah sampai baris 9:
   - **D2:** `=C2-B2` (lama hari)
   - **E2:** `=TEXT(B2,"dd-mm-yyyy")`
   - **F2:** `=DATE(YEAR(B2),MONTH(B2)+1,1)`
   - **G2:** `=MID(A2,5,4)`
2. Tekan **Ctrl+Alt+F9**, lalu simpan sebagai `tanggal.xlsm`.

## Upload

Upload 6 file hasil ke `src/adapters/workbook/__fixtures__/spike-6-1/`:
- `pivot.xlsm`
- `powerquery.xlsm`
- `sumber.xlsx`
- `link.xlsm`
- `chart-cf.xlsm`
- `tanggal.xlsm`

Upload ke folder `spike-6-1/` itu sendiri, bukan ke `bahan/`. Kalau ada langkah yang gagal atau tampilannya berbeda, lewati saja langkah itu dan catat nomornya.
