# Panduan fixture Excel 2021 untuk Level 9 (Summary)

Di Level 9, user membuat laporan ringkas di Excel 2021: rumus KPI (SUM, AVERAGEIFS, SUMIFS, LARGE, INDEX/MATCH), Line Chart, dan Conditional Formatting.

Varian buatan kode meniru struktur file yang disimpan Excel:
- grafik lewat drawing dan Conditional Formatting di `src/adapters/workbook/__fixtures__/chart-cf-parts.ts`, mengikuti file spike `chart-cf.xlsm`
- rumus dengan nilai tersimpan (cached value)

Fixture di panduan ini membuktikan bahwa file Excel yang asli dinilai sama.

Sampai file-file di bawah di-commit, tes golden Excel 2021 di `src/content/levels/09-summary/golden.test.ts` dilewati dengan alasan "not committed yet". Kalau hanya sebagian file dari satu item yang di-commit (khususnya P4, yang punya dua file), tes golden gagal.

## 1. File awal

Ketujuh file sudah ada di `src/content/levels/09-summary/__fixtures__/bahan/` (seed 7, skenario `minuman-segar-abadi`). Isinya file soal seperti saat Start, belum dikerjakan. Kalau perlu dibuat ulang, jalankan:

```
WRITE_L09_FILES=src/content/levels/09-summary/__fixtures__/bahan npx vitest run src/content/levels/09-summary/__fixtures__/write-blanks.test.ts
```

## 2. Langkah umum (semua file)

1. Salin file dari folder `bahan` ke folder mana saja di laptop.
2. Buka file di Excel 2021. Kalau muncul **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
3. Kerjakan di sheet **Data**, sesuai tabel di bagian 3. Ketik rumus persis seperti di tabel (huruf besar/kecil bebas), lalu Enter. Untuk "salin ke bawah/kanan", tarik fill handle atau Ctrl+C lalu Ctrl+V.
4. Jangan mengubah data A:F, sel label/tabel yang sudah terisi (kolom H, judul kolom, tabel bantu di H:I, K, M:N, P:Q), nama sheet, atau nama file. Jangan menambah sheet.
5. Jangan menambah grafik atau Conditional Formatting lain di luar yang diminta (tes memeriksa jumlah dan jenisnya).
6. **Ctrl+S** (tetap `.xlsm`) lalu tutup.

## 3. Isi tiap file dan hasil yang diharapkan

Nilai di kolom "Hasil" adalah yang harus tampil setelah Enter (dicek dengan generator, seed 7). Format persen tidak memengaruhi penilaian; nilai aslinya tetap desimal.

| File | Data | Yang dibuat | Hasil | Skor | Benar | Alasan |
|---|---|---|---|---|---|---|
| `l09-p1-correct.xlsm` | A1:F16 | I2 `=SUM(C2:C16)`; I3 `=SUM(D2:D16)`; I4 `=I2/I3` lalu **Ctrl+Shift+%** (jangan dikali 100) | I2 33733; I3 33200; I4 101,6% (1,01605…) | 100 | 3 of 3 | none |
| `l09-p2-correct.xlsm` | A1:F16 | I2 `=AVERAGEIFS($C$2:$C$16,$F$2:$F$16,I$1)`, salin ke J2; I3 `=SUMIFS($E$2:$E$16,$F$2:$F$16,I$1)`, salin ke J3; K2 `=J2-I2`, salin ke K3; L2 `=K2/I2`, salin ke L3, lalu Ctrl+Shift+% | I2 2187,67; J2 2289,67; I3 574; J3 370; K2 102; K3 -204; L2 4,7%; L3 -35,5% | 100 | 4 of 4 | none |
| `l09-p3-correct.xlsm` | A1:F15, tabel H1:I8 sudah terisi | L2 `=LARGE($I$2:$I$8,K2)`, salin ke L6; M2 `=INDEX($H$2:$H$8,MATCH(L2,$I$2:$I$8,0))`, salin ke M6 | L2:L6 161, 159, 158, 155, 151; M2:M6 Filler B, Labeler 2, Shrink 1, Capper 1, Capper 2 | 100 | 2 of 2 | none |
| `l09-p4-correct.xlsm` | A1:F16, H2:H6 Tgl 3…Tgl 7 | I2 `=SUMIFS($C$2:$C$16,$A$2:$A$16,H2)`, salin ke I6. Lalu blok **H1:I6** → **Insert → Insert Line or Area Chart → Line** (2-D Line yang pertama). Posisi/judul bebas | I2:I6 6367, 6759, 7097, 7467, 6043; satu grafik Line, seri dari I2:I6, label sumbu H2:H6 | 100 | 2 of 2 | none |
| `l09-p4-column.xlsm` (**sengaja salah**) | A1:F16 | Rumus I2:I6 sama seperti `correct`. Lalu blok **H1:I6** → **Insert → Insert Column or Bar Chart → Clustered Column** (bukan Line) | sama seperti `correct`, tapi grafiknya Column | 50 | 1 of 2 | Q2 "Sudah ada grafik, tapi belum ada grafik Line untuk data mulai I2." |
| `l09-p5-correct.xlsm` | A1:F16 | Blok **C2:C16** → **Home → Conditional Formatting → Highlight Cells Rules → Less Than**, isi `2370`, warna bebas → OK. Lalu blok **E2:E16** → **Home → Conditional Formatting → Data Bars**, pilih satu warna (Gradient atau Solid) | Output < 2370 berwarna; bar di kolom Downtime | 100 | 2 of 2 | none |
| `l09-t-correct.xlsm` | A1:F21, tabel M1:N6 dan P1:Q5 sudah terisi | I2 `=SUM(C2:C21)`; I3 `=I2/SUM(D2:D21)` lalu Ctrl+Shift+%; I6 `=AVERAGEIFS($C$2:$C$21,$F$2:$F$21,H6)`, salin ke I7; I10 `=LARGE($N$2:$N$6,H10)`, salin ke I12; J10 `=INDEX($M$2:$M$6,MATCH(I10,$N$2:$N$6,0))`, salin ke J12. Lalu blok **P1:Q5** → Insert → Line (2-D Line). Lalu blok **C2:C21** → Conditional Formatting → Highlight Cells Rules → **Less Than** `2160` | I2 44757; I3 101,3% (1,01260…); I6 2239; I7 2236,7; I10:I12 329, 324, 289; J10:J12 Labeler 2, Shrink 1, Filler B; satu grafik Line (Q2:Q5, label P2:P5); satu aturan Less Than di C2:C21 | 100 | 6 of 6 | none |

