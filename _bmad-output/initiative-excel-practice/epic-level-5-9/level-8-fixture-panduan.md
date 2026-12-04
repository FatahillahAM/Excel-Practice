# Panduan fixture Excel 2021 untuk Level 8 (Lintas file)

Di Level 8, user memindahkan log ke file sumber, lalu membuat external link, PivotTable dari file lain, dan query Power Query di Excel 2021.

Varian buatan kode meniru struktur file yang disimpan Excel:
- `src/adapters/workbook/__fixtures__/external-link-part.ts`, mengikuti file spike `link.xlsm`
- `pivot-parts.ts` dengan `connection`
- DataMashup Power Query

Fixture di panduan ini membuktikan bahwa file Excel yang asli dinilai sama.

Sampai file-file di bawah di-commit, tes golden Excel 2021 di `src/content/levels/08-lintas-file/golden.test.ts` dilewati dengan alasan "not committed yet". Kalau hanya sebagian file dari satu item yang di-commit, tes golden gagal.

Commit hanya file soal (`l08-*.xlsm`), dengan nama persis seperti di tabel. File sumber `sumber-l08-*.xlsx` tidak di-commit, karena penilaian tidak membacanya.

## 1. File awal

Kesembilan file sudah ada di `src/content/levels/08-lintas-file/__fixtures__/bahan/` (seed 7, skenario `minuman-segar-abadi`). Isinya file soal seperti saat Start, belum dikerjakan. Kalau perlu dibuat ulang, jalankan:

```
WRITE_L08_FILES=src/content/levels/08-lintas-file/__fixtures__/bahan npx vitest run src/content/levels/08-lintas-file/__fixtures__/write-blanks.test.ts
```

## 2. Langkah umum (semua file kecuali yang disebut lain)

1. Salin file dari folder `bahan` ke satu folder kerja, misalnya `Documents\Latihan`. Folder ini tidak dinilai, karena hanya nama file yang dicek.
2. Buka file di Excel 2021. Kalau muncul **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
3. Pindahkan log ke file sumber:
   - Di sheet **Data**, blok A1:F{n+1}. Barisnya ada di B4 sheet Instructions.
   - Tekan **Ctrl+X**, lalu **Ctrl+N**. Di workbook baru, klik **A1** dan tekan **Ctrl+V**.
   - Ganti nama sheet menjadi **Sumber**.
   - **File → Save As → Excel Workbook (*.xlsx)** dengan nama file di tabel, di folder yang sama. Biarkan file ini tetap terbuka.
4. Kerjakan soalnya di sheet Data file soal mulai kolom H, sesuai tabel di bagian 3. Untuk rumus, ketik `=`, pindah ke file sumber dengan **Ctrl+Tab**, klik atau blok selnya, lalu Enter.
5. Jangan mengubah sel label di H (atau L2:M2), nama sheet, atau nama file soal. Jangan menambah sheet.
6. **Ctrl+S** di file soal (tetap `.xlsm`). Simpan juga file sumbernya, lalu tutup keduanya.

## 3. Isi tiap file dan hasil yang diharapkan

