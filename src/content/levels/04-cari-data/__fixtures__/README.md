# Fixture Excel 2021 untuk Level 4

Hanya L04-P2 dan L04-T yang punya file Excel (rencana 5.5: fixture Excel hanya untuk Test dan satu latihan per level); L04-P1, L04-P3, L04-P4 dan L04-P5 dinilai dari varian buatan kode di `l04-p1.ts`, `l04-p3.ts`, `l04-p4.ts` dan `l04-p5.ts`.

Sampai file di bawah di-commit, tes golden Excel 2021 L04-P2 dan L04-T di `golden.test.ts` dilewati dengan alasan "not committed yet". Bila hanya sebagian file satu item yang di-commit, tes golden gagal.

Ada dua cara menyiapkan file; pilih salah satu.

- **Cara cepat (disarankan): file terisi.** Agent menulis kelima file jawaban dengan rumus yang sudah terisi lewat
  `WRITE_L04_PREFILLED=<folder> npx vitest run src/content/levels/04-cari-data/__fixtures__/write-blanks.test.ts`
  (nama file persis seperti di tabel di bawah). Untuk setiap file: buka di Excel 2021 → bila ada **Protected View**, klik **Enable Editing** → tekan **Ctrl+Alt+F9** (hitung ulang semua rumus) → **Ctrl+S** → tutup. **Jangan klik Finish.** Sekitar 5 menit.
- **Cara manual: file kosong.** `WRITE_L04_BLANKS=<folder> npx vitest run src/content/levels/04-cari-data/__fixtures__/write-blanks.test.ts` menulis `l04-p2-blank.xlsm` dan `l04-t-blank.xlsm` (seed 7, skenario `mesin-press-sentosa`), lalu ikuti langkah di bawah. Sekitar 25 menit.

File-file itu tidak disimpan di repo.

Di kedua file, daftar part ada di A1:E9 (8 part, kode tidak urut); kode yang dipesan ada di H2:H7 (PS-428, PS-364, PS-576, PS-361, PS-276, PS-561) dengan Jumlah di I2:I7. Di `l04-t`, nama part ada di N2:N6 dan kode yang dicek di Q2:Q6 (PS-678 dan PS-893 tidak ada di daftar).

# Fixture Excel 2021 untuk L04-P2 (XLOOKUP)

1. Simpan `l04-p2-blank.xlsm` ke folder mana saja. Buka di Excel 2021; bila ada **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
2. Bila Excel menolak rumus ("There's a problem with this formula"), ganti setiap `,` dengan `;` lalu ketik ulang. Pastikan **Formulas → Calculation Options = Automatic**.
3. **File 1 — correct.** Di sheet `Data`, ketik di sel atas lalu salin ke bawah:
   - J2 `=XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9)` → Enter → pilih J2:J7 → **Ctrl+D** (J2 Kontaktor 25A, J7 Filter Oli Hidrolik).
   - K2 `=XLOOKUP(H2,$A$2:$A$9,$D$2:$D$9)` → pilih K2:K7 → **Ctrl+D** (33, 50, 4, 41, 25, 10).
   - L2 `=XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)` → pilih L2:L7 → **Ctrl+D** (1128500, 96000, 1645500, 1739500, 61000, 658500).
   - M2 `=I2*XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)` → pilih M2:M7 → **Ctrl+D** (6771000, 576000, 60883500, 22613500, 488000, 17121000).
   - **File → Save As → Browse**, tipe `Excel Macro-Enabled Workbook (*.xlsm)`, nama `l04-p2-correct.xlsm` → Save.
4. **File 2 — typed-values.** Masih di file yang sama: pilih K2:K7 → **Ctrl+C** → **Home → Paste → Paste Values** (ikon 123) → Esc. Klik K2: formula bar menampilkan 33, bukan rumus. Save As `l04-p2-typed-values.xlsm`. Tutup Excel.
5. Jangan mengubah yang lain: tanpa judul kolom tambahan, tanpa sort/filter, tanpa sheet baru, tanpa menyisipkan baris atau kolom.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l04-p2-correct.xlsm` | 100 | 4 of 4 | — |
| `l04-p2-typed-values.xlsm` | 75 | 3 of 4 | Q2 "Sel K2 berisi nilai yang diketik, bukan rumus." |

# Fixture Excel 2021 untuk L04-T

Langkah 1–2 sama dengan L04-P2, dengan file `l04-t-blank.xlsm`.

3. **File 1 — correct.** Di sheet `Data`:
   - J2 `=VLOOKUP(H2,$A$2:$E$9,2,FALSE)` → Enter → pilih J2:J7 → **Ctrl+D** (J2 Kontaktor 25A, J7 Filter Oli Hidrolik).
   - K2 `=XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)` → pilih K2:K7 → **Ctrl+D** (1128500 … 658500).
   - L2 `=I2*XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9)` → pilih L2:L7 → **Ctrl+D** (6771000 … 17121000).
   - M2 `=MATCH(H2,$A$2:$A$9,0)` → pilih M2:M7 → **Ctrl+D** (2, 5, 1, 3, 7, 6).
   - O2 `=INDEX($A$2:$A$9,MATCH(N2,$B$2:$B$9,0))` → pilih O2:O6 → **Ctrl+D** (PS-276, PS-428, PS-970, PS-321, PS-561).
   - R2 `=XLOOKUP(Q2,$A$2:$A$9,$B$2:$B$9,"Tidak ada")` → pilih R2:R6 → **Ctrl+D** (Tidak ada, Kopling Fleksibel, Tidak ada, Kontaktor 25A, V-Belt A42).
   - **File → Save As → Browse**, tipe `Excel Macro-Enabled Workbook (*.xlsm)`, nama `l04-t-correct.xlsm` → Save.
4. **File 2 — typed-values.** Masih di file yang sama: pilih J2:J7 → **Ctrl+C** → **Home → Paste → Paste Values** (ikon 123) → Esc. Save As `l04-t-typed-values.xlsm`. Tutup Excel.
5. **File 3 — wrong-function.** Buka `l04-t-correct.xlsm`. K2 ketik `=VLOOKUP(H2,$A$2:$E$9,5,FALSE)` → pilih K2:K7 → **Ctrl+D** (nilainya tetap sama). Save As `l04-t-wrong-function.xlsm`. Tutup Excel.
6. Jangan mengubah yang lain: tanpa judul kolom tambahan, tanpa sort/filter, tanpa sheet baru, tanpa menyisipkan baris atau kolom.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l04-t-correct.xlsm` | 100 | 6 of 6 | — |
| `l04-t-typed-values.xlsm` | 85 | 5 of 6 | Q1 "Sel J2 berisi nilai yang diketik, bukan rumus." |
| `l04-t-wrong-function.xlsm` | 80 | 5 of 6 | Q2 "Rumus di K2 tidak memakai fungsi XLOOKUP." |

# Upload

Di GitHub buka `FatahillahAM/Excel-Practice`, branch `claude/laughing-shannon-vnoryl`, folder `src/content/levels/04-cari-data/__fixtures__/` → **Add file → Upload files** → seret kelima file → **Commit directly to the claude/laughing-shannon-vnoryl branch** → **Commit changes**. Beri tahu agent.
