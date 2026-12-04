# Level 8 "Lintas file": teks untuk review

Tiket 6.5. Dokumen ini berisi semua teks baru yang dibaca user:
- Instructions (contoh seed 7, skenario `minuman-segar-abadi`)
- soal dan hint
- Tips
- kartu Materi
- halaman pelajaran
- alasan penilaian baru

Jumlah baris data, kode batch, mesin/shift yang ditanya, dan isi kunci berubah per seed. Nama file sumber tetap: `sumber-l08-p1.xlsx` … `sumber-l08-p5.xlsx`, dan `sumber-l08-t.xlsx` untuk Test.

## Level

- Nama: **Lintas file**
- Jatah hint: 1
- Fungsi (Materi): SUMIFS, COUNTIFS, XLOOKUP, INDEX, MATCH
- Hanya Excel 2021
- Level 8 terbuka setelah Test Level 7 lulus. Setelah Test Level 8 lulus, UI menampilkan teks yang sudah ada: "Level 8 complete — Level 9 is coming soon". Level 9 tetap Under Construction.

## Alasan penilaian baru (src/core/grading/reasons.ts)

Soal rumus juga memakai `not_hard_coded` (alasan lama `hard_coded`). Rumus yang mengalikan rujukan dengan nol, misalnya `=[1]Sumber!A1*0+1234`, dihitung sebagai angka yang diketik.

- `no_external_link`: Rumus di {ref} belum merujuk file lain. Data sumbernya harus diambil dari file {expected}, bukan dari sheet di file ini.
- `wrong_external_file`: Rumus di {ref} sudah merujuk file lain, tapi file yang dirujuk bukan {expected}.
- `pivot_source_internal`: PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file {expected}.
- `pivot_source_query`: PivotTable dibuat dari query Power Query di file ini. Seharusnya langsung dari file {expected}: Insert → PivotTable → From External Data Source → Choose Connection → Browse for More.
- `pivot_source_wrong_file`: PivotTable sudah bersumber dari file lain, tapi file-nya bukan {expected}.
- `query_wrong_source`: Query Power Query untuk hasil di {ref} belum membaca file {expected}. Buat lewat Data → Get Data → From File → From Workbook.

## Skenario (bank, 10)