Catatan cek cepat:
- **Rumus, bukan nilai:** semua sel jawaban harus menampilkan rumus di bar rumus. Nilai yang diketik dinilai salah.
- **Persen (P1 I4, P2 L2:L3, T I3):** jangan dikali 100. Kalau sel menampilkan `10160%`, rumusnya salah.
- **Grafik (P4, T):** klik kanan grafik → **Select Data**. Legend Entries harus satu seri (`Total Output`), Edit menunjukkan Series values `=Data!$I$2:$I$6` (Test: `=Data!$Q$2:$Q$5`), dan Horizontal (Category) Axis Labels `=Data!$H$2:$H$6` (Test: `=Data!$P$2:$P$5`). Kalau sumbu menampilkan 1, 2, 3, berarti H1 tidak ikut diblok; ulangi dari blok H1:I6.
- **Grafik harus di sheet Data** (jangan Move Chart ke sheet baru). P1, P2, P3 tidak boleh punya grafik sama sekali.
- **Conditional Formatting (P5, T):** **Home → Conditional Formatting → Manage Rules → Show formatting rules for: This Worksheet** harus menunjukkan tepat aturan yang diminta: P5 dua aturan (Cell Value < 2370 di `=$C$2:$C$16`, Data Bar di `=$E$2:$E$16`), Test satu aturan (Cell Value < 2160 di `=$C$2:$C$21`). Hapus aturan lain kalau ada. Jangan pasang Conditional Formatting di sheet Instructions.
- Tes drift memeriksa sel data A1:F2 dan label/tabel bantu (H, K, M:N, P:Q) tetap seperti saat dibuat, token percobaan, dan versi template.

## 4. Upload

Upload ketujuh file hasil simpan Excel (nama tetap sama) ke folder `src/content/levels/09-summary/__fixtures__/` (bukan `bahan/`) di branch kerja tiket ini (GitHub → **Add file → Upload files** → commit ke branch itu):

- `l09-p1-correct.xlsm`
- `l09-p2-correct.xlsm`
- `l09-p3-correct.xlsm`
- `l09-p4-correct.xlsm`
- `l09-p4-column.xlsm`
- `l09-p5-correct.xlsm`
- `l09-t-correct.xlsm`

Lalu jalankan:

```
npx vitest run src/content/levels/09-summary
```

Hasil yang diharapkan:
- Semua suite "saved by Excel 2021" tidak lagi dilewati, dan semuanya lulus.
- Kalau ada yang gagal:
  - Untuk skor atau alasan: perbaiki checker atau adapter (misalnya cara membaca grafik atau Data Bars versi x14), bukan angka harapan atau filenya.
  - Untuk drift guard (label berubah, token lain): buat ulang file dari folder `bahan`.
