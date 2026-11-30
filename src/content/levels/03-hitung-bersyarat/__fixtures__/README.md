# Fixture Excel 2021 untuk Level 3

Hanya L03-P2 dan L03-T yang punya file Excel (rencana 5.4: fixture Excel hanya untuk Test dan satu latihan per level); L03-P1, L03-P3, L03-P4 dan L03-P5 dinilai dari varian buatan kode di `l03-p1.ts`, `l03-p3.ts`, `l03-p4.ts` dan `l03-p5.ts`.

Kedua file awal dibuat dengan `buildFixture("blank")` (seed 7, skenario `plastik-sinar-jaya`), lewat
`WRITE_L03_BLANKS=<folder> npx vitest run src/content/levels/03-hitung-bersyarat/__fixtures__/write-blanks.test.ts`,
lalu dikirim lewat chat; file itu tidak disimpan di repo. Sampai file di bawah di-commit, tes golden Excel 2021 L03-P2 dan L03-T di `golden.test.ts` dilewati dengan alasan "not committed yet". Bila hanya sebagian file satu item yang di-commit, tes golden gagal.

Di kedua file, daftar lini ada di I2:I4 (Lini 1, Lini 2, Lini 3).

- `l03-p2-blank.xlsm`: sheet `Data` berisi 19 batch di A1:G20; O2 = Siang (Shift Dipantau), O3 = Wadah 2 L (Produk Dipantau).
- `l03-t-blank.xlsm`: sheet `Data` berisi 12 batch di A1:G13; O2 = Malam (Shift Dipantau), O3 = 16 (Batas Downtime (menit)), dan daftar produk di Q2:Q5 (Ember 10 L, Wadah 2 L, Gayung, Baskom).

# Fixture Excel 2021 untuk L03-P2 (SUMIFS)

Waktu sekitar 10 menit.

1. Simpan `l03-p2-blank.xlsm` ke folder mana saja. Buka di Excel 2021; bila ada **Protected View**, klik **Enable Editing**. Bar **Enable Content** boleh diabaikan. **Jangan klik Finish.**
2. Bila Excel menolak rumus ("There's a problem with this formula"), ganti setiap `,` dengan `;` lalu ketik ulang. Pastikan **Formulas → Calculation Options = Automatic**.
3. **File 1 — correct.** Di sheet `Data`, ketik di sel atas lalu salin ke bawah:
   - J2 `=SUMIFS($E$2:$E$20,$B$2:$B$20,I2)` → Enter → pilih J2:J4 → **Ctrl+D** (J2 3595, J3 10285, J4 12659).
   - K2 `=SUMIFS($F$2:$F$20,$B$2:$B$20,I2)` → pilih K2:K4 → **Ctrl+D** (K2 74, K3 172, K4 179).
   - L2 `=SUMIFS($E$2:$E$20,$B$2:$B$20,I2,$C$2:$C$20,$O$2)` → pilih L2:L4 → **Ctrl+D** (L2 548, L3 651, L4 3610).
   - M2 `=SUMIFS($G$2:$G$20,$B$2:$B$20,I2,$D$2:$D$20,$O$3)` → pilih M2:M4 → **Ctrl+D** (M2 62, M3 61, M4 198).
   - **File → Save As → Browse**, tipe `Excel Macro-Enabled Workbook (*.xlsm)`, nama `l03-p2-correct.xlsm` → Save.
4. **File 2 — typed-values.** Masih di file yang sama: pilih K2:K4 → **Ctrl+C** → **Home → Paste → Paste Values** (ikon 123) → Esc. Klik K2: formula bar menampilkan 74, bukan rumus. Save As `l03-p2-typed-values.xlsm`. Tutup Excel.
5. Jangan mengubah yang lain: tanpa judul kolom tambahan, tanpa sort/filter, tanpa sheet baru, tanpa menyisipkan baris atau kolom.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l03-p2-correct.xlsm` | 100 | 4 of 4 | — |
| `l03-p2-typed-values.xlsm` | 75 | 3 of 4 | Q2 "Sel K2 berisi nilai yang diketik, bukan rumus." |

# Fixture Excel 2021 untuk L03-T

Waktu sekitar 15 menit. Langkah 1–2 sama dengan L03-P2, dengan file `l03-t-blank.xlsm`.

3. **File 1 — correct.** Di sheet `Data`:
   - J2 `=COUNTIFS($B$2:$B$13,I2)` → Enter → pilih J2:J4 → **Ctrl+D** (J2 4, J3 6, J4 2).
   - K2 `=COUNTIFS($B$2:$B$13,I2,$G$2:$G$13,">"&$O$3)` → pilih K2:K4 → **Ctrl+D** (K2 2, K3 3, K4 1).
   - L2 `=SUMIFS($E$2:$E$13,$B$2:$B$13,I2,$C$2:$C$13,$O$2)` → pilih L2:L4 → **Ctrl+D** (L2 2839, L3 2959, L4 2158).
   - M2 `=MAXIFS($E$2:$E$13,$B$2:$B$13,I2)` → pilih M2:M4 → **Ctrl+D** (M2 1730, M3 1415, M4 2158).
   - R2 `=AVERAGEIFS($E$2:$E$13,$D$2:$D$13,Q2)` → pilih R2:R5 → **Ctrl+D** (R2 1013, R3 1151.25, R4 1767.667, R5 908).
   - S2 `=SUMIFS($F$2:$F$13,$D$2:$D$13,Q2)` → pilih S2:S5 → **Ctrl+D** (S2 22, S3 33, S4 94, S5 68).
   - **File → Save As → Browse**, tipe `Excel Macro-Enabled Workbook (*.xlsm)`, nama `l03-t-correct.xlsm` → Save.
4. **File 2 — typed-values.** Masih di file yang sama: pilih J2:J4 → **Ctrl+C** → **Home → Paste → Paste Values** (ikon 123) → Esc. Klik J2: formula bar menampilkan 4. Save As `l03-t-typed-values.xlsm`. Tutup Excel.
5. **File 3 — wrong-function.** Buka `l03-t-correct.xlsm`. L2 ketik `=SUMPRODUCT(($B$2:$B$13=I2)*($C$2:$C$13=$O$2)*$E$2:$E$13)` → pilih L2:L4 → **Ctrl+D** (L2 tetap 2839, L3 2959, L4 2158). Save As `l03-t-wrong-function.xlsm`. Tutup Excel.
6. Jangan mengubah yang lain: tanpa judul kolom tambahan, tanpa sort/filter, tanpa sheet baru, tanpa menyisipkan baris atau kolom.

| File | Skor | Benar | Alasan |
|---|---|---|---|
| `l03-t-correct.xlsm` | 100 | 6 of 6 | — |
| `l03-t-typed-values.xlsm` | 85 | 5 of 6 | Q1 "Sel J2 berisi nilai yang diketik, bukan rumus." |
| `l03-t-wrong-function.xlsm` | 85 | 5 of 6 | Q3 "Rumus di L2 tidak memakai fungsi SUMIFS." |

# Upload

Di GitHub buka `FatahillahAM/Excel-Practice`, branch `claude/laughing-shannon-vnoryl`, folder `src/content/levels/03-hitung-bersyarat/__fixtures__/` → **Add file → Upload files** → seret kelima file → **Commit directly to the claude/laughing-shannon-vnoryl branch** → **Commit changes**. Beri tahu agent.