- **Laporan Gabungan PT Segar Abadi** (`minuman-segar-abadi`): PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu.
- **Rekap Dua File CV Benang Emas** (`garmen-benang-emas`): CV Benang Emas menjahit seragam kerja. Log jahit dicatat di satu file, laporan untuk atasan dibuat di file lain yang tinggal mengambil angkanya.
- **Laporan Mixing PT Pakan Subur** (`pakan-ternak-subur`): PT Pakan Subur mencampur pakan ternak. Kepala shift ingin laporan yang membaca log mixer dari file sumber, supaya log tidak perlu disalin setiap hari.
- **Rekap Injeksi Lintas File PT Sinar Jaya Plastik** (`plastik-sinar-jaya`): PT Sinar Jaya Plastik mencetak wadah plastik. Operator mengisi log di file sumber, dan supervisor merangkumnya di file laporan tanpa menyalin data.
- **Laporan Oven CV Mentari Pagi** (`roti-mentari-pagi`): CV Mentari Pagi memanggang roti. Log oven disimpan di file sendiri; pemilik ingin file laporan yang selalu mengikuti isi log itu.
- **Ringkasan Machining Lintas File PT Presisi Motor** (`komponen-motor-presisi`): PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin laporan mingguan yang mengambil data dari file log mesin CNC.
- **Rekap Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`): PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC memegang file log, sementara bagian PPIC membuat laporan dari file itu.
- **Laporan Tungku CV Tanah Liat Indah** (`keramik-tanah-liat`): CV Tanah Liat Indah membuat ubin dan genteng keramik. Log tungku dikirim sebagai file terpisah, dan pemilik ingin laporannya tersambung ke file itu.
- **Rekap Mesin Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`): PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin satu file laporan yang membaca log dari file sumber di folder yang sama.
- **Laporan Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`): PT Cahaya Terang merakit lampu LED. Supervisor lini ingin laporan, PivotTable, dan query yang semuanya mengambil data dari file log terpisah.

## L08-P1

- **B2:** Level 8 · Practice 1 — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F21). Langkah pertama: blok A1:F21 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p1.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Di I2:I4, ambil "Jumlah" (kolom E) batch yang kodenya ada di H2:H4 dengan rumus yang merujuk langsung sel di file sumber, misalnya =[sumber-l08-p1.xlsx]Sumber!E5. Di file sumber, batch H2 di baris 7, H3 di baris 19, H4 di baris 13. Data sumber ada di sheet Sumber file sumber-l08-p1.xlsx, baris 2 sampai 21.
- **B7:** 2. Di I7, hitung total "Jumlah" seluruh batch, dan di I8 total "Cacat", dengan SUM yang range-nya ada di file sumber (kolom E dan F). Data sumber ada di sheet Sumber file sumber-l08-p1.xlsx, baris 2 sampai 21.
- **B8:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (40 poin; formula_present, not_hard_coded, external_link, value_equals_key)

- Hint 1: Ketik `=` di `I2`, pindah ke file sumber dengan Ctrl+Tab, klik sel Jumlah batch itu, lalu Enter.
- Hint 2: Rumusnya harus menyebut nama file sumber; kalau yang tertulis hanya `E5` atau `Data!E5`, rumusnya masih merujuk file ini.

### Soal 2 (60 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: Ketik `=SUM(`, pindah ke file sumber, blok `E2` sampai baris terakhir, lalu tutup kurung dan Enter.
- Hint 2: Range-nya harus mencakup semua baris data, dari baris 2 sampai baris terakhir.

### Materi

- **Pindahkan data ke file sendiri** (`l08-p1-pindah`, pelajaran `external-link`): Data yang dipakai banyak laporan sebaiknya disimpan di satu file sumber. Laporan cukup mengambil angkanya lewat rumus, tanpa menyalin data.
  - Contoh: `=[stok.xlsx]Gudang!C2`: mengambil isi `C2` sheet `Gudang` di file `stok.xlsx`.
  - Langkah: Blok datanya, tekan [[Ctrl+X]]. / Buat workbook baru dengan [[Ctrl+N]], klik `A1`, tekan [[Ctrl+V]]. / Ganti nama sheet-nya, lalu File → Save As di folder yang sama dengan file laporan.
- **Membuat link dengan klik** (`l08-p1-klik-sel`, pelajaran `external-link`): Cara paling aman menulis external link: ketik `=`, pindah ke file sumber, klik selnya. Excel menulis nama file dan sheet-nya sendiri.
  - Contoh: `=[stok.xlsx]Gudang!$C$2`: hasil klik sel di file lain: Excel memberi tanda `$`. Hapus `$`-nya kalau rumus mau disalin ke bawah.
  - Langkah: Ketik `=` di sel laporan. / Tekan [[Ctrl+Tab]] untuk pindah ke file sumber, klik selnya. / Tekan Enter: Excel kembali ke file laporan.
- **`SUM` dengan range di file lain** (`l08-p1-sum`, pelajaran `external-link`): Range di file lain dipakai seperti range biasa di dalam fungsi. Total di laporan ikut berubah saat isi file sumber berubah.
  - Contoh: `=SUM([stok.xlsx]Gudang!$C$2:$C$40)`: total stok dari file `stok.xlsx` baris 2 sampai 40.
  - Langkah: Ketik `=SUM(` di file laporan. / Pindah ke file sumber, blok range-nya. / Ketik `)` lalu Enter.

## L08-P2

- **B2:** Level 8 · Practice 2 — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F21). Langkah pertama: blok A1:F21 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p2.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Di I2:I4, hitung total "Jumlah" tiap mesin di H2:H4 dengan SUMIFS yang range-nya ada di file sumber-l08-p2.xlsx (Jumlah di kolom E, Mesin di kolom B). Data sumber ada di sheet Sumber file sumber-l08-p2.xlsx, baris 2 sampai 21.
- **B7:** 2. Di J2:J4, hitung banyak batch tiap mesin di H2:H4 pada shift di M2, dengan COUNTIFS yang range-nya ada di file sumber-l08-p2.xlsx (Mesin di kolom B, Shift di kolom D). Data sumber ada di sheet Sumber file sumber-l08-p2.xlsx, baris 2 sampai 21.
- **B8:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (40 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: Bentuknya `=SUMIFS(` range Jumlah file sumber, range Mesin file sumber, `H2` `)`. Range dari file lain dipilih dengan klik setelah pindah ke file sumber.
- Hint 2: Kunci range file sumber dengan F4 supaya tidak bergeser saat rumus disalin ke bawah; `H2` dibiarkan tanpa `$`.

### Soal 2 (60 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: `COUNTIFS` memakai dua pasang: range Mesin dengan `H2`, lalu range Shift dengan `$M$2`.
- Hint 2: Mesin yang tidak punya batch di shift itu hasilnya `0`, bukan kosong.

### Materi

- **`SUMIFS` dengan range di file lain** (`l08-p2-sumifs`, pelajaran `rumus-lintas-file`): `sum_range` dan `criteria_range` boleh dari file sumber, sementara kriterianya sel di file laporan. Semua range harus sama panjang.
  - Contoh: `=SUMIFS([jual.xlsx]Log!$D$2:$D$50,[jual.xlsx]Log!$B$2:$B$50,A2)`: total penjualan toko di `A2` dari file `jual.xlsx`.
  - Langkah: Ketik `=SUMIFS(` di file laporan. / Pindah ke file sumber dengan [[Ctrl+Tab]], blok range angkanya, ketik koma. / Blok range kriteria di file sumber, koma, lalu kembali dan klik sel kriteria di file laporan.
- **`COUNTIFS` dengan dua kriteria** (`l08-p2-countifs`, pelajaran `rumus-lintas-file`): Setiap pasangan range dan kriteria ditulis berurutan. Sel kriteria yang sama untuk semua baris dikunci dengan `$`.
  - Contoh: `=COUNTIFS([jual.xlsx]Log!$B$2:$B$50,A2,[jual.xlsx]Log!$C$2:$C$50,$F$1)`: banyak transaksi toko `A2` untuk kategori di `F1`.
  - Langkah: Tulis pasangan pertama: range Toko file sumber, `A2`. / Tulis pasangan kedua: range Kategori file sumber, `$F$1`. / Salin rumusnya ke bawah.
- **File sumber harus terbuka** (`l08-p2-terbuka`, pelajaran `rumus-lintas-file`): `SUMIFS` dan `COUNTIFS` ke file lain menghasilkan `#VALUE!` kalau dihitung ulang saat file sumbernya tertutup. Nilai yang sudah tersimpan tetap ada sampai dihitung ulang.
  - Contoh: `=SUM([jual.xlsx]Log!$D$2:$D$50)`: `SUM` biasa tetap bisa dihitung walau `jual.xlsx` tertutup.
  - Langkah: Buka file sumbernya dulu. / Tekan [[Ctrl+Alt+F9]] di file laporan untuk menghitung ulang semua rumus.

## L08-P3

- **B2:** Level 8 · Practice 3 — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F15). Langkah pertama: blok A1:F15 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p3.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Di I2:I5, cari "Produk" tiap kode batch di H2:H5 dengan XLOOKUP ke file sumber-l08-p3.xlsx (Kode Batch di kolom A, Produk di kolom C). Data sumber ada di sheet Sumber file sumber-l08-p3.xlsx, baris 2 sampai 15.
- **B7:** 2. Di J2:J5, ambil "Cacat" tiap kode batch di H2:H5 dengan INDEX dan MATCH ke file sumber-l08-p3.xlsx (Kode Batch di kolom A, Cacat di kolom F). Data sumber ada di sheet Sumber file sumber-l08-p3.xlsx, baris 2 sampai 15.
- **B8:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (40 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: `lookup_value` adalah `H2` di file ini; `lookup_array` dan `return_array` diambil dari file sumber.
- Hint 2: Kunci kedua range file sumber dengan `$` sebelum menyalin rumus ke bawah.

### Soal 2 (60 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: `MATCH(H2, kolom kode file sumber, 0)` memberi posisi barisnya; `INDEX` mengambil kolom Cacat di posisi itu.
- Hint 2: Range `INDEX` dan `MATCH` harus mulai di baris yang sama, misalnya keduanya dari baris 2.

### Materi

- **`XLOOKUP` ke file lain** (`l08-p3-xlookup`, pelajaran `rumus-lintas-file`): `XLOOKUP` mencari kode di kolom file sumber dan mengembalikan isi kolom lain di baris yang sama. Hasilnya tetap bisa dihitung walau file sumbernya tertutup.
  - Contoh: `=XLOOKUP(A2,[karyawan.xlsx]Data!$A$2:$A$80,[karyawan.xlsx]Data!$C$2:$C$80)`: nama bagian karyawan dengan NIK di `A2`.
  - Langkah: Ketik `=XLOOKUP(A2,`. / Pindah ke file sumber, blok kolom kode, tekan [[F4]], ketik koma. / Blok kolom hasil, tekan [[F4]], tutup kurung, Enter.
- **`INDEX` dan `MATCH` ke file lain** (`l08-p3-index-match`, pelajaran `rumus-lintas-file`): `MATCH` mencari posisi kode di file sumber, `INDEX` mengambil isi kolom lain di posisi itu. Cara ini juga jalan di Excel versi lama.
  - Contoh: `=INDEX([karyawan.xlsx]Data!$D$2:$D$80,MATCH(A2,[karyawan.xlsx]Data!$A$2:$A$80,0))`: shift karyawan dengan NIK di `A2`.
  - Langkah: Tulis `MATCH` dulu dan cek hasilnya angka posisi. / Bungkus dengan `INDEX` yang range-nya kolom hasil di file sumber.

## L08-P4

- **B2:** Level 8 · Practice 4 — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F21). Langkah pertama: blok A1:F21 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p4.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Buat PivotTable lewat Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file sumber-l08-p4.xlsx, lalu tabel Sumber$. Pilih Existing Worksheet dan isi Location dengan sel H3 di sheet Data. Data sumber ada di sheet Sumber file sumber-l08-p4.xlsx, baris 2 sampai 21.
- **B7:** 2. Di PivotTable itu, masukkan "Mesin" ke Rows dan "Jumlah" ke Values (Sum). Data sumber ada di sheet Sumber file sumber-l08-p4.xlsx, baris 2 sampai 21. Cukup satu PivotTable.
- **B8:** 3. Angka di PivotTable itu harus total "Jumlah" tiap "Mesin" dari seluruh data file sumber. Data sumber ada di sheet Sumber file sumber-l08-p4.xlsx, baris 2 sampai 21. Kalau file sumber kamu ubah, simpan lalu Refresh PivotTable-nya.
- **B9:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (40 poin; pivot_source_external)

- Hint 1: PivotTable dari range di file ini tidak dihitung: sumbernya harus koneksi ke file sumber.
- Hint 2: Di jendela Existing Connections, klik Browse for More, cari file sumber di folder yang sama, lalu pilih tabel `Sumber$`.

### Soal 2 (30 poin; pivot_present)

- Hint 1: Field-nya sama dengan judul kolom di file sumber; seret ke kotak Rows dan Values.
- Hint 2: Cek judulnya "Sum of Jumlah"; kalau tertulis Count, ubah lewat Value Field Settings.

### Soal 3 (30 poin; pivot_values)

- Hint 1: Pastikan file sumber sudah disimpan dengan semua baris data sebelum membuat PivotTable.
- Hint 2: Angkanya tidak cocok? Klik kanan PivotTable → Refresh.

### Materi

- **PivotTable dari file lain** (`l08-p4-external-source`, pelajaran `pivot-file-lain`): PivotTable bisa membaca data langsung dari file sumber lewat koneksi, tanpa menyalin datanya ke file laporan.
  - Contoh: `=SUMIFS([beli.xlsx]Log!$D:$D,[beli.xlsx]Log!$B:$B,"Pemasok A")`: angka yang sama dengan baris `Pemasok A` di PivotTable dengan Rows Pemasok dan Values Sum of Nilai.
  - Langkah: Insert → PivotTable → From External Data Source. / Choose Connection → Browse for More, pilih file sumbernya → Open. / Pilih tabel nama sheet ber-`$` (misalnya `Log$`) → OK. / Existing Worksheet → klik sel tujuan → OK.
- **Field dari judul kolom file sumber** (`l08-p4-fields`, pelajaran `pivot-file-lain`): Daftar field di panel PivotTable Fields diambil dari baris judul file sumber. Seret ke Rows dan Values seperti PivotTable biasa.
  - Contoh: `=SUM([beli.xlsx]Log!$D:$D)`: sama dengan Grand Total PivotTable-nya.
  - Langkah: Seret field teks ke Rows. / Seret field angka ke Values; cek judulnya Sum of ….
- **Refresh dan Change Data Source** (`l08-p4-change-source`, pelajaran `pivot-file-lain`): Koneksi menyimpan lokasi file sumber lengkap dengan foldernya. Kalau file dipindah ke komputer lain, sambungkan ulang lalu Refresh.
  - Contoh: `=GETPIVOTDATA("Nilai",$H$3,"Pemasok","Pemasok A")`: mengambil angka `Pemasok A` dari PivotTable di `H3`.
  - Langkah: File sumber diubah? Simpan, lalu tekan [[Alt+F5]] di PivotTable. / File sumber dipindah? PivotTable Analyze → Change Data Source → Choose Connection, pilih ulang filenya.

## L08-P5

- **B2:** Level 8 · Practice 5 — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F21). Langkah pertama: blok A1:F21 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-p5.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Buat query lewat Data → Get Data → From File → From Workbook, pilih file sumber-l08-p5.xlsx, lalu sheet Sumber di Navigator. Muat hasilnya dengan Load To (atau Close & Load To) → Table → Existing worksheet di sel H1 sheet Data. Data sumber ada di sheet Sumber file sumber-l08-p5.xlsx, baris 2 sampai 21. Kolom "Kode Batch" dan "Mesin" hasilnya ada di H2:I21.
- **B7:** 2. Hasil query yang sama harus berupa tabel di H1:M21 dengan judul kolom yang sama dengan file sumber. Data sumber ada di sheet Sumber file sumber-l08-p5.xlsx, baris 2 sampai 21. Kolom "Produk" sampai "Cacat" hasilnya ada di J2:M21.
- **B8:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (40 poin; values_equal_key, query_source_file)

