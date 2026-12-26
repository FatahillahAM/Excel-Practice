# Panduan fixture Excel 2021 untuk Ujian Akhir

Di Ujian Akhir, user memindahkan tiga sheet data (Produksi, Downtime, Master Mesin) dari file soal ke file sendiri, lalu membuat laporan di sheet Data: rumus yang membaca file-file itu (XLOOKUP, TRIM/PROPER, SUMIFS, AVERAGEIFS, LARGE, INDEX/MATCH), PivotTable dari file Downtime lewat koneksi, Column Chart, dan Conditional Formatting.

Varian buatan kode meniru struktur file yang disimpan Excel:
- sheet data dihapus dari file soal (`removeSheets` di `src/content/final-exam/__fixtures__/item-fixture.ts`)
- external link ke tiga file (`src/adapters/workbook/__fixtures__/external-link-part.ts`, mengikuti file spike `link.xlsm`)
- PivotTable lewat koneksi (`pivot-parts.ts`), grafik dan Conditional Formatting (`chart-cf-parts.ts`)
- rumus dengan nilai tersimpan (cached value)

Fixture di panduan ini membuktikan bahwa file Excel yang asli dinilai sama.

Sampai file di bawah di-commit, tes golden Excel 2021 di `src/content/final-exam/golden.test.ts` dilewati dengan alasan "not committed yet".

## 0. Cek pertama: file soal terbuka tanpa perbaikan

Ini hal baru di 7.4: server **menambah tiga sheet** (Produksi, Downtime, Master Mesin) ke template v2 saat Start. Sebelum mengerjakan apa pun:

1. Buka `ua-correct.xlsm` dari folder `bahan` (langkah 1) di Excel 2021.
2. Pastikan **tidak ada** dialog "We found a problem with some content… Do you want us to try to recover as much as we can?".
3. Pastikan ada lima tab: Instructions, Data, Produksi, Downtime, Master Mesin, dan sel di tiga sheet data terisi.
4. Di sheet Instructions, baris B11:B15 (soal 6–9 dan baris Finish) terbungkus (wrap text) seperti B6:B10, tidak memanjang ke kanan dalam satu baris.

Kalau dialog perbaikan muncul, **berhenti** dan laporkan (tangkapan layar dialog dan isi log perbaikan bila ada). Itu berarti `addWorksheets` di `src/adapters/workbook/template-patch.ts` perlu diperbaiki sebelum UA bisa dirilis.

Cek yang sama sebaiknya diulang sekali di Preview: Start Ujian Akhir, buka file hasil unduhan (makro aktif), lihat timer "Sisa waktu" di status bar, lalu Abandon.

## 1. File awal

`ua-correct.xlsm` dibuat ke `src/content/final-exam/__fixtures__/bahan/` (seed 7, skenario `minuman-segar-abadi`). Isinya file soal seperti saat Start, belum dikerjakan. Untuk membuatnya, jalankan:

```
WRITE_UA_FILES=src/content/final-exam/__fixtures__/bahan npx vitest run src/content/final-exam/__fixtures__/write-blanks.test.ts
```

File ini dibuat tanpa deadline (`WHE_DeadlineUtc` berisi `TEMPLATE`), jadi timer tidak berjalan dan Finish otomatis tidak terpicu. Itu disengaja: fixture tidak boleh terkirim.

## 2. Langkah umum

1. Salin `ua-correct.xlsm` dari folder `bahan` ke folder baru di laptop, misalnya `C:\Users\<nama>\Documents\Ujian Akhir`.
2. Buka file di Excel 2021. Kalau muncul **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
3. Pindahkan tiap sheet data ke workbook sendiri, persis seperti Instructions:
   - Klik kanan tab **Produksi** → **Move or Copy** → To book: **(new book)** → jangan centang Create a copy → OK. Simpan workbook baru itu (**Excel Workbook (.xlsx)**) di folder yang sama dengan nama `produksi.xlsx`.
   - Ulangi untuk **Downtime** (`downtime.xlsx`) dan **Master Mesin** (`master-mesin.xlsx`).
   - Jangan ubah nama sheet. Biarkan ketiga file terbuka.
4. Kembali ke `ua-correct.xlsm`, kerjakan di sheet **Data** sesuai tabel di bagian 3. Saat mengetik rumus, pindah ke file data dengan Ctrl+Tab dan blok range-nya, supaya Excel menulis rujukan file sendiri (tampil sebagai `'[master-mesin.xlsx]Master Mesin'!$A$2:$A$6` dan seterusnya). Untuk "salin ke bawah", tarik fill handle atau Ctrl+C lalu Ctrl+V.
5. Jangan mengubah sel label yang sudah terisi (A1:E1, A2:A5, G1:H1, G2:G4, G6:H6, G7:G8, G10:I10, G11:G13, K1), nama sheet, atau nama file. Jangan menambah sheet.
6. Jangan menambah grafik, PivotTable, atau Conditional Formatting lain di luar yang diminta.
7. Simpan ketiga file data, lalu **Ctrl+S** di `ua-correct.xlsm` (tetap `.xlsm`). Kalau Excel menanyakan link ke file lain, pilih tetap simpan. Tutup semua file.

## 3. Isi file dan hasil yang diharapkan

