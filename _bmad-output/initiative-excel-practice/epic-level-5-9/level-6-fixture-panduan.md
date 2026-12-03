# Panduan fixture Excel 2021 untuk Level 6

Fixture Excel hanya untuk **L06-P5** (gabungan `SORT(UNIQUE(FILTER()))` + `SEQUENCE`) dan **L06-T** (Test), sesuai pola Level 1–5 (Test + satu latihan). L06-P1 sampai L06-P4 dinilai dari varian buatan kode di `src/content/levels/06-rumus-modern/__fixtures__/`.

Semua rumus **sudah ditulis oleh kode** sebagai array dinamis (sel pertama `cm="1"` + `xl/metadata.xml` XLDAPR, sama seperti file yang disimpan Excel 2021). Tugas user hanya: buka → **Ctrl+Alt+F9** → **Ctrl+S**. Tujuannya membuktikan bahwa file yang benar-benar disimpan Excel 2021 (spill dihitung ulang Excel) dinilai sama dengan varian kode.

Sampai kelima file di bawah di-commit, tes golden Excel 2021 di `src/content/levels/06-rumus-modern/golden.test.ts` dilewati dengan alasan "not committed yet". Kalau hanya sebagian file satu item yang di-commit, tes golden gagal.

## 1. File awal

Kelima file sudah ada di `src/content/levels/06-rumus-modern/__fixtures__/bahan/` (seed 7, skenario `minuman-segar-abadi`). Kalau perlu dibuat ulang:

```
WRITE_L06_FILES=src/content/levels/06-rumus-modern/__fixtures__/bahan npx vitest run src/content/levels/06-rumus-modern/__fixtures__/write-blanks.test.ts
```

| File | Isi |
|---|---|
| `l06-p5-correct.xlsm` | Soal 1–3 L06-P5 berisi rumus yang benar. |
| `l06-p5-tanpa-sort.xlsm` | Sama, tapi soal 1 `=UNIQUE(FILTER(C2:C12,D2:D12=O2))` tanpa `SORT`. |
| `l06-t-correct.xlsm` | Soal 1–6 L06-T berisi rumus yang benar. |
| `l06-t-typed-values.xlsm` | Sama, tapi N2:N15 (soal 4) berupa nilai ketikan, bukan rumus. |
| `l06-t-terhalang.xlsm` | Sama dengan correct, tapi H4 berisi teks `cek lagi` sehingga spill soal 1 di H2 terhalang (`#SPILL!`). |

## 2. Langkah (sama untuk kelima file)

1. Salin file dari folder `bahan` ke folder mana saja di laptop.
2. Buka di Excel 2021. Bila ada **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
3. Tekan **Ctrl+Alt+F9** (hitung ulang semua rumus).
4. Cek cepat (tabel di bawah): sel pertama spill menampilkan nilai yang disebut dan hasilnya tumpah sampai baris yang disebut. Klik H2: formula bar menampilkan rumus **tanpa** kurung kurawal `{ }` (kalau ada `{ }`, Excel membacanya sebagai array lama; beri tahu agent).
5. **Ctrl+S** (tetap `.xlsm`, nama file jangan diubah) → tutup.

Jangan mengubah yang lain: tanpa mengetik ulang rumus, tanpa sheet baru, tanpa menyisipkan baris/kolom, tanpa mengubah data di A:F dan sel syarat.

## 3. Cek per file dan hasil yang diharapkan

### L06-P5 (data A1:F12, O2 `Pagi`, O3 `104`)

| File | Cek setelah Ctrl+Alt+F9 | Skor | Benar | Alasan |
|---|---|---|---|---|
| `l06-p5-correct.xlsm` | H2:H4 Jus Jambu 250 ml, Soda Jeruk 330 ml, Susu Coklat 200 ml; J2:J12 angka 1–11; L2:L5 Filler A, Filler B, Labeler 1, Labeler 2 | 100 | 3 of 3 | — |
| `l06-p5-tanpa-sort.xlsm` | H2:H4 Soda Jeruk 330 ml, Susu Coklat 200 ml, Jus Jambu 250 ml (belum urut); J dan L sama | 65 | 2 of 3 | Q1 "Rumus di H2 tidak memakai fungsi SORT." |

### L06-T (data A1:F15, V2 `Filler A`, V3 `Malam`)

| File | Cek setelah Ctrl+Alt+F9 | Skor | Benar | Alasan |
|---|---|---|---|---|
| `l06-t-correct.xlsm` | H2:H5 Filler A, Filler B, Labeler 1, Labeler 2; J2 4; L2:L3 SA-3003, SA-1522; N2:N15 mulai SA-1630, berakhir SA-0837; P2 33120; R2:R5 Jus Jambu 250 ml … Teh Lemon 350 ml | 100 | 6 of 6 | — |
| `l06-t-typed-values.xlsm` | Sama, tapi klik N2: formula bar menampilkan `SA-1630` (nilai, bukan rumus) | 80 | 5 of 6 | Q4 "Sel N2 berisi nilai yang diketik, bukan rumus." |
| `l06-t-terhalang.xlsm` | H2 menampilkan `#SPILL!`, H4 `cek lagi`; soal lain sama dengan correct | 85 | 5 of 6 | Q1 "Hasil rumus di H2 belum mengisi daftar yang diminta: jumlah baris atau kolom hasilnya berbeda." |

## 4. Upload

Upload kelima file hasil simpan Excel (nama sama) ke folder `src/content/levels/06-rumus-modern/__fixtures__/` (bukan `bahan/`) di branch kerja tiket ini (GitHub → **Add file → Upload files** → commit ke branch itu). Beri tahu agent; tes golden Excel 2021 akan berjalan dan harus hijau.