- Hint 1: From Table/Range membaca data di file ini; untuk soal ini pakai From Workbook supaya query membaca file sumber.
- Hint 2: Di Navigator, klik nama sheet `Sumber`, lalu tombol panah di sebelah Load → Load To.

### Soal 2 (60 poin; values_equal_key, is_table, query_source_file)

- Hint 1: Pilih Table dan Existing worksheet di jendela Import Data, lalu klik sel `H1`.
- Hint 2: Judul kolom tidak muncul di baris 1? Di Power Query Editor, pakai Use First Row as Headers.

### Materi

- **Get Data dari workbook lain** (`l08-p5-from-workbook`, pelajaran `power-query-file-lain`): Power Query bisa membaca sheet dari file lain. Query mencatat lokasi filenya, jadi setiap Refresh mengambil isi terbaru file itu.
  - Contoh: `=ROWS(Pemasok)`: banyak baris tabel hasil query bernama `Pemasok` di file laporan.
  - Langkah: Data → Get Data → From File → From Workbook. / Pilih file sumbernya → Import. / Di Navigator, klik nama sheet-nya untuk melihat isinya.
- **Load To: tabel di sel tertentu** (`l08-p5-load-to`, pelajaran `power-query-file-lain`): Hasil query dimuat sebagai Excel Table di sel yang kamu pilih. Jangan mengetik di dalam tabel itu, karena isinya diganti setiap Refresh.
  - Contoh: `=SUM(Pemasok[Nilai])`: total kolom `Nilai` tabel hasil query; ikut berubah setelah Refresh.
  - Langkah: Di Navigator, klik panah di tombol Load → Load To. / Pilih Table → Existing worksheet → klik sel tujuan → OK. / File sumber berubah? Data → Refresh All dengan [[Ctrl+Alt+F5]].
