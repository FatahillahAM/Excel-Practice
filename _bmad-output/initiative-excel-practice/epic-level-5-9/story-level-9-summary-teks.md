# Level 9 "Summary": teks untuk review

Tiket 6.6. Dokumen ini berisi semua teks baru yang dibaca user:
- Instructions (contoh seed 7, skenario `minuman-segar-abadi`)
- soal dan hint
- Tips
- kartu Materi
- halaman pelajaran
- alasan penilaian baru

Jumlah baris data, mesin yang ditanya, angka target/ambang, dan isi kunci berubah per seed. Kolom Tanggal berisi label teks `Tgl N`, bukan tanggal Excel.

## Level

- Nama: **Summary**
- Jatah hint: 1
- Fungsi (Materi): SUM, AVERAGEIFS, SUMIFS, LARGE, INDEX, MATCH, XLOOKUP
- Hanya Excel 2021
- Level 9 terbuka setelah Test Level 8 lulus. Ujian Akhir tetap Under Construction.

## Alasan penilaian baru (src/core/grading/reasons.ts)

- `no_chart`: Belum ada grafik di file ini untuk data mulai {ref}. Blok datanya, lalu Insert → Charts.
- `chart_type`: Sudah ada grafik, tapi belum ada grafik {expected} untuk data mulai {ref}.
- `chart_wrong_values`: Grafik {expected} sudah ada, tapi nilai seri-nya belum diambil dari range yang diminta soal (mulai {ref}). Cek lewat klik kanan grafik → Select Data.
- `chart_wrong_categories`: Nilai grafik {expected} (mulai {ref}) sudah benar, tapi label sumbunya belum dari range yang diminta soal. Cek lewat Select Data → Horizontal (Category) Axis Labels → Edit.
- `no_conditional_format`: Belum ada Conditional Formatting di range yang diminta soal (mulai {ref}). Blok range-nya, lalu Home → Conditional Formatting.
- `cf_wrong_rule`: Conditional Formatting di range mulai {ref} belum memakai aturan {expected}.
- `cf_wrong_value`: Aturan {expected} di range mulai {ref} sudah ada, tapi angka batasnya belum sesuai soal.
- `cf_partial_range`: Aturan {expected} belum mencakup semua sel range mulai {ref}: blok dari baris pertama sampai baris data terakhir, lalu buat aturannya lagi atau ubah Applies to di Manage Rules.

## Skenario (bank, 10)