| File | Sumber (Save As) | Yang dibuat | Skor | Benar | Alasan |
|---|---|---|---|---|---|
| `l08-p1-correct.xlsm` | `sumber-l08-p1.xlsx`, A1:F21 | I2 `=[sumber-l08-p1.xlsx]Sumber!E7`, I3 `…!E19`, I4 `…!E13`; I7 `=SUM([sumber-l08-p1.xlsx]Sumber!$E$2:$E$21)`, I8 sama untuk kolom F | 100 | 2 of 2 | none |
| `l08-p1-salinan.xlsm` (**sengaja salah**) | none: **jangan** Cut. Biarkan log di A1:F21 | I2 `=E7`, I3 `=E19`, I4 `=E13`, I7 `=SUM(E2:E21)`, I8 `=SUM(F2:F21)` (merujuk salinan di file ini) | 0 | 0 of 2 | Q1 "Rumus di I2 belum merujuk file lain. Data sumbernya harus diambil dari file sumber-l08-p1.xlsx, bukan dari sheet di file ini."; Q2 sama untuk I7 |
| `l08-p1-dipindah.xlsm` (**link putus**) | Kerjakan seperti `correct`, simpan, tutup kedua file. Lalu pindahkan `sumber-l08-p1.xlsx` ke folder lain (misalnya `D:\Arsip`), atau ganti namanya. Buka lagi file soal, pilih **Don't Update** (atau tutup peringatan link), Ctrl+S | none (nilai tersimpan tetap ada) | 100 | 2 of 2 | none |
| `l08-p2-correct.xlsm` | `sumber-l08-p2.xlsx`, A1:F21 | I2:I4 `=SUMIFS([sumber-l08-p2.xlsx]Sumber!$E:$E,[sumber-l08-p2.xlsx]Sumber!$B:$B,H2)` (salin ke bawah); J2:J4 `=COUNTIFS([…]Sumber!$B:$B,H2,[…]Sumber!$D:$D,$M$2)`. Kedua file harus tetap terbuka saat Ctrl+S (SUMIFS ke file tertutup jadi #VALUE!) | 100 | 2 of 2 | none |
| `l08-p3-correct.xlsm` | `sumber-l08-p3.xlsx`, A1:F15 | I2:I5 `=XLOOKUP(H2,[sumber-l08-p3.xlsx]Sumber!$A$2:$A$15,[…]Sumber!$C$2:$C$15)`; J2:J5 `=INDEX([…]Sumber!$F$2:$F$15,MATCH(H2,[…]Sumber!$A$2:$A$15,0))` | 100 | 2 of 2 | none |
| `l08-p4-correct.xlsm` | `sumber-l08-p4.xlsx`, A1:F21, lalu **tutup** file sumber | Klik H3 di Data → **Insert → PivotTable → From External Data Source → Choose Connection → Browse for More** → pilih `sumber-l08-p4.xlsx` → tabel `Sumber$` → **Existing Worksheet** `Data!$H$3`. Rows **Mesin**, Values **Sum of Jumlah** | 100 | 3 of 3 | none |
| `l08-p4-range-internal.xlsm` (**sengaja salah**) | none: **jangan** Cut | Insert → PivotTable dari range A1:F21 di file ini, Existing Worksheet `Data!$H$3`, Rows **Mesin**, Values **Sum of Jumlah** | 60 | 2 of 3 | Q1 "PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file sumber-l08-p4.xlsx." |
| `l08-p5-correct.xlsm` | `sumber-l08-p5.xlsx`, A1:F21, lalu **tutup** file sumber | **Data → Get Data → From File → From Workbook** → `sumber-l08-p5.xlsx` → pilih sheet **Sumber** di Navigator → **Load To… → Table → Existing worksheet** `=Data!$H$1` → OK. Hasilnya tabel H1:M21 | 100 | 2 of 2 | none |
| `l08-t-correct.xlsm` | `sumber-l08-t.xlsx`, A1:F15 | I2 `=[sumber-l08-t.xlsx]Sumber!E9`, I3 `…!E7`; I6:I9 SUMIFS per mesin di H6:H9 (seperti P2); I12:I14 XLOOKUP Produk (seperti P3). Simpan file sumber, lalu PivotTable From External Data Source (`sumber-l08-t.xlsx`, `Sumber$`) di `Data!$L$3`: Rows **Shift**, Values **Sum of Cacat**. Lalu Power Query From Workbook (`sumber-l08-t.xlsx`, sheet Sumber) → Load To → Table → `=Data!$P$1` (tabel P1:U15). Ctrl+S selagi file sumber masih terbuka | 100 | 6 of 6 | none |

Catatan cek cepat:
- **Nama file sumber harus persis** `sumber-l08-pN.xlsx` / `sumber-l08-t.xlsx`, tipe Excel Workbook (`.xlsx`). Nama lain menghasilkan alasan "file yang dirujuk bukan …".
- **Link putus (`dipindah`):** Data → Edit Links harus menunjukkan status "Error: Source not found". Angka di I2:I8 tetap tampil, dan rumusnya menampilkan path lama.
- **Salinan (`salinan`):** rumus di bar rumus tidak boleh menyebut `[sumber…]`. Data → Edit Links harus abu-abu (tidak ada link).
- **PivotTable P4/T:** PivotTable Analyze → Change Data Source → Connection Properties → Definition harus menunjukkan `sumber-l08-…xlsx`. Pada `range-internal`, Change Data Source menunjukkan `Data!$A$1:$F$21`.
- **Power Query:** Data → Queries & Connections harus menunjukkan satu query `Sumber`. Pada tabel hasilnya, menu **Table Design** harus muncul. Jangan Convert to Range.
- Sel H, L2:M2, dan judul kolom tidak boleh berubah. Tes drift memeriksa label-label ini dan memeriksa bahwa A2 di sheet Data kosong (log sudah di-Cut).

## 4. Setelah file di-commit

Jalankan:

```
npx vitest run src/content/levels/08-lintas-file
```

Hasil yang diharapkan:
- Semua suite "saved by Excel 2021" tidak lagi dilewati, dan semuanya lulus.
- Kalau ada yang gagal:
  - Untuk skor atau alasan: perbaiki checker atau konten, bukan filenya.
  - Untuk drift guard (label H berubah, token lain): buat ulang file dari folder `bahan`.