- **File sumber pindah folder** (`l08-p5-data-source`, pelajaran `power-query-file-lain`): Kalau file sumber dipindah, Refresh gagal karena query mencari di folder lama. Ganti lokasinya lewat Data Source Settings.
  - Contoh: `=COUNTA(Pemasok[Kode])`: cek jumlah baris setelah Refresh berhasil.
  - Langkah: Data → Get Data → Data Source Settings. / Pilih sumber lama → Change Source → Browse, pilih file barunya. / Close, lalu Refresh All.

## L08-T

- **B2:** Level 8 · Test — Laporan Gabungan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu. / Log batch ada di sheet "Data" (A1:F15). Langkah pertama: blok A1:F15 di sheet Data, tekan Ctrl+X, buat workbook baru dengan Ctrl+N, klik A1 lalu Ctrl+V. Ganti nama sheet-nya menjadi Sumber, lalu Save As sumber-l08-t.xlsx (Excel Workbook) di folder yang sama dengan file soal ini. Biarkan file sumber tetap terbuka saat mengerjakan. Semua jawaban ditulis di sheet Data mulai kolom H.
- **B6:** 1. Di I2:I3, ambil "Jumlah" (kolom E) batch di H2:H3 dengan rumus yang merujuk langsung sel di file sumber, misalnya =[sumber-l08-t.xlsx]Sumber!E4. Di file sumber, batch H2 ada di baris 9 dan H3 di baris 7. Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15.
- **B7:** 2. Di I6:I9, hitung total "Jumlah" tiap mesin di H6:H9 dengan SUMIFS yang range-nya ada di file sumber-l08-t.xlsx (Jumlah di kolom E, Mesin di kolom B). Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15.
- **B8:** 3. Di I12:I14, cari "Produk" tiap kode batch di H12:H14 dengan XLOOKUP ke file sumber-l08-t.xlsx (Kode Batch di kolom A, Produk di kolom C). Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15.
- **B9:** 4. Buat PivotTable dari file sumber-l08-t.xlsx lewat Insert → PivotTable → From External Data Source (tabel Sumber$), di Existing Worksheet sel L3 sheet Data. Masukkan "Shift" ke Rows dan "Cacat" ke Values (Sum). Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15.
- **B10:** 5. Angka di PivotTable itu harus total "Cacat" tiap "Shift" dari seluruh data file sumber. Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15. Kalau file sumber diubah, Refresh PivotTable-nya.
- **B11:** 6. Muat sheet Sumber file sumber-l08-t.xlsx dengan Power Query (Data → Get Data → From File → From Workbook) sebagai tabel di sel P1 sheet Data (Load To → Table → Existing worksheet). Hasilnya tabel P1:U15 dengan judul kolom yang sama dengan file sumber. Data sumber ada di sheet Sumber file sumber-l08-t.xlsx, baris 2 sampai 15.
- **B12:** Kalau sudah selesai, simpan juga file sumbernya, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya.

