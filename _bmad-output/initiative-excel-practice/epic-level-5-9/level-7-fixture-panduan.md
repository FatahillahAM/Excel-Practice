# Panduan fixture Excel 2021 untuk Level 7 (PivotTable)

Berbeda dengan Level 6, di Level 7 **user yang membuat PivotTable** (beserta PivotChart dan Slicer) di Excel 2021. Kode tidak bisa menulis PivotTable "asli Excel". Varian buatan kode (`src/adapters/workbook/__fixtures__/pivot-parts.ts`) meniru struktur file yang disimpan Excel, dan fixture ini membuktikan bahwa file Excel yang asli dinilai sama.

Fixture Excel dibuat untuk semua item karena tiap item memakai bagian Pivot yang berbeda: filter halaman, dua Values, PivotChart, dan Slicer.

Sampai kedelapan file di bawah di-commit, tes golden Excel 2021 di `src/content/levels/07-pivot/golden.test.ts` dilewati dengan alasan "not committed yet". Kalau hanya sebagian file dari satu item yang di-commit, tes golden gagal.

## 1. File awal

Kedelapan file sudah ada di `src/content/levels/07-pivot/__fixtures__/bahan/` (seed 7, skenario `minuman-segar-abadi`). Isinya file soal seperti saat Start, belum dikerjakan. Kalau perlu dibuat ulang:

```
WRITE_L07_FILES=src/content/levels/07-pivot/__fixtures__/bahan npx vitest run src/content/levels/07-pivot/__fixtures__/write-blanks.test.ts
```

## 2. Langkah umum (semua file)

1. Salin file dari folder `bahan` ke folder mana saja di laptop.
2. Buka di Excel 2021. Kalau ada **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
3. Di sheet **Data**, klik satu sel di tabel A1:F… lalu pilih **Insert → PivotTable**. Pastikan range-nya mencakup seluruh tabel (header sampai baris terakhir), pilih **Existing Worksheet**, isi Location `Data!$H$3`, lalu **OK**.
4. Seret field sesuai tabel di bagian 3. Untuk mengubah Sum/Count/Average, klik field di Values → **Value Field Settings**.
5. Jangan mengubah data A:F, sel N2:O2, nama sheet, atau nama file. Jangan menambah sheet.
6. **Ctrl+S** (tetap `.xlsm`) lalu tutup.

## 3. Isi tiap file dan hasil yang diharapkan

| File | Data | Yang dibuat | Skor | Benar | Alasan |
|---|---|---|---|---|---|
| `l07-p1-correct.xlsm` | A1:F21 | Rows **Produk**, Values **Sum of Jumlah** | 100 | 2 of 2 | — |
| `l07-p1-jumlah-di-rows.xlsm` | A1:F21 | Rows **Produk** lalu **Jumlah** (Jumlah ikut diseret ke Rows, Values kosong) | 0 | 0 of 2 | Q1 "Jumlah ada di Rows, seharusnya di Values."; Q2 "Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal." |
| `l07-p2-correct.xlsm` | A1:F17, O2 `Soda Jeruk 330 ml` | Rows **Mesin**, Columns **Shift**, Filters **Produk** (pilih satu item: Soda Jeruk 330 ml), Values **Sum of Jumlah** | 100 | 3 of 3 | — |
| `l07-p3-correct.xlsm` | A1:F21 | Rows **Mesin**, Values **Count of Kode Batch** lalu **Average of Cacat** (dua field, urutan bebas) | 100 | 2 of 2 | — |
| `l07-p3-cacat-sum.xlsm` | A1:F21 | Sama, tapi Cacat dibiarkan **Sum** | 0 | 0 of 2 | Q1 "Cacat di Values masih dihitung dengan Sum, seharusnya Average. Ubah lewat Value Field Settings."; Q2 alasan susunan seperti di atas |
| `l07-p4-correct.xlsm` | A1:F21 | Rows **Produk**, Values **Sum of Cacat**; lalu **PivotTable Analyze → PivotChart → Column → Clustered Column** (letak grafik bebas) | 100 | 3 of 3 | — |
| `l07-p5-correct.xlsm` | A1:F23, O2 `Pagi` | Rows **Mesin**, Values **Sum of Jumlah**; **PivotTable Analyze → Insert Slicer → Shift**, lalu klik **Pagi** saja di Slicer | 100 | 3 of 3 | — |
| `l07-t-correct.xlsm` | A1:F19, O2 `Filler A` | Rows **Produk**, Columns **Shift**, Filters **Mesin** (pilih Filler A), Values **Cacat** diubah ke **Average**; PivotChart **Clustered Column**; Slicer **Produk** dengan semua item terpilih | 100 | 6 of 6 | — |

Catatan cek cepat:
- Filter halaman (P2, Test): setelah memilih item, sel di samping nama filter harus menampilkan nama item itu, bukan `(All)` atau `(Multiple Items)`.
- Slicer (P5): hanya tombol **Pagi** yang berwarna. Slicer Test: semua tombol berwarna (klik **Clear Filter** kalau ada yang tidak).
- Jangan menyalakan Show Values As, subtotal tambahan, atau mengubah nama field di Values. Nama default ("Sum of Jumlah" dan sejenisnya) boleh dibiarkan.

## 4. Upload

Upload kedelapan file hasil simpan Excel (nama tetap sama) ke folder `src/content/levels/07-pivot/__fixtures__/` (bukan `bahan/`) di branch kerja tiket ini (GitHub → **Add file → Upload files** → commit ke branch itu). Beri tahu agent; tes golden Excel 2021 akan berjalan dan harus hijau. Kalau ada yang merah, kemungkinan besar penyebabnya tata letak yang belum pernah dilihat pembaca (misalnya layout compact atau filter halaman). Agent akan menyesuaikan adapter, bukan mengubah angka harapan.