Data seed 7: Produksi A1:F21, Downtime A1:D14, Master Mesin A1:C6, empat mesin di Data A2:A5 (CP-01, FL-01, LB-01, PL-01). Nilai di kolom "Hasil" adalah yang harus tampil setelah Enter (dicek dengan generator, seed 7). Format persen tidak memengaruhi penilaian.

Dalam tabel, `M!` berarti `'[master-mesin.xlsx]Master Mesin'!`, `P!` berarti `[produksi.xlsx]Produksi!`, dan `D!` berarti `[downtime.xlsx]Downtime!` (Excel menulisnya sendiri saat range diblok di file itu).

| Soal | Sel | Rumus | Hasil |
|---|---|---|---|
| 1 | B2, salin ke B5 | `=PROPER(TRIM(XLOOKUP(A2,M!$A$2:$A$6,M!$B$2:$B$6)))` | Capper 1, Filler A, Labeler 1, Palletizer 1 |
| 2 | C2, salin ke C5 | `=XLOOKUP(A2,M!$A$2:$A$6,M!$C$2:$C$6)` | Lini Botol, Lini Botol, Lini Gelas, Lini Botol |
| 3 | D2, salin ke D5 | `=SUMIFS(P!$D$2:$D$21,P!$B$2:$B$21,A2)` | 11184, 11448, 11623, 10656 |
| 3 | E2, salin ke E5 | `=SUMIFS(D!$D$2:$D$14,D!$B$2:$B$14,A2)` | 110, 255, 235, 240 |
| 4 | K3 | Insert → PivotTable → **From External Data Source** → Choose Connection → **Browse for More** → pilih `downtime.xlsx` → tabel **Downtime$** → OK → **Existing Worksheet** `Data!$K$3` → OK. Penyebab ke **Rows**, Durasi (menit) ke **Values** (Sum) | Ganti Ukuran 90, Mesin Macet 180, Pembersihan 250, Tunggu Material 320 |
| 5 | H2 | `=SUM(P!$D$2:$D$21)` | 44911 |
| 5 | H3 | `=SUM(P!$E$2:$E$21)` | 43750 |
| 5 | H4 | `=H2/H3` lalu **Ctrl+Shift+%** (jangan dikali 100) | 103% (1,02653…) |
| 6 | H7, salin ke H8 | `=AVERAGEIFS(P!$D$2:$D$21,P!$F$2:$F$21,G7)` | 2204,375; 2273 (Sesudah lebih tinggi) |
| 7 | H11, salin ke H13 | `=LARGE($E$2:$E$5,G11)` | 255, 240, 235 |
| 7 | I11, salin ke I13 | `=INDEX($A$2:$A$5,MATCH(H11,$E$2:$E$5,0))` | FL-01, PL-01, LB-01 |
| 8 | grafik | Blok **A1:A5**, tahan Ctrl, blok **D1:D5** → **Insert → Insert Column or Bar Chart → Clustered Column**. Posisi/judul bebas | satu grafik Column, seri dari D2:D5, label sumbu A2:A5 |
| 9 | E2:E5 | Blok **E2:E5** → **Home → Conditional Formatting → Highlight Cells Rules → Greater Than**, isi `160`, warna bebas → OK | E3 (255), E4 (235) dan E5 (240) berwarna |

Hasil yang diharapkan: skor 100, 9 of 9 benar, tanpa alasan.

Catatan cek cepat:
- **Rumus, bukan nilai:** semua sel jawaban harus menampilkan rumus di bar rumus. Rumus soal 1–3 harus merujuk file lain (ada `[...]` di rumusnya).
- **Persen (H4):** jangan dikali 100. Kalau sel menampilkan `9997%`, rumusnya salah.
- **PivotTable:** harus dari koneksi ke `downtime.xlsx`, bukan dari range di file ini. Cek lewat PivotTable Analyze → Change Data Source → Connection Properties → Definition: Connection file / Connection string menyebut `downtime.xlsx`.
- **Grafik:** klik kanan → **Select Data**: satu seri, Series values `=Data!$D$2:$D$5`, Horizontal (Category) Axis Labels `=Data!$A$2:$A$5`. Grafik harus di sheet Data.
- **Conditional Formatting:** **Manage Rules → This Worksheet** harus menunjukkan tepat satu aturan: Cell Value > 160 di `=$E$2:$E$5`.
- Tes drift memeriksa sel label Data (A1:E1, A2:A5, G1, H1, G7:G8, G11:G13) tetap seperti saat dibuat, token percobaan, versi template (2), dan sidik jari VBA template v2.

## 4. Upload

Upload `ua-correct.xlsm` hasil simpan Excel (nama tetap sama) ke folder `src/content/final-exam/__fixtures__/` (bukan `bahan/`) di branch kerja tiket ini (GitHub → **Add file → Upload files** → commit ke branch itu). Ketiga file `.xlsx` tidak perlu di-upload: penilaian memakai nilai tersimpan di file soal.

Lalu jalankan:

```
npx vitest run src/content/final-exam
```

Hasil yang diharapkan:
- Suite "saved by Excel 2021" tidak lagi dilewati, dan semuanya lulus.
- Kalau ada yang gagal:
  - Untuk skor atau alasan: perbaiki checker atau adapter (misalnya cara membaca link berisi nama sheet dengan spasi, atau koneksi PivotTable), bukan angka harapan atau filenya.
  - Untuk drift guard (label berubah, token lain): buat ulang file dari folder `bahan`.