### Soal 1 (15 poin; formula_present, not_hard_coded, external_link, value_equals_key)

- Hint 1: Ketik =, pindah ke file sumber dengan Ctrl+Tab, klik selnya, lalu Enter.

### Soal 2 (20 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: Range dari file sumber dikunci dengan `$`; kriterianya `H6` di file ini.
- Hint 2: Hasilnya `#VALUE!`? Buka file sumbernya lalu tekan Ctrl+Alt+F9.

### Soal 3 (20 poin; formula_present, not_hard_coded, external_link, uses_functions, value_equals_key)

- Hint 1: `lookup_array` dan `return_array` diambil dari file sumber; `lookup_value` dari `H12`.

### Soal 4 (15 poin; pivot_source_external)

- Hint 1: Sumbernya harus koneksi ke file sumber: Choose Connection → Browse for More.

### Soal 5 (15 poin; pivot_values)

- Hint 1: Cek Rows berisi Shift saja dan Values berisi Sum of Cacat, lalu Refresh.

### Soal 6 (15 poin; values_equal_key, is_table, query_source_file)

- Hint 1: Pakai From Workbook, bukan From Table/Range: query harus membaca file sumber.
- Hint 2: Di jendela Import Data pilih Table dan Existing worksheet, lalu klik `P1`.

## Tips

