# Panduan fixture Excel 2021 untuk Level 5

Fixture Excel hanya untuk **L05-P5** (Power Query) dan **L05-T** (Test), sesuai pola Level 1–4 (Test + satu latihan). L05-P1 sampai L05-P4 dinilai dari varian buatan kode di `src/content/levels/05-rapikan-data/__fixtures__/`.

Sampai kelima file di bawah di-commit, tes golden Excel 2021 di `src/content/levels/05-rapikan-data/golden.test.ts` dilewati dengan alasan "not committed yet". Kalau hanya sebagian file satu item yang di-commit, tes golden gagal.

## 1. Buat file awal

Jalankan (di folder repo):

```
WRITE_L05_FILES=<folder> npx vitest run src/content/levels/05-rapikan-data/__fixtures__/write-blanks.test.ts
```

Hasilnya 4 file (seed 7, skenario `minuman-segar-abadi`):

| File | Isi |
|---|---|
| `l05-p5-blank.xlsm` | Soal L05-P5 kosong. Power Query tidak bisa ditulis kode, jadi dikerjakan di Excel. |
| `l05-t-correct.xlsm` | Soal 1–5 sudah berisi rumus. Soal 6 dikerjakan di Excel. |
| `l05-t-typed-values.xlsm` | Sama, tapi H2:H9 berupa nilai ketikan. Soal 6 dikerjakan di Excel. |
| `l05-t-belum-dihapus.xlsm` | Soal 1–5 berisi rumus, dan salinan soal 6 sudah ada tapi **belum** di-Remove Duplicates. |

Untuk setiap file: buka di Excel 2021 → bila ada **Protected View**, klik **Enable Editing** → bar **Enable Content** boleh diabaikan → **jangan klik Finish**. Bila Excel menolak rumus, ganti `,` dengan `;`. Pastikan **Formulas → Calculation Options = Automatic**. Jangan menambah sheet, menyisipkan baris/kolom, atau mengubah data di A:G.

## 2. L05-P5: Power Query (2 file, user)

Data di sheet `Data` A1:D8 (7 baris, 2 di antaranya dobel setelah dirapikan):

| Kode Produk | Nama Produk | Lini | Jumlah |
|---|---|---|---|
| `␣␣SA-156␣` | `␣␣Teh Hijau 500 ml` | Lini 2 | 3722 |
| `␣sa-969␣` | `␣soda jeruk 330 ml␣␣` | Lini 3 | 3748 |
| `␣SA-722␣` | `␣␣Susu Coklat 200 ml␣␣` | Lini 4 | 3329 |
| `␣sa-564` | `␣␣kopi susu 200 ml` | Lini 4 | 2840 |
| `␣␣sa-461␣` | `␣␣teh melati 350 ml␣␣` | Lini 1 | 2530 |
| `␣␣SA-969␣` | `␣Soda Jeruk 330 ml␣` | Lini 3 | 3748 |
| `␣␣SA-461␣␣` | `␣␣Teh Melati 350 ml␣␣` | Lini 1 | 2530 |

(`␣` = spasi.)

**File 1 — `l05-p5-correct.xlsm`.** Buka `l05-p5-blank.xlsm`.

1. Klik sel A1 → **Data → From Table/Range** → pastikan range `$A$1:$D$8` dan **My table has headers** dicentang → **OK**. Power Query Editor terbuka.
2. Klik judul kolom **Kode Produk**, tahan **Ctrl**, klik **Nama Produk** → klik kanan → **Transform → Trim**.
3. Klik kanan **Kode Produk** → **Transform → UPPERCASE**.
4. Klik kanan **Nama Produk** → **Transform → Capitalize Each Word**.
5. Klik satu judul kolom → **Ctrl+A** (semua kolom terpilih) → **Home → Remove Rows → Remove Duplicates**. Sisa 5 baris: SA-156, SA-969, SA-722, SA-564, SA-461.
6. **Home → Close & Load → Close & Load To…** → **Table** → **Existing worksheet** → ketik `=Data!$G$1` (atau klik sel G1 di sheet Data) → **OK**.
7. Cek: tabel hasil ada di G1:J6 (judul di G1:J1, 5 baris data). **File → Save As → Browse**, tipe `Excel Macro-Enabled Workbook (*.xlsm)`, nama `l05-p5-correct.xlsm` → Save. Tutup.

**File 2 — `l05-p5-tanpa-upper.xlsm`.** Buka lagi `l05-p5-blank.xlsm` dan ulangi langkah 1–7, **tapi lewati langkah 3 (UPPERCASE)**. Save As `l05-p5-tanpa-upper.xlsm`.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l05-p5-correct.xlsm` | 100 | 2 of 2 | — |
| `l05-p5-tanpa-upper.xlsm` | 0 | 0 of 2 | Tabel hasil G1:J8, bukan G1:J6: tanpa UPPERCASE, Remove Duplicates tidak menganggap "p-01" dan "P-01" sama |

## 3. L05-T: Remove Duplicates (3 file, user)

Log di A1:G9 (8 baris; baris 8 dan 9 salinan baris 6 dan 4). Kode Batch di A2:A9: SA7-977-A, SA11-143-A, SA1-69902-B, SA7-367-A, SA9-155-C, SA11-2399-B, SA9-155-C, SA1-69902-B. Judul salinan sudah ada di N1:O1 ("Kode Batch", "Jumlah").

**File 1 — `l05-t-correct.xlsm`.** Buka file prefilled `l05-t-correct.xlsm`.

1. Tekan **Ctrl+Alt+F9** (hitung ulang semua rumus).
2. Blok A2:A9 → **Ctrl+C** → klik N2 → **Home → Paste → Paste Values** (ikon 123).
3. Blok G2:G9 → **Ctrl+C** → klik O2 → **Paste Values**. Esc.
4. Blok N1:O9 → **Data → Remove Duplicates** → centang **My data has headers**, centang **Kode Batch** dan **Jumlah** → **OK**. Excel melapor 2 duplikat dihapus, 6 nilai unik tersisa. N8:O9 sekarang kosong.
5. **Ctrl+S** → tutup.

**File 2 — `l05-t-typed-values.xlsm`.** Buka file prefilled `l05-t-typed-values.xlsm`, ulangi langkah 1–5.

**File 3 — `l05-t-belum-dihapus.xlsm`.** Buka file prefilled `l05-t-belum-dihapus.xlsm` (salinan N2:O9 sudah ada). Hanya **Ctrl+Alt+F9** → **Ctrl+S** → tutup. **Jangan** jalankan Remove Duplicates.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l05-t-correct.xlsm` | 100 | 6 of 6 | — |
| `l05-t-typed-values.xlsm` | 85 | 5 of 6 | Q1 "Sel H2 berisi nilai yang diketik, bukan rumus." |
| `l05-t-belum-dihapus.xlsm` | 80 | 5 of 6 | Q6 "Sel N8 seharusnya kosong: masih ada baris dobel yang belum terhapus." |

## 4. Upload

Upload kelima file (`l05-p5-correct.xlsm`, `l05-p5-tanpa-upper.xlsm`, `l05-t-correct.xlsm`, `l05-t-typed-values.xlsm`, `l05-t-belum-dihapus.xlsm`) ke folder `src/content/levels/05-rapikan-data/__fixtures__/` di branch kerja tiket ini (GitHub → **Add file → Upload files** → commit ke branch itu). Beri tahu agent. File `l05-p5-blank.xlsm` tidak perlu di-upload.