- **Laporan Kaizen PT Segar Abadi** (`minuman-segar-abadi`): PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output.
- **Ringkasan Produksi CV Benang Emas** (`garmen-benang-emas`): CV Benang Emas menjahit seragam kerja. Setelah tata letak lini jahit diubah, pemilik ingin melihat apakah output naik dan downtime turun, dalam satu lembar ringkasan.
- **Laporan Mixing PT Pakan Subur** (`pakan-ternak-subur`): PT Pakan Subur mencampur pakan ternak. Jadwal perawatan mixer baru saja diubah, dan kepala produksi ingin laporan yang membandingkan sebelum dan sesudahnya.
- **Ringkasan Injeksi PT Sinar Jaya Plastik** (`plastik-sinar-jaya`): PT Sinar Jaya Plastik mencetak wadah plastik. Tim kaizen memasang sistem ganti cetakan cepat, dan supervisor perlu laporan untuk rapat bulanan.
- **Laporan Oven CV Mentari Pagi** (`roti-mentari-pagi`): CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Setelah urutan produksi diatur ulang, kepala produksi ingin ringkasan output, target, dan downtime oven.
- **Ringkasan Machining PT Presisi Motor** (`komponen-motor-presisi`): PT Presisi Motor membubut komponen sepeda motor. Program kaizen mengganti cara pengukuran di mesin, dan manajer ingin bukti hasilnya dalam satu laporan.
- **Laporan Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`): PT Sehat Sentosa Farma mengemas tablet dan sirup. Setelah prosedur pembersihan mesin dipersingkat, bagian produksi menyiapkan laporan sebelum vs sesudah untuk manajemen.
- **Ringkasan Tungku CV Tanah Liat Indah** (`keramik-tanah-liat`): CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik mencoba jadwal pembakaran baru dan ingin melihat dampaknya pada output dan downtime.
- **Laporan Mesin Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`): PT Lembar Nusantara memotong dan mengemas kertas. Pisau mesin potong kini diganti dengan jadwal tetap, dan bagian PPIC menyiapkan ringkasan hasilnya.
- **Ringkasan Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`): PT Cahaya Terang merakit lampu LED. Setelah stasiun kerja ditata ulang, supervisor lini membuat laporan KPI dan grafik tren untuk rapat produksi.

## L09-P1

- **B2:** Level 9 · Practice 1 — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F16); Output dalam botol, Downtime dalam menit. Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.
- **B6:** 1. Di I2, hitung total "Output" (kolom C) seluruh data dengan SUM. Data produksi ada di baris 2 sampai 16.
- **B7:** 2. Di I3, hitung total "Target" (kolom D) seluruh data dengan SUM. Data produksi ada di baris 2 sampai 16.
- **B8:** 3. Di I4, hitung % capaian: total Output dibagi total Target (boleh merujuk I2 dan I3). Jangan dikali 100; tampilkan sebagai persen dengan Ctrl+Shift+%. Data produksi ada di baris 2 sampai 16.
- **B9:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (30 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Range-nya `C2:C16`: dari baris 2 sampai baris data terakhir, tanpa judul kolom.
- Hint 2: Klik `I2`, ketik `=SUM(`, blok kolom Output, tutup kurung, Enter.
- Tip: `l09-kpi-total`

### Soal 2 (30 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Sama seperti `I2`, tapi range-nya kolom D.
- Hint 2: Target dijumlah, bukan dirata-rata.
- Tip: `l09-kpi-target`

### Soal 3 (40 poin; formula_present, not_hard_coded, value_equals_key)

- Hint 1: Rumusnya cukup `=I2/I3`.
- Hint 2: Kalau hasilnya 97 atau 9700%, berarti masih dikali 100; hapus `*100`-nya.
- Tip: `l09-persen-capaian`

### Materi

- **KPI pertama: total dengan `SUM`** (`l09-p1-total`, pelajaran `kpi-persen-capaian`): KPI (Key Performance Indicator) adalah angka ringkas yang dilihat atasan lebih dulu. Yang paling dasar: total hasil dan total target dalam satu periode.
  - Contoh: `=SUM(C2:C31)`: total kolom `C` (misalnya jumlah order yang dikirim gudang) dari baris 2 sampai 31.
  - Langkah: Klik sel tujuan, ketik `=SUM(`. / Blok kolom angkanya dari baris 2 sampai baris terakhir. / Tutup kurung, Enter. Atau pakai AutoSum dengan [[Alt+=]] lalu cek range-nya.
  - Shortcut: Alt+=
- **% capaian: hasil dibagi target** (`l09-p1-persen`, pelajaran `kpi-persen-capaian`): % capaian menunjukkan seberapa dekat hasil dengan target. 100% berarti tepat target, di bawah 100% berarti kurang, di atasnya berarti lebih.
  - Contoh: `=I2/I3`: total hasil di `I2` dibagi total target di `I3`; 2.850 / 3.000 = 0,95, tampil 95% setelah diformat persen.
  - Langkah: Ketik `=I2/I3` di sel % capaian. / Tekan [[Ctrl+Shift+%]] untuk format persen. / Jangan dikali 100: format persen sudah mengalikannya untuk tampilan.
  - Shortcut: Ctrl+Shift+%

## L09-P2

- **B2:** Level 9 · Practice 2 — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F16); Output dalam botol, Downtime dalam menit. Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.
- **B6:** 1. Di I2:J2, hitung rata-rata "Output" (kolom C) untuk tiap periode dengan AVERAGEIFS. Kriterianya kolom "Periode" (kolom F) sama dengan judul kolom di I1 dan J1. Data produksi ada di baris 2 sampai 16.
- **B7:** 2. Di I3:J3, hitung total "Downtime (menit)" (kolom E) untuk tiap periode dengan SUMIFS, kriterianya judul kolom di I1 dan J1. Data produksi ada di baris 2 sampai 16.
- **B8:** 3. Di K2:K3, hitung selisihnya: nilai Sesudah dikurangi nilai Sebelum di baris yang sama. Data produksi ada di baris 2 sampai 16.
- **B9:** 4. Di L2:L3, hitung % perubahan: selisih dibagi nilai Sebelum. Jangan dikali 100; tampilkan sebagai persen dengan Ctrl+Shift+%. Data produksi ada di baris 2 sampai 16.
- **B10:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (25 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Urutan argumennya: range rata-rata dulu (`$C$2:$C$16`), lalu range kriteria (`$F$2:$F$16`) dan kriterianya (`I$1`).
- Hint 2: Kunci range dengan `$` supaya rumus di `I2` bisa disalin ke `J2`.
- Tip: `l09-averageifs-periode`

### Soal 2 (25 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Bentuknya sama dengan baris 2, hanya fungsinya `SUMIFS` dan range jumlahnya kolom E.
- Hint 2: Range jumlah dan range kriteria harus sama panjang.
- Tip: `l09-sumifs-periode`

### Soal 3 (20 poin; formula_present, not_hard_coded, value_equals_key)

- Hint 1: `K2` cukup `=J2-I2`, lalu salin ke `K3`.
- Hint 2: Selisih downtime yang negatif berarti downtime turun.
- Tip: `l09-selisih`

### Soal 4 (30 poin; formula_present, not_hard_coded, value_equals_key)

- Hint 1: `L2` bisa `=K2/I2` atau `=(J2-I2)/I2`.
- Hint 2: Pembaginya nilai Sebelum (kolom I), bukan Sesudah.
- Tip: `l09-persen-perubahan`

### Materi

- **`AVERAGEIFS`: rata-rata per periode** (`l09-p2-averageifs`, pelajaran `before-after`): Untuk membandingkan sebelum dan sesudah perbaikan, hitung rata-rata tiap periode dari log yang sama, dengan kriteria kolom periode.
  - Contoh: `=AVERAGEIFS($D$2:$D$41,$E$2:$E$41,I$1)`: rata-rata kolom `D` untuk baris yang kolom `E`-nya sama dengan judul di `I1` (misalnya `Lama`).
  - Langkah: Tulis nama periode sebagai judul kolom, misalnya `I1` dan `J1`. / Tulis rumus di `I2` dengan kriteria `I$1`. / Salin ke `J2`: kriterianya ikut bergeser ke `J$1`.
  - Shortcut: F4
- **`SUMIFS`: total per periode** (`l09-p2-sumifs`, pelajaran `before-after`): Total yang dibandingkan, misalnya menit downtime, dijumlah per periode dengan `SUMIFS` dan kriteria yang sama.
  - Contoh: `=SUMIFS($F$2:$F$41,$E$2:$E$41,I$1)`: total kolom `F` untuk periode di `I1`.
  - Langkah: Range jumlah dulu, lalu pasangan range kriteria dan kriterianya. / Kunci range dengan [[F4]], biarkan baris judul kriteria terkunci (`I$1`).
  - Shortcut: F4
- **Selisih dan % perubahan** (`l09-p2-perubahan`, pelajaran `before-after`): Selisih menunjukkan berapa banyak angkanya berubah; % perubahan menunjukkan seberapa besar perubahan itu dibanding angka awal.
  - Contoh: `=(J2-I2)/I2`: dari 480 ke 540: (540 − 480) / 480 = 0,125, tampil 12,5% setelah diformat persen.
  - Langkah: Selisih: `=J2-I2` (sesudah dikurangi sebelum). / % perubahan: selisih dibagi nilai sebelum. / Format persen dengan [[Ctrl+Shift+%]].
  - Shortcut: Ctrl+Shift+%

## L09-P3

- **B2:** Level 9 · Practice 3 — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F15); Output dalam botol, Downtime dalam menit. Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.
- **B6:** 1. Tabel H1:I8 sudah berisi total downtime tiap mesin dari log. Di L2:L6, ambil 5 total downtime terbesar dari I2:I8 dengan LARGE; peringkatnya ada di K2:K6. Data produksi ada di baris 2 sampai 15.
- **B7:** 2. Di M2:M6, cari nama mesin untuk tiap downtime di L2:L6 dengan INDEX dan MATCH (atau XLOOKUP) ke tabel H2:I8. Tidak ada total yang kembar, jadi tiap angka cocok dengan satu mesin. Data produksi ada di baris 2 sampai 15.
- **B8:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (50 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Di `L2`: `=LARGE($I$2:$I$8,K2)`, lalu salin sampai `L6`.
- Hint 2: Kunci range-nya dengan `$`, tapi biarkan `K2` bergeser.
- Tip: `l09-large-top-n`

### Soal 2 (50 poin; formula_present, not_hard_coded, uses_any_function, value_equals_key)

- Hint 1: `MATCH(L2,$I$2:$I$8,0)` memberi posisi baris; `INDEX($H$2:$H$8,...)` mengambil nama di posisi itu.
- Hint 2: Jangan lupa argumen `0` di `MATCH` supaya mencari yang sama persis.
- Tip: `l09-nama-top-n`

### Materi

- **`LARGE`: Top N tanpa mengurutkan data** (`l09-p3-large`, pelajaran `top-n`): `LARGE` mengambil nilai terbesar ke-1, ke-2, dan seterusnya dari satu range. Data aslinya tidak perlu diurutkan, jadi laporan tetap ikut berubah saat data berubah.
  - Contoh: `=LARGE($C$2:$C$12,K2)`: nilai terbesar ke-`K2` dari kolom `C`; dengan `K2` = 1 hasilnya nilai paling besar.
  - Langkah: Tulis peringkat 1 sampai 5 di satu kolom. / Di sebelahnya, tulis `LARGE` dengan range terkunci dan k dari sel peringkat. / Salin ke bawah dengan [[Ctrl+D]].
  - Shortcut: Ctrl+D
- **Nama di balik nilai Top N** (`l09-p3-index-match`, pelajaran `top-n`): Setelah nilai terbesarnya ketemu, cari baris yang punya nilai itu dan ambil namanya. `MATCH` mencari posisinya, `INDEX` mengambil isinya.
  - Contoh: `=INDEX($B$2:$B$12,MATCH(L2,$C$2:$C$12,0))`: nama proses di kolom `B` yang waktunya sama dengan `L2`.
  - Langkah: `MATCH(nilai, kolom_nilai, 0)` memberi posisi. / `INDEX(kolom_nama, posisi)` mengambil namanya. / Kunci kedua range dengan [[F4]] lalu salin ke bawah.
  - Shortcut: F4
- **Atau cukup `XLOOKUP`** (`l09-p3-xlookup`, pelajaran `top-n`): `XLOOKUP` menggabungkan `INDEX` dan `MATCH` dalam satu fungsi, dan sudah ada di Excel 2021.
  - Contoh: `=XLOOKUP(L2,$C$2:$C$12,$B$2:$B$12)`: cari `L2` di kolom `C`, kembalikan isi kolom `B` di baris yang sama.
  - Langkah: Argumen pertama nilai yang dicari, kedua kolom tempat mencari, ketiga kolom hasil. / Kalau ada dua nilai kembar, keduanya memberi nama yang sama; pastikan nilainya unik.

## L09-P4

- **B2:** Level 9 · Practice 4 — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F16); Output dalam botol, Downtime dalam menit. Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.
- **B6:** 1. Di I2:I6, hitung total "Output" (kolom C) tiap tanggal di H2:H6 dengan SUMIFS (kolom "Tanggal" di kolom A). Data produksi ada di baris 2 sampai 16.
- **B7:** 2. Buat Line Chart dari tabel H1:I6: blok H1:I6, lalu Insert → Insert Line or Area Chart → Line. Garisnya harus dari I2:I6 dengan label sumbu tanggal di H2:H6. Posisi, ukuran, dan judul grafik bebas. Data produksi ada di baris 2 sampai 16.
- **B8:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (50 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Di `I2`: `=SUMIFS($C$2:$C$16,$A$2:$A$16,H2)`, lalu salin ke bawah.
- Hint 2: Kriterianya sel tanggal di kolom H, jangan diketik ulang.
- Tip: `l09-sumifs-per-tanggal`

### Soal 2 (50 poin; chart_present)

- Hint 1: Blok judul kolomnya juga (`H1:I1`), supaya Excel memakai kolom H sebagai label sumbu.
- Hint 2: Kalau garisnya salah range, klik kanan grafik → Select Data, lalu Edit seri atau label sumbunya.
- Tip: `l09-line-chart`

### Materi

- **Satu titik per tanggal** (`l09-p4-sumifs-tanggal`, pelajaran `grafik-tren`): Log harian sering berisi beberapa baris per tanggal (per mesin, per shift). Grafik tren butuh satu angka per tanggal, jadi jumlahkan dulu dengan `SUMIFS`.
  - Contoh: `=SUMIFS($D$2:$D$40,$A$2:$A$40,H2)`: total kolom `D` untuk tanggal yang tertulis di `H2`.
  - Langkah: Tulis daftar tanggal di satu kolom. / Di sebelahnya, tulis `SUMIFS` dengan kriteria sel tanggal. / Salin ke bawah.
- **Insert Line Chart** (`l09-p4-line`, pelajaran `grafik-tren`): Line Chart cocok untuk tren: naik-turunnya angka dari hari ke hari terlihat dari arah garisnya.
  - Contoh: `=SUM(I2:I8)`: grafiknya sendiri tidak memakai rumus; yang digambar adalah isi `I2:I8` yang sudah dihitung.
  - Langkah: Blok tabel ringkasnya termasuk judul kolom. / Insert → Insert Line or Area Chart → Line. / Geser grafiknya supaya tidak menutupi data.
- **Select Data: cek range grafik** (`l09-p4-select-data`, pelajaran `grafik-tren`): Grafik menyimpan range seri dan label sumbunya. Kalau garisnya aneh, biasanya range-nya kurang satu baris atau ikut judul.
  - Contoh: `=Data!$I$2:$I$8`: bentuk range seri yang terlihat di kotak Edit Series.
  - Langkah: Klik kanan grafik → Select Data. / Edit seri di kiri untuk range nilainya. / Edit Horizontal (Category) Axis Labels di kanan untuk range tanggalnya.

## L09-P5

- **B2:** Level 9 · Practice 5 — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F16); Output dalam botol, Downtime dalam menit. Pasang Conditional Formatting langsung di kolom data yang disebut tiap soal, lalu klik Finish.
- **B6:** 1. Tandai Output yang kurang dari 2370: blok C2:C16, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than, isi 2370. Warnanya bebas. Data produksi ada di baris 2 sampai 16.
- **B7:** 2. Beri Data Bars pada kolom Downtime: blok E2:E16, lalu Home → Conditional Formatting → Data Bars, pilih salah satu warna. Data produksi ada di baris 2 sampai 16.
- **B8:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (50 poin; conditional_format)

- Hint 1: Range-nya dari `C2` sampai `C16`, tanpa judul kolom.
- Hint 2: Ketik angkanya langsung di kotak Less Than, bukan alamat sel.
- Tip: `l09-cf-less-than`

### Soal 2 (50 poin; conditional_format)

- Hint 1: Gradient Fill atau Solid Fill sama-sama Data Bars.
- Hint 2: Kalau range-nya keliru, perbaiki lewat Conditional Formatting → Manage Rules → Applies to.
- Tip: `l09-data-bars`

### Materi

- **Highlight Cells Rules → Less Than** (`l09-p5-less-than`, pelajaran `conditional-formatting`): Conditional Formatting mewarnai sel otomatis sesuai aturan. Less Than menandai sel yang nilainya di bawah batas, misalnya output yang belum capai standar.
  - Contoh: `=C2<500`: aturan Less Than 500 sama artinya dengan rumus ini: sel berwarna kalau hasilnya `TRUE`.
  - Langkah: Blok range angkanya, tanpa judul kolom. / Home → Conditional Formatting → Highlight Cells Rules → Less Than. / Isi angka batasnya, pilih warna, OK.
- **Data Bars** (`l09-p5-data-bars`, pelajaran `conditional-formatting`): Data Bars menggambar batang di dalam sel. Makin besar nilainya, makin panjang batangnya, jadi yang paling besar langsung kelihatan tanpa mengurutkan data.
  - Contoh: `=MAX(E2:E20)`: sel dengan nilai sebesar hasil ini mendapat batang paling panjang.
  - Langkah: Blok range angkanya. / Home → Conditional Formatting → Data Bars. / Pilih Gradient Fill atau Solid Fill.
- **Manage Rules: ubah atau hapus aturan** (`l09-p5-manage`, pelajaran `conditional-formatting`): Semua aturan Conditional Formatting di sheet bisa dilihat dan diubah di satu tempat, termasuk range Applies to dan angka batasnya.
  - Contoh: `=$C$2:$C$20`: bentuk range di kolom Applies to pada jendela Manage Rules.
  - Langkah: Home → Conditional Formatting → Manage Rules. / Pilih This Worksheet di Show formatting rules for. / Klik aturannya → Edit Rule, atau ubah Applies to lalu OK.

## L09-T

- **B2:** Level 9 · Test — Laporan Kaizen PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output. / Log produksi harian ada di sheet "Data" (A1:F21); Output dalam botol, Downtime dalam menit. Tulis jawabanmu di sheet Data mulai kolom H, lalu klik Finish.
- **B6:** 1. Di I2, hitung total "Output" (kolom C) seluruh data dengan SUM. Data produksi ada di baris 2 sampai 21.
- **B7:** 2. Di I3, hitung % capaian: total Output dibagi total "Target" (kolom D). Jangan dikali 100; tampilkan sebagai persen. Data produksi ada di baris 2 sampai 21.
- **B8:** 3. Di I6:I7, hitung rata-rata "Output" untuk periode di H6 dan H7 dengan AVERAGEIFS (kolom "Periode" di kolom F). Data produksi ada di baris 2 sampai 21.
- **B9:** 4. Tabel M1:N6 berisi total downtime tiap mesin. Di I10:I12, ambil 3 downtime terbesar dengan LARGE (peringkat di H10:H12), dan di J10:J12 nama mesinnya dengan INDEX dan MATCH atau XLOOKUP. Tidak ada total yang kembar. Data produksi ada di baris 2 sampai 21.
- **B10:** 5. Tabel P1:Q5 berisi total Output tiap tanggal. Buat Line Chart dari tabel itu: garisnya dari Q2:Q5 dengan label sumbu tanggal di P2:P5. Posisi dan judul grafik bebas. Data produksi ada di baris 2 sampai 21.
- **B11:** 6. Tandai Output (C2:C21) yang kurang dari 2160 dengan Conditional Formatting → Highlight Cells Rules → Less Than. Warnanya bebas. Data produksi ada di baris 2 sampai 21.
- **B12:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (15 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Range-nya `C2:C21`.
- Tip: `l09-kpi-total`

### Soal 2 (15 poin; formula_present, not_hard_coded, value_equals_key)

- Hint 1: Contohnya `=I2/SUM(D2:D21)`.
- Tip: `l09-persen-capaian`

### Soal 3 (20 poin; formula_present, not_hard_coded, uses_functions, value_equals_key)

- Hint 1: Kriterianya sel `H6`; kunci kedua range dengan `$` lalu salin ke `I7`.
- Tip: `l09-averageifs-periode`

### Soal 4 (20 poin; formula_present, not_hard_coded, uses_any_function, value_equals_key)

- Hint 1: `=LARGE($N$2:$N$6,H10)` untuk angkanya, lalu cari namanya di `M2:M6`.
- Tip: `l09-nama-top-n`

### Soal 5 (15 poin; chart_present)

- Hint 1: Blok `P1:Q5` termasuk judulnya, lalu Insert → Line.
- Tip: `l09-line-chart`

### Soal 6 (15 poin; conditional_format)

- Hint 1: Isi angka 2160 langsung di kotak Less Than.
- Tip: `l09-cf-less-than`

## Tips

- **`SUM` untuk angka KPI** (`l09-kpi-total`): Total output dan total target cukup dengan `SUM` dari satu kolom penuh, dari baris 2 sampai baris data terakhir. Klik sel di bawah kolom angka lalu tekan Alt+= untuk AutoSum, tapi cek range-nya sebelum Enter.
- **Target ikut dijumlah, bukan dirata-rata** (`l09-kpi-target`): Target harian per mesin dijumlah sama seperti output, supaya keduanya bisa dibandingkan apel dengan apel. Pakai range yang barisnya sama dengan range output.
- **% capaian: bagi, lalu format persen** (`l09-persen-capaian`): Persen capaian adalah output dibagi target, misalnya `=I2/I3`. Jangan dikali 100: hasil 0,97 tampil sebagai 97% setelah diformat dengan Ctrl+Shift+%.
- **`AVERAGEIFS`: rata-rata per periode** (`l09-averageifs-periode`): `AVERAGEIFS` merata-rata hanya baris yang cocok dengan kriteria, misalnya Periode = Sebelum. Ambil kriterianya dari sel judul (`I$1`) supaya satu rumus bisa disalin ke kolom Sesudah.
- **`SUMIFS`: total per periode** (`l09-sumifs-periode`): `SUMIFS` menjumlah kolom Downtime untuk baris yang Periode-nya cocok. Range jumlah dan range kriteria harus sama panjang; kunci keduanya dengan `$` sebelum menyalin ke samping.
- **Selisih: sesudah dikurangi sebelum** (`l09-selisih`): Selisih positif berarti angkanya naik, negatif berarti turun. Untuk downtime, selisih negatif justru kabar baik. Biasakan urutannya selalu sesudah dikurangi sebelum.
- **% perubahan: selisih dibagi angka awal** (`l09-persen-perubahan`): % perubahan = (sesudah − sebelum) / sebelum. Pembaginya selalu angka sebelum. Pakai tanda kurung, lalu format persen dengan Ctrl+Shift+%.
- **`LARGE`: nilai terbesar ke-k** (`l09-large-top-n`): `=LARGE(range, k)` mengambil nilai terbesar ke-k. Isi k dari sel peringkat di sebelahnya, lalu kunci range-nya dengan `$` supaya rumus bisa disalin ke bawah untuk Top 5.
- **Nama untuk nilai Top N: `INDEX` + `MATCH` atau `XLOOKUP`** (`l09-nama-top-n`): Cari nilai hasil `LARGE` di kolom total, lalu ambil nama mesin di baris yang sama: `=INDEX($H$2:$H$9,MATCH(L2,$I$2:$I$9,0))` atau `=XLOOKUP(L2,$I$2:$I$9,$H$2:$H$9)`. Cara ini aman kalau tidak ada nilai kembar.
- **Total per tanggal sebelum membuat grafik** (`l09-sumifs-per-tanggal`): Log produksi berisi beberapa mesin per tanggal. Jumlahkan dulu per tanggal dengan `SUMIFS`, baru grafiknya menunjukkan satu titik per hari.
- **Line Chart untuk tren** (`l09-line-chart`): Blok tabelnya termasuk judul kolom, lalu Insert → Insert Line or Area Chart → Line. Kolom teks di kiri otomatis jadi label sumbu, kolom angka jadi garisnya.
- **Highlight Cells Rules → Less Than** (`l09-cf-less-than`): Blok range angkanya, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than. Isi angka batasnya dan pilih warna. Sel yang nilainya di bawah batas langsung berwarna dan ikut berubah saat datanya berubah.
- **Data Bars: grafik kecil di dalam sel** (`l09-data-bars`): Blok range angkanya, lalu Home → Conditional Formatting → Data Bars, pilih satu warna. Panjang batang mengikuti besar nilainya, jadi downtime terlama langsung kelihatan.

## Pelajaran

### KPI dan persen capaian (`kpi-persen-capaian`)

KPI adalah angka ringkas yang dibaca atasan lebih dulu: total hasil, total target, dan persen capaiannya. Total cukup dengan `SUM`; persen capaian adalah hasil dibagi target, lalu diformat persen.

**Total hasil dan total target**

Jumlahkan kolom hasil dan kolom target dengan `SUM`, dari baris 2 sampai baris data terakhir. Range keduanya harus sama barisnya supaya yang dibandingkan periode yang sama.

AutoSum ([[Alt+=]]) menebak range sendiri. Cek tebakannya sebelum Enter, terutama kalau ada baris kosong di tengah data.

**Persen capaian**

Rumusnya hasil dibagi target, misalnya `=I2/I3`. Hasil 0,95 berarti 95% dari target.

Jangan dikali 100. Tekan [[Ctrl+Shift+%]] untuk menampilkan 0,95 sebagai 95%. Kalau dikali 100, angka yang tersimpan jadi 95 dan tampil 9500% setelah diformat persen.

Sintaks: `=total_hasil/total_target`
- `total_hasil`: Sel berisi `SUM` kolom hasil, misalnya `I2`.
- `total_target`: Sel berisi `SUM` kolom target, misalnya `I3`.
- Contoh: **Total order yang dikirim gudang**: {"table":{"headers":["Hari","Dikirim","Rencana"],"rows":[["Hari 1",950,1000],["Hari 2",1020,1000],["Hari 3",880,1000]]},"formula":"=SUM(B2:B4)","result":"`2850`.","note":"950 + 1020 + 880."}
- Contoh: **Persen capaian dari tabel yang sama**: {"table":{"headers":["Hari","Dikirim","Rencana"],"rows":[["Hari 1",950,1000],["Hari 2",1020,1000],["Hari 3",880,1000]]},"formula":"=SUM(B2:B4)/SUM(C2:C4)","result":"`0,95`, tampil `95%` setelah diformat persen.","note":"2850 / 3000. Gudang mengirim 95% dari target tiga hari itu."}

Kesalahan umum:
- Mengalikan dengan 100 lalu memberi format persen, sehingga tampil 9500%.
- Range target tidak sama panjang dengan range hasil, sehingga yang dibandingkan bukan periode yang sama.
- Merata-rata target harian padahal hasilnya dijumlah.

Shortcut:
- [[Alt+=]]: AutoSum: menulis `SUM` dengan range tebakan Excel.
- [[Ctrl+Shift+%]]: Format persen tanpa desimal.

### Before vs after: membandingkan dua periode (`before-after`)

Untuk melihat hasil perbaikan (kaizen), hitung angka yang sama untuk periode sebelum dan sesudah dengan `AVERAGEIFS` atau `SUMIFS`, lalu hitung selisih dan persen perubahannya.

**Satu log, dua periode**

Log yang punya kolom periode (`Sebelum`/`Sesudah`) bisa diringkas per periode tanpa dipisah sheet. Tulis nama periode sebagai judul kolom ringkasan, lalu pakai sel judul itu sebagai kriteria.

`AVERAGEIFS` untuk rata-rata (output per hari), `SUMIFS` untuk total (menit downtime). Kunci range dengan [[F4]] dan baris judul kriteria dengan `I$1`, supaya satu rumus bisa disalin ke kolom periode berikutnya.

**Selisih dan persen perubahan**

Selisih = sesudah − sebelum. Positif berarti naik, negatif berarti turun. Untuk downtime atau cacat, turun justru bagus.

Persen perubahan = selisih / sebelum. Pembaginya selalu angka sebelum, karena perubahan diukur dari titik awal.

Sintaks: `=AVERAGEIFS(range_rata_rata,range_kriteria,kriteria)`
- `range_rata_rata`: Kolom angka yang dirata-rata, misalnya `$C$2:$C$41`.
- `range_kriteria`: Kolom periode, sama panjang dengan range rata-rata.
- `kriteria`: Nama periode, sebaiknya dari sel judul seperti `I$1`.
- Contoh: **Rata-rata kemasan per jam, sebelum dan sesudah tata letak baru**: {"table":{"headers":["Jam","Kemasan","Tahap"],"rows":[["J1",400,"Lama"],["J2",440,"Lama"],["J3",500,"Baru"],["J4",520,"Baru"]]},"formula":"=AVERAGEIFS(B2:B5,C2:C5,\"Baru\")","result":"`510`.","note":"(500 + 520) / 2. Untuk tahap Lama hasilnya (400 + 440) / 2 = 420."}
- Contoh: **Persen perubahan dari 420 ke 510**: {"table":{"headers":["Angka","Lama","Baru"],"rows":[["Rata-rata",420,510]]},"formula":"=(C2-B2)/B2","result":"`0,2142857…`, tampil `21%` setelah diformat persen.","note":"Selisihnya 90, dibagi angka sebelum 420."}

Kesalahan umum:
- Membagi selisih dengan angka sesudah, bukan angka sebelum.
- Mengetik kriteria `"Sebelum"` di tiap rumus, sehingga rumusnya tidak bisa disalin ke kolom Sesudah.
- Range rata-rata dan range kriteria beda panjang, sehingga hasilnya `#VALUE!`.

Shortcut:
- [[F4]]: Mengunci range dengan `$` sebelum rumus disalin.
- [[Ctrl+Shift+%]]: Format persen.

### Top N: nilai terbesar dan namanya (`top-n`)

`LARGE` mengambil nilai terbesar ke-k dari satu range. Pasangkan dengan `INDEX` + `MATCH` atau `XLOOKUP` untuk mendapat nama di baris yang sama, misalnya 5 mesin dengan downtime terlama.

**Nilai terbesar ke-k**

`=LARGE(range,k)`: k = 1 nilai paling besar, k = 2 terbesar kedua, dan seterusnya. Tulis 1 sampai 5 di kolom peringkat, lalu ambil k dari sel itu.

Data tidak perlu diurutkan. Kalau datanya berubah, Top N ikut berubah sendiri.

**Nama di balik nilainya**

`MATCH(nilai,kolom_nilai,0)` memberi posisi baris nilai itu; `INDEX(kolom_nama,posisi)` mengambil namanya. `XLOOKUP(nilai,kolom_nilai,kolom_nama)` melakukan keduanya sekaligus.

Cara ini aman kalau tidak ada nilai kembar. Kalau dua mesin punya total sama, keduanya akan mendapat nama mesin pertama.

Sintaks: `=LARGE(array,k)`
- `array`: Range angka, dikunci dengan `$`.
- `k`: Peringkat: 1 untuk terbesar, 2 untuk terbesar kedua, dan seterusnya.
- Contoh: **Proses kerja terlama ke-2**: {"table":{"headers":["Proses","Menit"],"rows":[["Potong",35],["Jahit",80],["Pasang Kancing",20],["Setrika",45]]},"formula":"=LARGE(B2:B5,2)","result":"`45`.","note":"Urutan dari besar: 80, 45, 35, 20. Yang kedua 45."}
- Contoh: **Nama proses dengan 45 menit**: {"table":{"headers":["Proses","Menit"],"rows":[["Potong",35],["Jahit",80],["Pasang Kancing",20],["Setrika",45]]},"formula":"=INDEX(A2:A5,MATCH(45,B2:B5,0))","result":"`Setrika`.","note":"`MATCH` menemukan 45 di posisi 4, `INDEX` mengambil isi kolom A di posisi 4."}

Kesalahan umum:
- Lupa argumen `0` di `MATCH`, sehingga yang dicari bukan nilai yang sama persis.
- Range `LARGE` tidak dikunci, sehingga bergeser saat disalin ke bawah.
- Mengurutkan data asli dengan Sort, sehingga baris log berpindah dan laporan lain ikut berubah.

Shortcut:
- [[F4]]: Mengunci range `LARGE` dan `MATCH`.

### Grafik tren dengan Line Chart (`grafik-tren`)

Grafik tren menunjukkan naik-turun angka dari waktu ke waktu. Ringkas dulu log harian jadi satu angka per tanggal dengan `SUMIFS`, lalu buat Line Chart dari tabel ringkas itu.

**Siapkan tabel ringkas**

Log biasanya berisi beberapa baris per tanggal. Tulis daftar tanggal di satu kolom dan totalnya di sebelahnya dengan `SUMIFS`, supaya grafik punya satu titik per tanggal.

Kolom tanggal yang berupa teks (`Tgl 3`) otomatis jadi label sumbu. Kalau berupa angka tanggal, Excel kadang menganggapnya seri kedua; perbaiki lewat Select Data.

**Buat dan cek grafiknya**

Blok tabel ringkas termasuk judul kolom, lalu Insert → Insert Line or Area Chart → Line. Judul kolom angka jadi nama seri.

Klik kanan grafik → Select Data untuk mengecek range seri (kiri) dan label sumbu (kanan). Range yang kurang satu baris membuat titik terakhir hilang.

Sintaks: `=SUMIFS(range_jumlah,range_tanggal,sel_tanggal)`
- `range_jumlah`: Kolom angka di log, dikunci dengan `$`.
- `range_tanggal`: Kolom tanggal di log, sama panjang.
- `sel_tanggal`: Sel tanggal di tabel ringkas, misalnya `H2`.
- Contoh: **Total kiriman per tanggal**: {"table":{"headers":["Hari","Sopir","Kiriman"],"rows":[["Hari 1","Andi",30],["Hari 1","Budi",25],["Hari 2","Andi",28],["Hari 2","Budi",35]]},"formula":"=SUMIFS(C2:C5,A2:A5,\"Hari 2\")","result":"`63`.","note":"28 + 35. Hari 1 totalnya 55; dua angka ini jadi dua titik grafik."}
- Contoh: **Hari dengan kiriman terbanyak di tabel ringkas**: {"table":{"headers":["Hari","Total"],"rows":[["Hari 1",55],["Hari 2",63]]},"formula":"=INDEX(A2:A3,MATCH(MAX(B2:B3),B2:B3,0))","result":"`Hari 2`: titik tertinggi garis tren.","note":"Line Chart dari `A1:B3` punya dua titik, 55 lalu 63; rumus ini menyebut hari puncaknya."}

Kesalahan umum:
- Membuat grafik langsung dari log, sehingga ada beberapa titik untuk satu tanggal.
- Tidak memblok judul kolom, sehingga label sumbu jadi 1, 2, 3, bukan tanggal.
- Memilih Column Chart padahal yang diminta tren (Line).

### Conditional formatting: Less Than dan Data Bars (`conditional-formatting`)

Conditional Formatting mewarnai sel otomatis sesuai aturannya. Highlight Cells Rules → Less Than menandai angka di bawah batas; Data Bars menggambar batang yang panjangnya mengikuti nilai.

**Highlight Cells Rules**

Blok range angkanya tanpa judul kolom, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than. Isi angka batasnya dan pilih warna.

Aturannya tetap hidup: kalau angka di sel berubah, warnanya ikut menyesuaikan. Greater Than dan Equal To bekerja dengan cara yang sama.

**Data Bars**

Home → Conditional Formatting → Data Bars. Batang terpanjang untuk nilai terbesar di range itu, jadi yang menonjol langsung terlihat tanpa grafik terpisah.

**Manage Rules**

Home → Conditional Formatting → Manage Rules menampilkan semua aturan di sheet. Dari sana range Applies to dan angka batasnya bisa diubah, atau aturannya dihapus.

Sintaks: `=sel<batas`
- `sel`: Tiap sel di range yang diberi aturan.
- `batas`: Angka yang diisi di kotak Less Than; sel berwarna kalau perbandingannya `TRUE`.
- Contoh: **Scrap harian di bawah 20 kg**: {"table":{"headers":["Hari","Scrap (kg)"],"rows":[["Hari 1",18],["Hari 2",25],["Hari 3",12]]},"formula":"=B2<20","result":"`TRUE` untuk Hari 1 dan Hari 3: kedua sel itu berwarna.","note":"Aturan Less Than 20 pada `B2:B4` menguji tiap sel seperti rumus ini."}
- Contoh: **Data Bars di kolom yang sama**: {"table":{"headers":["Hari","Scrap (kg)"],"rows":[["Hari 1",18],["Hari 2",25],["Hari 3",12]]},"formula":"=MAX(B2:B4)","result":"`25`: batang Hari 2 paling panjang.","note":"Panjang batang lain sebanding dengan nilainya terhadap nilai terbesar dan terkecil di range."}

Kesalahan umum:
- Memblok judul kolom juga, sehingga aturan ikut berlaku pada judulnya.
- Mengetik alamat sel di kotak Less Than padahal yang diminta angka tetap.
- Membuat aturan baru berkali-kali alih-alih mengubah aturan lama di Manage Rules.