- **Pindahkan data ke file sendiri** (`l08-pindah-sumber`): Blok datanya, Ctrl+X, Ctrl+N, lalu Ctrl+V di A1 workbook baru. Ganti nama sheet-nya dan Save As di folder yang sama dengan file laporan. Simpan dulu file sumbernya sebelum membuat rumus, supaya rumus mencatat nama file yang benar.
- **Rumus yang merujuk file lain** (`l08-rumus-link`): Ketik = lalu pindah ke file sumber dengan Ctrl+Tab, klik selnya, dan tekan Enter. Excel menulis sendiri nama file dan sheet-nya, misalnya `[sumber.xlsx]Sumber!$E$2`. Hapus tanda `$` kalau rumusnya mau disalin ke bawah.
- **Edit Links saat file dipindah** (`l08-edit-links`): Excel menyimpan nilai terakhir dari file sumber. Kalau file sumber dipindah atau diganti nama, buka Data → Edit Links → Change Source dan pilih file barunya, lalu Update Values. Simpan kedua file di folder yang sama supaya link tetap tersambung saat dibawa ke komputer lain.
- **`SUMIFS` ke file lain: buka file sumbernya** (`l08-sumifs-file-lain`): `SUMIFS` dan `COUNTIFS` yang merujuk file lain hanya bisa dihitung ulang kalau file sumbernya terbuka. Kalau tertutup, hasilnya bisa jadi `#VALUE!` setelah Update. Buka file sumbernya, lalu tekan Ctrl+Alt+F9 untuk menghitung ulang.
- **`COUNTIFS` dengan dua kriteria dari file lain** (`l08-countifs-file-lain`): Setiap pasangan range dan kriteria di `COUNTIFS` boleh dari file sumber, sementara kriterianya boleh sel di file laporan, misalnya `=COUNTIFS([sumber.xlsx]Sumber!$B:$B,H2,[sumber.xlsx]Sumber!$D:$D,$M$2)`. Kunci sel kriteria yang sama untuk semua baris dengan F4.
- **`XLOOKUP` ke tabel di file lain** (`l08-xlookup-file-lain`): `XLOOKUP` bisa mencari di range file sumber: `lookup_array` dan `return_array` diambil dari file itu, `lookup_value` dari file laporan. Berbeda dengan `SUMIFS`, `XLOOKUP` tetap bisa dihitung walau file sumbernya tertutup.
- **`INDEX` dan `MATCH` lintas file** (`l08-index-match-file-lain`): `MATCH` mencari posisi kode di kolom kode file sumber, `INDEX` mengambil isi kolom lain di posisi itu. Pastikan kedua range dimulai di baris yang sama, misalnya `$A$2:$A$40` dan `$F$2:$F$40`.
- **PivotTable dari file lain** (`l08-pivot-file-lain`): Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file sumber, pilih tabel Sumber$, lalu OK. Pilih Existing Worksheet dan klik sel tujuannya. Field-nya diambil dari judul kolom file sumber.
- **Refresh PivotTable yang bersumber file lain** (`l08-pivot-file-lain-refresh`): PivotTable dari file lain menyimpan salinan datanya. Setelah file sumber diubah dan disimpan, klik kanan PivotTable → Refresh atau tekan Alt+F5. Kalau file sumber dipindah, sambungkan ulang lewat PivotTable Analyze → Change Data Source.
- **Power Query dari workbook lain** (`l08-query-dari-file`): Data → Get Data → From File → From Workbook, pilih file sumber, lalu di Navigator pilih sheet Sumber → Transform Data atau Load To. Query mencatat lokasi file itu dan membacanya lagi setiap Refresh.
- **Close & Load To di sel tertentu** (`l08-query-muat-tabel`): Di Power Query Editor, Home → Close & Load → Close & Load To, pilih Table dan Existing worksheet, lalu klik sel tujuannya. Data sumber berubah? Data → Refresh All dengan Ctrl+Alt+F5.

## Pelajaran


### External link: rumus yang merujuk file lain (`external-link`)

External link adalah rumus yang mengambil angka dari workbook lain, misalnya `=[stok.xlsx]Gudang!C2`. Data cukup disimpan di satu file sumber, dan file laporan selalu mengikuti isinya.

**Bentuk rumusnya**

Rujukan ke file lain terdiri dari nama file dalam kurung siku, nama sheet, tanda seru, lalu selnya: `[stok.xlsx]Gudang!C2`. Kalau nama file atau sheet mengandung spasi, Excel menambahkan tanda kutip satu: `'[stok gudang.xlsx]Gudang'!C2`.

Saat file sumber ditutup, Excel menampilkan path lengkapnya, misalnya `'D:\Kerja\[stok.xlsx]Gudang'!C2`. Itu rumus yang sama; Excel hanya menunjukkan letak filenya.

**Cara paling aman: klik, jangan ketik**

Simpan dulu file sumbernya (Save As), supaya namanya sudah final. Lalu di file laporan ketik `=`, tekan [[Ctrl+Tab]] untuk pindah ke file sumber, klik selnya, dan tekan Enter.

Excel menulis rujukannya dengan tanda `$` (`$C$2`). Hapus `$`-nya, atau tekan [[F4]] beberapa kali, kalau rumusnya mau disalin ke bawah.

Range di file lain bisa dipakai di dalam fungsi seperti range biasa, misalnya `=SUM([stok.xlsx]Gudang!$C$2:$C$40)`.

**Nilai tersimpan di file laporan**

Excel menyimpan nilai terakhir dari file sumber di dalam file laporan. Jadi file laporan tetap menampilkan angka walau file sumbernya tidak ikut dibuka atau dikirim.

Saat file laporan dibuka, Excel bisa bertanya apakah link mau di-update. Pilih Update kalau file sumbernya ada dan isinya mungkin berubah.

Sintaks: `=[nama_file.xlsx]nama_sheet!sel`
- `nama_file.xlsx`: Nama workbook sumber dalam kurung siku, lengkap dengan ekstensinya.
- `nama_sheet`: Sheet di workbook sumber, diikuti tanda seru.
- `sel`: Sel atau range di sheet itu, misalnya `C2` atau `$C$2:$C$40`.
- Contoh: **Satu sel dari stok.xlsx (sheet Gudang)**: {"table":{"headers":["Kode","Barang","Stok"],"rows":[["BR-01","Kabel",120],["BR-02","Saklar",75],["BR-03","Lampu",60]]},"formula":"=[stok.xlsx]Gudang!C3","result":"`75`.","note":"Rumus ditulis di file laporan. `C3` di sheet `Gudang` file `stok.xlsx` adalah stok Saklar."}
- Contoh: **Total stok dari stok.xlsx (sheet Gudang)**: {"table":{"headers":["Kode","Barang","Stok"],"rows":[["BR-01","Kabel",120],["BR-02","Saklar",75],["BR-03","Lampu",60]]},"formula":"=SUM([stok.xlsx]Gudang!$C$2:$C$4)","result":"`255`.","note":"120 + 75 + 60. Kalau stok Kabel di file sumber diubah jadi 100, total di file laporan ikut jadi 235 setelah di-update."}

### Edit Links, Change Source, dan Update Values (`edit-links`)

Link menyimpan lokasi file sumber. Kalau file dipindah dari laptop ke PC kantor atau diganti nama, sambungkan ulang lewat Data → Edit Links → Change Source, lalu Update Values.

**Kenapa link bisa putus**

Excel mencatat letak file sumber relatif terhadap file laporan, dan juga path lengkapnya. Selama kedua file ada di folder yang sama, link tetap tersambung walau foldernya dipindah bersama-sama.

Link putus kalau file sumber diganti nama, dipindah ke folder lain sendirian, atau tidak ikut disalin. Angka di file laporan tetap ada (nilai tersimpan), tapi tidak bisa di-update.

**Edit Links**

Buka Data → Edit Links (di grup Queries & Connections). Daftarnya berisi semua file sumber beserta statusnya.

Change Source: pilih file sumber yang benar, lalu OK. Semua rumus yang merujuk file lama langsung diarahkan ke file baru.

Update Values mengambil ulang angka dari file sumber. Break Link mengganti semua rumus dengan nilainya saja; pakai hanya kalau link memang tidak dibutuhkan lagi.

Sintaks: `=[nama_file_baru.xlsx]nama_sheet!sel`
- `nama_file_baru.xlsx`: Setelah Change Source, nama file di semua rumus berganti ke file yang dipilih.
- `nama_sheet!sel`: Sheet dan sel tetap sama, jadi file baru harus punya sheet dengan nama yang sama.
- Contoh: **Sebelum Change Source: stok-lama.xlsx (sheet Gudang)**: {"table":{"headers":["Kode","Barang","Stok"],"rows":[["BR-01","Kabel",120],["BR-02","Saklar",75]]},"formula":"=[stok-lama.xlsx]Gudang!C2","result":"`120`.","note":"Rumus masih merujuk file lama. File itu sudah diganti nama, jadi Update Values gagal, tapi angka 120 tetap tampil."}
- Contoh: **Sesudah Change Source: stok-baru.xlsx (sheet Gudang)**: {"table":{"headers":["Kode","Barang","Stok"],"rows":[["BR-01","Kabel",140],["BR-02","Saklar",75]]},"formula":"=[stok-baru.xlsx]Gudang!C2","result":"`140`.","note":"Data → Edit Links → Change Source → pilih `stok-baru.xlsx`. Rumusnya berganti sendiri dan angkanya ikut isi file baru."}

### `SUMIFS`, `COUNTIFS`, dan `XLOOKUP` ke file lain (`rumus-lintas-file`)

Fungsi yang biasa kamu pakai tetap jalan dengan range di file lain. Bedanya: `SUMIFS` dan `COUNTIFS` butuh file sumber terbuka saat dihitung ulang, sedangkan `XLOOKUP`, `INDEX`, dan `MATCH` tidak.

**Range dari file sumber, kriteria dari file laporan**

Tulis fungsinya di file laporan. Range data (`sum_range`, `criteria_range`, `lookup_array`, `return_array`) dipilih di file sumber, sedangkan kriteria atau `lookup_value` adalah sel di file laporan.

Kunci range file sumber dengan `$` supaya tidak bergeser saat rumus disalin ke bawah.

**File sumber terbuka atau tertutup**

`SUMIFS`, `COUNTIFS`, `SUMIF`, dan `COUNTIF` hanya bisa membaca file yang sedang terbuka. Kalau dihitung ulang saat file sumbernya tertutup, hasilnya `#VALUE!`.

Selama tidak dihitung ulang, nilai yang tersimpan tetap tampil. Buka file sumbernya, lalu tekan [[Ctrl+Alt+F9]] untuk menghitung ulang semua rumus.

`XLOOKUP`, `INDEX`, `MATCH`, dan `SUM` tetap bisa dihitung dari file yang tertutup, karena Excel membaca nilainya langsung dari file.

Sintaks: `=SUMIFS([file.xlsx]sheet!sum_range, [file.xlsx]sheet!criteria_range, criteria)`
- `sum_range`: Kolom angka di file sumber, misalnya `[jual.xlsx]Log!$D$2:$D$50`.
- `criteria_range`: Kolom yang dicek di file sumber, sama panjang dengan `sum_range`.
- `criteria`: Sel kriteria di file laporan, misalnya `A2`.
- Contoh: **Total per toko dari jual.xlsx (sheet Log)**: {"table":{"headers":["Tanggal","Toko","Kategori","Nilai"],"rows":[["01/12","Toko A","Minuman",200],["01/12","Toko B","Makanan",150],["02/12","Toko A","Makanan",120],["02/12","Toko A","Minuman",90]]},"formula":"=SUMIFS([jual.xlsx]Log!$D$2:$D$5,[jual.xlsx]Log!$B$2:$B$5,\"Toko A\")","result":"`410`.","note":"200 + 120 + 90. Di laporan, `\"Toko A\"` biasanya diganti sel berisi nama toko."}
- Contoh: **Cari kategori dari jual.xlsx (sheet Log)**: {"table":{"headers":["Faktur","Toko","Kategori","Nilai"],"rows":[["F-101","Toko A","Minuman",200],["F-102","Toko B","Makanan",150],["F-103","Toko A","Makanan",120]]},"formula":"=XLOOKUP(\"F-102\",[jual.xlsx]Log!$A$2:$A$4,[jual.xlsx]Log!$C$2:$C$4)","result":"`Makanan`.","note":"`F-102` ada di baris kedua kolom Faktur, jadi hasilnya kolom Kategori di baris yang sama. Rumus ini tetap benar walau `jual.xlsx` tertutup."}

### PivotTable dari file lain (`pivot-file-lain`)

PivotTable bisa dibuat langsung dari sheet di workbook lain lewat koneksi (From External Data Source). Data tidak perlu disalin; cukup Refresh setelah file sumbernya berubah.

**Membuat koneksi**

Insert → PivotTable → From External Data Source → Choose Connection. Di jendela Existing Connections, klik Browse for More, pilih file sumbernya, lalu Open.

Excel menampilkan daftar tabel: setiap sheet muncul dengan tanda `$` di belakangnya (misalnya `Log$`). Pilih sheet datanya → OK, lalu Existing Worksheet dan sel tujuannya.

Field di panel PivotTable Fields diambil dari baris judul sheet sumber. Seret ke Rows dan Values seperti biasa.

**Refresh dan pindah PC**

Setelah file sumber diubah dan disimpan, klik kanan PivotTable → Refresh atau tekan [[Alt+F5]].

Koneksi menyimpan path lengkap file sumber. Kalau file dibawa ke PC lain, sambungkan ulang: PivotTable Analyze → Change Data Source → Choose Connection, pilih filenya lagi.

Sintaks: `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`
- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Nilai"`.
- `pivot_table`: Satu sel di dalam PivotTable, misalnya `$H$3`.
- `field1, item1`: Opsional. Field dan item yang diambil, misalnya `"Pemasok","Pemasok A"`.
- Contoh: **Cek satu angka PivotTable dari beli.xlsx (sheet Log)**: {"table":{"headers":["PO","Pemasok","Nilai"],"rows":[["PO-11","Pemasok A",500],["PO-12","Pemasok B",300],["PO-13","Pemasok A",250]]},"formula":"=SUMIFS([beli.xlsx]Log!$C$2:$C$4,[beli.xlsx]Log!$B$2:$B$4,\"Pemasok A\")","result":"`750`.","note":"PivotTable dari koneksi ke `beli.xlsx` dengan Rows Pemasok dan Values Sum of Nilai menampilkan `Pemasok A` 750 dan `Pemasok B` 300."}
- Contoh: **Grand Total PivotTable dari beli.xlsx (sheet Log)**: {"table":{"headers":["PO","Pemasok","Nilai"],"rows":[["PO-11","Pemasok A",500],["PO-12","Pemasok B",300],["PO-13","Pemasok A",250]]},"formula":"=SUM([beli.xlsx]Log!$C$2:$C$4)","result":"`1050`.","note":"Sama dengan Grand Total PivotTable-nya. Kalau satu baris baru ditambahkan di `beli.xlsx`, PivotTable koneksi ikut membacanya setelah Refresh."}

### Power Query dari workbook lain (`power-query-file-lain`)

Data → Get Data → From File → From Workbook membaca sheet dari file lain ke Power Query. Hasilnya dimuat sebagai tabel, dan setiap Refresh mengambil isi terbaru file sumbernya.

**Membuat query**

Data → Get Data → From File → From Workbook, pilih file sumbernya → Import. Navigator menampilkan sheet dan tabel di file itu; klik nama sheet-nya untuk melihat isinya.

Klik Transform Data kalau datanya masih perlu dirapikan, atau panah di tombol Load → Load To untuk langsung memuatnya. Pilih Table → Existing worksheet → klik sel tujuan → OK.

Baris judul biasanya otomatis jadi judul kolom. Kalau belum, di Power Query Editor pilih Home → Use First Row as Headers.

**Refresh dan Data Source Settings**

Query mencatat lokasi file sumber. Setelah file sumber berubah dan disimpan, tekan [[Ctrl+Alt+F5]] (Refresh All).

Kalau file sumber dipindah, Refresh gagal. Data → Get Data → Data Source Settings → pilih sumber lama → Change Source → Browse, pilih file barunya.

Sintaks: `=ROWS(nama_tabel)`
- `nama_tabel`: Nama tabel hasil query (biasanya sama dengan nama sheet sumber). Dipakai untuk mengecek jumlah baris yang dimuat.
- Contoh: **Tabel hasil query dari pemasok.xlsx (sheet Daftar)**: {"table":{"headers":["Kode","Pemasok","Kota"],"rows":[["S-01","CV Maju","Bekasi"],["S-02","PT Andal","Bogor"],["S-03","UD Sinar","Depok"]]},"formula":"=ROWS(Daftar)","result":"`3`.","note":"Query membaca sheet `Daftar` di `pemasok.xlsx` dan memuatnya sebagai tabel bernama `Daftar` di file laporan: tiga baris data."}
- Contoh: **Setelah file sumber ditambah satu baris**: {"table":{"headers":["Kode","Pemasok","Kota"],"rows":[["S-01","CV Maju","Bekasi"],["S-02","PT Andal","Bogor"],["S-03","UD Sinar","Depok"],["S-04","CV Prima","Tangerang"]]},"formula":"=COUNTA(Daftar[Kode])","result":"`4`.","note":"Baris `S-04` ditambahkan dan disimpan di `pemasok.xlsx`. Setelah [[Ctrl+Alt+F5]], tabel hasil query di file laporan ikut bertambah satu baris."}