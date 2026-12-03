# Level 7 "Pivot" — teks untuk review

Tiket 6.4. Semua teks baru yang dibaca user: Instructions (contoh seed 7, skenario `minuman-segar-abadi`), soal, hint, Tips, kartu Materi, halaman pelajaran, dan alasan penilaian PivotTable. Istilah Excel di Materi dan pelajaran memakai markup backtick dan kunci `[[Alt+F5]]`. Jumlah baris data, item filter/Slicer (sel O2), dan agregasi Test (Count atau Average) berubah per seed. Semua soal menunjuk sel H3 di sheet Data; letak PivotTable sebenarnya tidak dinilai.

## Level

- Nama: Pivot · jatah hint 2 · fungsi (Materi): GETPIVOTDATA · hanya Excel 2021
- Terbuka setelah Test Level 6 lulus. Setelah Test Level 7 lulus: "Level 7 complete — Level 8 is coming soon" (teks UI yang sudah ada, data-driven). Level 8–9 tetap Under Construction.

## Skenario (bank, 10)

- **Rekap Pivot PT Segar Abadi** (`minuman-segar-abadi`): PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu.
- **Ringkasan Jahit CV Benang Emas** (`garmen-benang-emas`): CV Benang Emas menjahit seragam kerja. Admin produksi ingin ringkasan per mesin jahit dan per produk yang bisa diputar-putar sesuai pertanyaan atasan.
- **Rekap Mixing PT Pakan Subur** (`pakan-ternak-subur`): PT Pakan Subur mencampur pakan ternak. Kepala shift ingin melihat total dan rata-rata per mixer dan per shift dalam satu tabel ringkas.
- **Laporan Injeksi PT Sinar Jaya Plastik** (`plastik-sinar-jaya`): PT Sinar Jaya Plastik mencetak wadah plastik. Supervisor ingin laporan cacat per mesin lengkap dengan grafik untuk rapat pagi.
- **Rekap Oven CV Mentari Pagi** (`roti-mentari-pagi`): CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi ingin rekap per oven dan per produk yang bisa disaring per shift dengan sekali klik.
- **Ringkasan Machining PT Presisi Motor** (`komponen-motor-presisi`): PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin ringkasan per mesin CNC dan per shift untuk laporan mingguan.
- **Rekap Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`): PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC ingin rekap cacat per mesin kemas dan per produk, lengkap dengan grafiknya.
- **Laporan Tungku CV Tanah Liat Indah** (`keramik-tanah-liat`): CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik ingin laporan per tungku dan per produk yang tinggal di-Refresh tiap minggu.
- **Rekap Mesin Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`): PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin rekap per mesin dan per shift yang bisa disaring per produk.
- **Laporan Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`): PT Cahaya Terang merakit lampu LED. Supervisor lini ingin laporan per mesin dan per produk dengan Slicer untuk memilih shift.

## L07-P1

**Judul (B2):** Level 7 · Practice 1 — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F21). Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

### Soal 1 (50 poin, pivot_present)

Buat PivotTable dari A1:F21 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Masukkan "Produk" ke Rows dan "Jumlah" ke Values (Sum). Data produksi ada di baris 2 sampai 21. Cukup satu PivotTable.

Hint:
1. Di panel PivotTable Fields, seret nama field ke kotak area di bawahnya: satu ke Rows, satu ke Values.
2. Field angka yang masuk Values otomatis jadi Sum; cek judulnya "Sum of ..." di PivotTable.

Tip: **PivotTable: ringkasan tanpa rumus** — Klik satu sel di data, lalu Insert → PivotTable. Pilih Existing Worksheet dan klik sel tujuannya. Setelah itu tinggal seret field ke area Rows dan Values; Excel menjumlahkan sendiri per item. Pintasannya: tekan Alt, N, lalu V.

### Soal 2 (50 poin, pivot_values)

Angka di PivotTable itu harus total "Jumlah" untuk tiap "Produk" dari seluruh data. Data produksi ada di baris 2 sampai 21. Kalau datanya kamu ubah, Refresh PivotTable-nya.

Hint:
1. Pastikan range sumber PivotTable mencakup semua baris data, dari judul kolom sampai baris terakhir.
2. Jangan mengetik angka di sel PivotTable; klik kanan PivotTable → Refresh kalau data berubah.

Tip: **Data berubah? Refresh PivotTable** — PivotTable tidak ikut berubah otomatis saat data sumber diubah. Klik kanan PivotTable → Refresh, atau tekan Alt+F5. Kalau ada baris baru di bawah data, ubah dulu range-nya lewat Change Data Source. (pintasan: Alt+F5)

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L07-P1

**Membuat PivotTable di sel tertentu** (`l07-p1-insert` → pelajaran `pivottable-dasar`)

PivotTable meringkas data tanpa rumus. Pilih Existing Worksheet supaya PivotTable muncul di samping data, di sel yang kamu tentukan.

Contoh: `=SUMIFS(D2:D40,B2:B40,"Gudang A")` — angka yang sama dengan baris `Gudang A` di PivotTable dengan Rows Gudang dan Values Sum of Qty, tanpa rumus.

Langkah:
1. Klik satu sel di data → Insert → PivotTable.
2. Cek Table/Range sudah mencakup judul dan semua baris.
3. Pilih Existing Worksheet → klik sel tujuan di Location → OK.

**Seret field ke Rows dan Values** (`l07-p1-rows-values` → pelajaran `area-field`)

Field di Rows menjadi daftar label tanpa dobel. Field angka di Values dijumlahkan untuk tiap label.

Contoh: `=SUM(D2:D40)` — sama dengan Grand Total PivotTable-nya: total seluruh Qty.

Langkah:
1. Di panel PivotTable Fields, seret Gudang ke Rows.
2. Seret Qty ke Values; judulnya jadi Sum of Qty.
3. Panel hilang? Klik lagi di dalam PivotTable.

**Refresh setelah data berubah** (`l07-p1-refresh` → pelajaran `pivottable-dasar`)

PivotTable menyimpan salinan data. Setelah data sumber diubah, angka PivotTable baru ikut berubah sesudah di-Refresh.

Contoh: `=GETPIVOTDATA("Qty",$K$3,"Gudang","Gudang A")` — mengambil angka `Gudang A` dari PivotTable di `K3`; hasilnya ikut berubah setelah Refresh.

Langkah:
1. Klik di dalam PivotTable.
2. Klik kanan → Refresh, atau tekan [[Alt+F5]].

Pintasan: Alt+F5

## L07-P2

**Judul (B2):** Level 7 · Practice 2 — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F17); produk yang dipilih ada di O2. Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

**Sel patokan:** N2 "Produk Dipilih", O2 "Soda Jeruk 330 ml"

### Soal 1 (35 poin, pivot_present)

Buat PivotTable dari A1:F17 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Susun: "Mesin" di Rows, "Shift" di Columns, "Produk" di Filters, dan "Jumlah" di Values (Sum). Data produksi ada di baris 2 sampai 17. Filters akan muncul di atas PivotTable.

Hint:
1. Ada empat kotak area di panel PivotTable Fields: Filters, Columns, Rows, Values. Seret tiap field ke kotaknya.
2. Kalau field masuk ke kotak yang salah, seret lagi ke kotak yang benar atau keluarkan dari panel.

Tip: **Columns: item jadi judul kolom** — Field di Rows menjadi label baris, field di Columns menjadi judul kolom. Hasilnya tabel silang, misalnya mesin per shift, lengkap dengan Grand Total di kanan dan bawah.

### Soal 2 (25 poin, pivot_filter)

Di Filters PivotTable itu, pilih "Produk" sesuai isi O2. Data produksi ada di baris 2 sampai 17. Pilih satu item saja.

Hint:
1. Klik panah di sebelah filter di atas PivotTable, lalu klik nama produknya.
2. Samakan dengan tulisan di `O2`; jangan centang Select Multiple Items.

Tip: **Filters: saring seluruh PivotTable** — Field di area Filters muncul di atas PivotTable sebagai daftar pilihan. Klik panah di sebelahnya, pilih satu item, lalu OK. Semua angka di PivotTable ikut dihitung ulang hanya untuk item itu.

### Soal 3 (40 poin, pivot_values)

Angka PivotTable harus total "Jumlah" per "Mesin" dan "Shift" untuk produk di O2 saja. Data produksi ada di baris 2 sampai 17. Sel tanpa data biarkan kosong.

Hint:
1. Angkanya benar sendiri kalau range sumber, susunan field, dan filter-nya sudah benar.
2. Sel kosong di PivotTable berarti tidak ada batch untuk pasangan itu; jangan diisi manual.

Tip: **Data berubah? Refresh PivotTable** — PivotTable tidak ikut berubah otomatis saat data sumber diubah. Klik kanan PivotTable → Refresh, atau tekan Alt+F5. Kalau ada baris baru di bawah data, ubah dulu range-nya lewat Change Data Source. (pintasan: Alt+F5)

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L07-P2

**Columns: tabel silang** (`l07-p2-columns` → pelajaran `area-field`)

Field di Columns menjadi judul kolom. Dengan satu field di Rows dan satu di Columns, PivotTable menjadi tabel silang lengkap dengan Grand Total.

Contoh: `=SUMIFS(E2:E60,B2:B60,"Andi",C2:C60,"Senin")` — isi satu sel tabel silang: pengiriman sopir `Andi` di hari `Senin`.

Langkah:
1. Seret Sopir ke Rows.
2. Seret Hari ke Columns.
3. Seret Berat ke Values.

**Filters: saring dari atas** (`l07-p2-filters` → pelajaran `area-field`)

Field di Filters tidak tampil sebagai baris atau kolom, tetapi menyaring seluruh PivotTable. Pilihannya muncul di atas PivotTable.

Contoh: `=SUMIFS(E2:E60,D2:D60,"Kota B")` — total yang tampil di Grand Total kalau filter Kota diisi `Kota B`.

Langkah:
1. Seret Kota ke Filters.
2. Klik panah filter di atas PivotTable → pilih satu item → OK.
3. Kembali ke semua item: pilih (All).

**Sel kosong di tabel silang** (`l07-p2-kosong` → pelajaran `area-field`)

Sel PivotTable kosong kalau tidak ada data untuk pasangan baris dan kolom itu. Itu bukan nol yang hilang, jadi biarkan saja.

Contoh: `=COUNTIFS(B2:B60,"Andi",C2:C60,"Minggu")` — hasil `0` berarti sel `Andi`–`Minggu` di PivotTable kosong.

Langkah:
1. Jangan mengetik angka di sel PivotTable.
2. Ingin tampil 0? PivotTable Options → For empty cells show: 0.

## L07-P3

**Judul (B2):** Level 7 · Practice 3 — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F21). Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

### Soal 1 (50 poin, pivot_present)

Buat PivotTable dari A1:F21 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Masukkan "Mesin" ke Rows, lalu "Kode Batch" ke Values (Count) dan "Cacat" ke Values (Average). Data produksi ada di baris 2 sampai 21. Atur agregasinya lewat Value Field Settings.

Hint:
1. Field teks seperti kode batch otomatis dihitung dengan Count saat masuk Values.
2. Cacat masuk sebagai Sum; klik panahnya di area Values → Value Field Settings → Average.

Tip: **Value Field Settings: Sum, Count, Average** — Klik panah field di area Values → Value Field Settings → Summarize value field by. Sum menjumlahkan, Count menghitung banyak baris, Average merata-rata. Field teks seperti kode batch otomatis jadi Count.

### Soal 2 (50 poin, pivot_values)

Angka PivotTable itu harus banyak batch dan rata-rata "Cacat" untuk tiap "Mesin". Data produksi ada di baris 2 sampai 21. Format angka desimalnya bebas.

Hint:
1. Kalau kolom kedua masih Sum of Cacat, angkanya pasti terlalu besar.
2. Mengubah jumlah desimal lewat Number Format tidak mengubah nilainya, jadi aman.

Tip: **Dua field di Values** — Area Values boleh berisi lebih dari satu field. Masing-masing jadi satu kolom dengan pengaturannya sendiri, jadi satu PivotTable bisa menampilkan banyak batch dan rata-rata cacat sekaligus.

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L07-P3

**Ganti Sum jadi Average atau Count** (`l07-p3-summarize` → pelajaran `value-field-settings`)

Value Field Settings mengatur cara field di Values diringkas: Sum menjumlahkan, Count menghitung baris, Average merata-rata.

Contoh: `=AVERAGEIFS(F2:F80,C2:C80,"Rina")` — angka yang tampil di Average of Nilai untuk sales `Rina`.

Langkah:
1. Klik panah field di area Values → Value Field Settings.
2. Tab Summarize Values By → pilih Average → OK.

**Count: berapa baris** (`l07-p3-count` → pelajaran `value-field-settings`)

Count menghitung banyak baris per label. Field teks, misalnya nomor order, otomatis jadi Count saat diseret ke Values.

Contoh: `=COUNTIFS(C2:C80,"Rina")` — sama dengan Count of No Order untuk `Rina`.

Langkah:
1. Seret No Order ke Values: judulnya Count of No Order.
2. Field angka ingin dihitung barisnya? Ganti ke Count di Value Field Settings.

**Dua field di Values** (`l07-p3-dua-values` → pelajaran `value-field-settings`)

Area Values bisa berisi beberapa field. Tiap field menjadi satu kolom dengan agregasinya sendiri.

Contoh: `=SUMIFS(F2:F80,C2:C80,"Rina")/COUNTIFS(C2:C80,"Rina")` — rata-rata manual: sama dengan Average of Nilai untuk `Rina`.

Langkah:
1. Seret field pertama ke Values, atur agregasinya.
2. Seret field kedua ke Values di bawahnya, atur agregasinya sendiri.
3. Number Format di Value Field Settings mengatur desimal.

## L07-P4

**Judul (B2):** Level 7 · Practice 4 — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F21). Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

### Soal 1 (30 poin, pivot_present)

Buat PivotTable dari A1:F21 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Masukkan "Produk" ke Rows dan "Cacat" ke Values (Sum). Data produksi ada di baris 2 sampai 21. PivotTable ini jadi sumber grafik di soal 3.

Hint:
1. Yang diringkas kali ini cacatnya, bukan jumlah produksinya.
2. Cek judul kolom angkanya di PivotTable: harus Sum of Cacat.

Tip: **Cek angka sebelum membuat grafik** — PivotChart menggambar apa pun yang ada di PivotTable. Pastikan field dan agregasinya sudah benar dulu, baru buat grafiknya; mengubah PivotTable sesudahnya juga mengubah grafiknya.

### Soal 2 (30 poin, pivot_values)

Angka PivotTable itu harus total "Cacat" untuk tiap "Produk". Data produksi ada di baris 2 sampai 21. Jangan mengetik angka di PivotTable.

Hint:
1. Range sumbernya harus sampai baris data terakhir.
2. Kalau data diubah, Refresh dulu sebelum Finish.

Tip: **Data berubah? Refresh PivotTable** — PivotTable tidak ikut berubah otomatis saat data sumber diubah. Klik kanan PivotTable → Refresh, atau tekan Alt+F5. Kalau ada baris baru di bawah data, ubah dulu range-nya lewat Change Data Source. (pintasan: Alt+F5)

### Soal 3 (40 poin, pivotchart_present)

Buat PivotChart jenis Clustered Column dari PivotTable itu (PivotTable Analyze → PivotChart). Data produksi ada di baris 2 sampai 21. Letak grafiknya bebas.

Hint:
1. Klik dulu di dalam PivotTable supaya tab PivotTable Analyze muncul.
2. Di jendela Insert Chart pilih Column, lalu ikon pertama: Clustered Column.

Tip: **PivotChart ikut PivotTable-nya** — Klik di dalam PivotTable → PivotTable Analyze → PivotChart → Column → Clustered Column. Grafiknya tersambung ke PivotTable: saring PivotTable, grafiknya ikut berubah.

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L07-P4

**PivotChart dari PivotTable** (`l07-p4-pivotchart` → pelajaran `pivotchart`)

PivotChart adalah grafik yang tersambung ke PivotTable. Kalau PivotTable disaring atau diubah, grafiknya ikut.

Contoh: `=SUMIFS(C2:C50,A2:A50,"Cabang Timur")` — tinggi batang `Cabang Timur` di PivotChart dengan Rows Cabang dan Sum of Keluhan.

Langkah:
1. Klik di dalam PivotTable.
2. PivotTable Analyze → PivotChart.
3. Pilih Column → Clustered Column → OK.

**Clustered Column atau Clustered Bar** (`l07-p4-jenis` → pelajaran `pivotchart`)

Clustered Column menggambar batang tegak, Clustered Bar batang mendatar. Untuk membandingkan beberapa item, Clustered Column paling umum.

Contoh: `=MAX(C2:C50)` — batang tertinggi di grafik tidak pernah lebih tinggi dari total terbesar di PivotTable.

Langkah:
1. Jenis salah? Klik grafiknya → Design → Change Chart Type.
2. Pilih Column → Clustered Column → OK.

**Grafik ikut berubah** (`l07-p4-ikut` → pelajaran `pivotchart`)

PivotChart selalu menggambar isi PivotTable. Ganti field atau filter di PivotTable, dan grafiknya langsung menyesuaikan.

Contoh: `=GETPIVOTDATA("Keluhan",$F$3,"Cabang","Cabang Timur")` — angka batang `Cabang Timur`, diambil dari PivotTable di `F3`.

Langkah:
1. Saring PivotTable lewat Filters atau Slicer.
2. Lihat grafiknya: batang yang tersaring ikut hilang.

## L07-P5

**Judul (B2):** Level 7 · Practice 5 — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F23); shift yang dipilih ada di O2. Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

**Sel patokan:** N2 "Shift Dipilih", O2 "Pagi"

### Soal 1 (30 poin, pivot_present)

Buat PivotTable dari A1:F23 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Masukkan "Mesin" ke Rows dan "Jumlah" ke Values (Sum). Data produksi ada di baris 2 sampai 23. Slicer menyusul di soal 2.

Hint:
1. Shift tidak perlu dimasukkan ke area mana pun; nanti dia jadi Slicer.
2. Cek judul kolom angkanya: Sum of Jumlah.

Tip: **PivotTable: ringkasan tanpa rumus** — Klik satu sel di data, lalu Insert → PivotTable. Pilih Existing Worksheet dan klik sel tujuannya. Setelah itu tinggal seret field ke area Rows dan Values; Excel menjumlahkan sendiri per item. Pintasannya: tekan Alt, N, lalu V.

### Soal 2 (35 poin, slicer_present)

Tambahkan Slicer untuk "Shift" yang tersambung ke PivotTable itu (PivotTable Analyze → Insert Slicer). Data produksi ada di baris 2 sampai 23. Letak Slicer-nya bebas.

Hint:
1. Klik di dalam PivotTable dulu, baru Insert Slicer; centang Shift → OK.
2. Slicer yang dibuat dari Insert → Slicer juga boleh, asal sumbernya PivotTable ini.

Tip: **Slicer: tombol filter yang kelihatan** — Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer, centang field-nya, OK. Klik satu tombol untuk menyaring; tombol Clear Filter di pojok mengembalikan semua item.

### Soal 3 (35 poin, pivot_filter, pivot_values)

Di Slicer itu, pilih shift sesuai isi O2, sehingga PivotTable hanya menjumlah "Jumlah" shift tersebut. Data produksi ada di baris 2 sampai 23. Pilih satu item saja.

Hint:
1. Klik satu tombol di Slicer yang tulisannya sama dengan `O2`.
2. Kalau beberapa tombol menyala, klik Clear Filter di pojok Slicer, lalu klik satu tombol saja.

Tip: **Slicer: pilih satu item, angka ikut tersaring** — Item yang dipilih di Slicer menyaring PivotTable yang tersambung. Untuk memilih beberapa item sekaligus, tahan Ctrl sambil klik; untuk satu item saja, klik langsung tombolnya.

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L07-P5

**Insert Slicer** (`l07-p5-insert-slicer` → pelajaran `slicer`)

Slicer adalah kotak berisi tombol untuk menyaring PivotTable. Bedanya dengan Filters: pilihan yang aktif terlihat jelas.

Contoh: `=SUMIFS(D2:D90,B2:B90,"Utara")` — Grand Total PivotTable setelah tombol `Utara` di Slicer Wilayah diklik.

Langkah:
1. Klik di dalam PivotTable.
2. PivotTable Analyze → Insert Slicer.
3. Centang Wilayah → OK.

**Memilih item di Slicer** (`l07-p5-pilih` → pelajaran `slicer`)

Klik satu tombol untuk memilih satu item. Tahan tombol Ctrl sambil klik untuk beberapa item, dan Clear Filter untuk kembali ke semua.

Contoh: `=COUNTIFS(B2:B90,"Utara")` — banyak baris yang ikut dihitung setelah `Utara` dipilih.

Langkah:
1. Klik tombol item yang diminta.
2. Terpilih lebih dari satu? Klik Clear Filter, lalu klik satu tombol saja.

## L07-T

**Judul (B2):** Level 7 · Test — Rekap Pivot PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu. / Log batch ada di sheet "Data" (A1:F19); mesin yang dipilih ada di O2. Kerjakan PivotTable-nya di sheet yang sama, lalu klik Finish.

**Sel patokan:** N2 "Mesin Dipilih", O2 "Filler A"

### Soal 1 (20 poin, pivot_present)

Buat PivotTable dari A1:F19 lewat Insert → PivotTable → Existing Worksheet, lalu isi Location dengan sel H3 di sheet ini. Masukkan "Produk" ke Rows dan "Shift" ke Columns. Data produksi ada di baris 2 sampai 19. Field lain menyusul di soal berikutnya.

Hint:
1. Rows untuk label baris, Columns untuk judul kolom.
2. Satu PivotTable saja untuk semua soal Test ini.

Tip: **Columns: item jadi judul kolom** — Field di Rows menjadi label baris, field di Columns menjadi judul kolom. Hasilnya tabel silang, misalnya mesin per shift, lengkap dengan Grand Total di kanan dan bawah.

### Soal 2 (25 poin, pivot_values)

Angka PivotTable harus sesuai data untuk mesin di O2 saja, per "Produk" dan "Shift". Data produksi ada di baris 2 sampai 19. Sel tanpa data biarkan kosong.

Hint:
1. Angkanya benar sendiri kalau susunan field, agregasi, dan filter soal 3 dan 4 sudah benar.
2. Data diubah? Refresh PivotTable sebelum Finish.

Tip: **Data berubah? Refresh PivotTable** — PivotTable tidak ikut berubah otomatis saat data sumber diubah. Klik kanan PivotTable → Refresh, atau tekan Alt+F5. Kalau ada baris baru di bawah data, ubah dulu range-nya lewat Change Data Source. (pintasan: Alt+F5)

### Soal 3 (15 poin, pivot_present)

Masukkan "Cacat" ke Values (Average) di PivotTable yang sama. Data produksi ada di baris 2 sampai 19. Atur lewat Value Field Settings kalau perlu.

Hint:
1. Klik panah field di area Values → Value Field Settings.
2. Hanya satu field di Values untuk Test ini.

Tip: **Value Field Settings: Sum, Count, Average** — Klik panah field di area Values → Value Field Settings → Summarize value field by. Sum menjumlahkan, Count menghitung banyak baris, Average merata-rata. Field teks seperti kode batch otomatis jadi Count.

### Soal 4 (15 poin, pivot_filter)

Masukkan "Mesin" ke Filters, lalu pilih mesin sesuai isi O2. Data produksi ada di baris 2 sampai 19. Pilih satu item saja.

Hint:
1. Filters muncul di atas PivotTable; klik panahnya untuk memilih.
2. Tulisan item harus sama dengan `O2`.

Tip: **Filters: saring seluruh PivotTable** — Field di area Filters muncul di atas PivotTable sebagai daftar pilihan. Klik panah di sebelahnya, pilih satu item, lalu OK. Semua angka di PivotTable ikut dihitung ulang hanya untuk item itu.

### Soal 5 (15 poin, pivotchart_present)

Buat PivotChart jenis Clustered Column dari PivotTable itu. Data produksi ada di baris 2 sampai 19. Letak grafiknya bebas.

Hint:
1. Klik di dalam PivotTable → PivotTable Analyze → PivotChart.
2. Pilih Column → Clustered Column.

Tip: **PivotChart ikut PivotTable-nya** — Klik di dalam PivotTable → PivotTable Analyze → PivotChart → Column → Clustered Column. Grafiknya tersambung ke PivotTable: saring PivotTable, grafiknya ikut berubah.

### Soal 6 (10 poin, slicer_present)

Tambahkan Slicer untuk "Produk" yang tersambung ke PivotTable itu, dan biarkan semua item terpilih. Data produksi ada di baris 2 sampai 19. Letak Slicer-nya bebas.

Hint:
1. Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer.
2. Kalau ada item yang tersaring, klik Clear Filter di pojok Slicer supaya angka soal 2 tetap benar.

Tip: **Slicer: tombol filter yang kelihatan** — Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer, centang field-nya, OK. Klik satu tombol untuk menyaring; tombol Clear Filter di pojok mengembalikan semua item.

**Baris penutup:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

## Halaman pelajaran (menu Materi)

### PivotTable dasar dan Refresh (`pivottable-dasar`)

PivotTable meringkas data ratusan baris jadi tabel kecil (total per produk, per mesin, per shift) hanya dengan klik dan seret, tanpa rumus. Kalau data sumbernya berubah, cukup Refresh.

**Membuat PivotTable**

Klik satu sel di data → Insert → PivotTable. Excel menebak range datanya; cek kotak Table/Range sudah mencakup baris judul dan semua baris data.

Pilih Existing Worksheet, klik kotak Location, lalu klik sel tujuan (misalnya `H3`) → OK. PivotTable kosong muncul di sel itu, dan panel PivotTable Fields terbuka di kanan.

Pintasan: tekan Alt, lalu N, lalu V untuk membuka jendela Insert PivotTable.

**Mengisi PivotTable**

Seret nama field dari daftar di atas panel ke kotak area di bawahnya. Field di Rows menjadi label baris tanpa dobel; field angka di Values dijumlahkan per label.

Grand Total di baris paling bawah adalah total semuanya. Urutan label otomatis A ke Z.

Angka di PivotTable bukan rumus. Jangan diketik ulang atau ditimpa, karena isinya akan diganti setiap Refresh.

**Refresh**

PivotTable menyimpan salinan data saat dibuat. Kalau isi data sumber diubah, angka PivotTable belum berubah sampai di-Refresh: klik kanan PivotTable → Refresh, atau tekan [[Alt+F5]].

Kalau ada baris baru di bawah data, Refresh saja tidak cukup: PivotTable Analyze → Change Data Source, perluas range-nya, lalu OK.

Data sumber berupa Excel Table ([[Ctrl+T]]) membuat range-nya ikut bertambah sendiri; tinggal Refresh.

**Sintaks:** `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`

- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Qty"`.
- `pivot_table`: Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`.
- `field1, item1`: Opsional. Pasangan field dan item yang mau diambil, misalnya `"Gudang","Gudang A"`.

**Contoh:**

- *Total per gudang* — tabel Gudang | Barang | Qty (5 baris); rumus `=SUMIFS(C2:C6,A2:A6,"Gudang A")` → `200`. PivotTable dengan Gudang di Rows dan Qty di Values menampilkan `Gudang A` 200, `Gudang B` 150, dan Grand Total 350. Rumus ini cara mengecek satu angkanya: 120 + 50 + 30.
- *Setelah data diubah* — tabel Gudang | Barang | Qty (5 baris); rumus `=SUM(C2:C6)` → `380`. Qty baris 2 diubah dari 120 menjadi 150. Sebelum Refresh, Grand Total PivotTable masih 350. Setelah [[Alt+F5]], Grand Total menjadi 380, sama dengan rumus ini.

**Kesalahan umum:**

- Range sumber tidak sampai baris terakhir, sehingga sebagian data tidak ikut dihitung.
- Lupa Refresh setelah data sumber diubah, sehingga angkanya masih angka lama.
- Memilih New Worksheet padahal soal meminta PivotTable di sel tertentu.
- Mengetik angka di sel PivotTable.

**Pintasan:**

- [[Alt+F5]]: Refresh PivotTable yang sedang dipilih.
- [[Ctrl+T]]: Jadikan data sumber Excel Table supaya range-nya ikut bertambah.

### Area field: Rows, Columns, Values, Filters (`area-field`)

Empat kotak area di panel PivotTable Fields menentukan bentuk ringkasan: Rows untuk label baris, Columns untuk judul kolom, Values untuk angka yang diringkas, dan Filters untuk menyaring seluruh PivotTable.

**Rows dan Columns**

Field di Rows menjadi daftar label di kiri. Field di Columns menjadi judul kolom di atas. Dengan keduanya, PivotTable menjadi tabel silang, misalnya sopir per hari.

Grand Total muncul di kanan (total per baris) dan di bawah (total per kolom). Sel yang kosong berarti tidak ada data untuk pasangan itu.

**Values**

Field di Values adalah angka yang diringkas. Field angka otomatis Sum, field teks otomatis Count. Cara meringkasnya bisa diganti lewat Value Field Settings.

Field yang salah area? Seret ke kotak yang benar, atau seret keluar panel untuk membuangnya.

**Filters**

Field di Filters muncul di atas PivotTable sebagai daftar pilihan. Klik panahnya, pilih satu item, lalu OK: semua angka dihitung ulang hanya untuk item itu.

Excel menaruh Filters dua baris di atas PivotTable. Kalau PivotTable dibuat di `H3`, filternya ada di `H1`.

Untuk kembali ke semua data, pilih (All).

**Sintaks:** `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`

- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Qty"`.
- `pivot_table`: Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`.
- `field1, item1`: Opsional. Pasangan field dan item yang mau diambil, misalnya `"Gudang","Gudang A"`.

**Contoh:**

- *Tabel silang sopir per hari* — tabel Sopir | Hari | Berat (5 baris); rumus `=SUMIFS(C2:C6,A2:A6,"Andi",B2:B6,"Senin")` → `55`. Dengan Sopir di Rows, Hari di Columns, dan Berat di Values, sel `Andi`–`Senin` berisi 40 + 15 = 55. Sel lainnya: `Andi`–`Selasa` 35, `Budi`–`Senin` 25, `Budi`–`Selasa` 30.
- *Filters satu kota* — tabel Sopir | Kota | Berat (5 baris); rumus `=SUMIFS(C2:C6,B2:B6,"Kota A")` → `85`. Kota di Filters dipilih `Kota A`, Sopir di Rows: PivotTable menampilkan `Andi` 55 dan `Budi` 30, dengan Grand Total 85.
- *Mengambil satu angka dengan GETPIVOTDATA* — tabel Sopir | Hari | Berat (5 baris); rumus `=GETPIVOTDATA("Berat",$E$3,"Sopir","Budi","Hari","Selasa")` → `30`. PivotTable tabel silang di atas dibuat di `E3`. Rumus ini mengambil sel `Budi`–`Selasa`. Rumus seperti ini muncul sendiri kalau kamu mengetik `=` lalu mengklik sel PivotTable.

**Kesalahan umum:**

- Field angka masuk ke Rows, sehingga angkanya jadi label, bukan dijumlahkan.
- Field filter dimasukkan ke Rows, sehingga semua item tetap tampil.
- Filters masih (All) padahal soal meminta satu item.
- Mengisi sel kosong tabel silang dengan angka manual.

**Pintasan:**

- [[Alt+F5]]: Refresh setelah data sumber berubah.

### Value Field Settings: Sum, Count, Average (`value-field-settings`)

Value Field Settings mengatur cara field di Values diringkas: Sum menjumlahkan, Count menghitung banyak baris, Average merata-rata. Satu PivotTable boleh punya beberapa field di Values, masing-masing dengan pengaturannya sendiri.

**Mengganti cara meringkas**

Klik panah field di kotak Values → Value Field Settings. Di tab Summarize Values By, pilih Sum, Count, atau Average, lalu OK. Judul kolomnya ikut berubah, misalnya Average of Nilai.

Cara lain: klik kanan satu angka di PivotTable → Summarize Values By.

**Count dan field teks**

Count menghitung banyak baris per label, bukan menjumlahkan angkanya. Field teks seperti nomor order otomatis Count saat masuk Values.

Kalau kolom angka ada yang kosong, Count tetap menghitung barisnya; yang tidak dihitung hanya sel yang benar-benar kosong di field itu.

**Beberapa field dan format angka**

Seret field kedua ke Values di bawah field pertama: PivotTable mendapat kolom baru, dan kotak Columns berisi Σ Values.

Tombol Number Format di Value Field Settings mengatur desimal dan pemisah ribuan. Formatnya hanya mengubah tampilan, bukan nilainya.

**Sintaks:** `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`

- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Qty"`.
- `pivot_table`: Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`.
- `field1, item1`: Opsional. Pasangan field dan item yang mau diambil, misalnya `"Gudang","Gudang A"`.

**Contoh:**

- *Count: banyak order per sales* — tabel Sales | No Order | Nilai (5 baris); rumus `=COUNTIFS(A2:A6,"Rina")` → `3`. Dengan Sales di Rows dan No Order di Values, PivotTable menampilkan Count of No Order: `Rina` 3 dan `Dodi` 2.
- *Average: rata-rata nilai per sales* — tabel Sales | No Order | Nilai (5 baris); rumus `=AVERAGEIFS(C2:C6,A2:A6,"Rina")` → `200`. Nilai di Values diganti dari Sum ke Average: `Rina` (300 + 100 + 200) / 3 = 200, `Dodi` (500 + 300) / 2 = 400.
- *Sum: total nilai per sales* — tabel Sales | No Order | Nilai (5 baris); rumus `=SUMIFS(C2:C6,A2:A6,"Dodi")` → `800`. Bawaan field angka di Values: Sum of Nilai, `Dodi` 500 + 300 = 800 dan `Rina` 600.

**Kesalahan umum:**

- Membiarkan Sum padahal soal meminta Average, sehingga angkanya terlalu besar.
- Memakai Count untuk menjumlahkan angka; Count hanya menghitung baris.
- Mengubah judul kolom jadi "Average" tanpa mengganti pengaturannya.
- Membulatkan angka dengan mengetik ulang, bukan lewat Number Format.

**Pintasan:**

- [[Alt+F5]]: Refresh setelah data sumber berubah.

### PivotChart: grafik dari PivotTable (`pivotchart`)

PivotChart adalah grafik yang dibuat dari PivotTable dan selalu menggambar isinya. Saring atau ubah PivotTable, grafiknya ikut berubah tanpa diatur ulang.

**Membuat PivotChart**

Klik di dalam PivotTable → PivotTable Analyze → PivotChart. Di jendela Insert Chart pilih Column → Clustered Column → OK.

Grafiknya muncul di sheet yang sama dan boleh digeser ke mana saja. Tombol field di grafik bisa dipakai untuk menyaring.

**Jenis grafik**

Clustered Column menggambar batang tegak berdampingan, cocok untuk membandingkan beberapa item. Clustered Bar menggambar batang mendatar, cocok kalau labelnya panjang.

Jenis salah? Klik grafiknya → Design → Change Chart Type, lalu pilih jenis yang benar.

**Grafik mengikuti PivotTable**

PivotChart tidak punya data sendiri. Kalau field atau filter PivotTable diubah, batangnya ikut berubah. Kalau PivotTable dihapus, grafiknya kehilangan sumber.

Pastikan field dan agregasinya sudah benar sebelum membuat grafik, supaya yang tergambar memang yang diminta.

**Sintaks:** `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`

- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Qty"`.
- `pivot_table`: Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`.
- `field1, item1`: Opsional. Pasangan field dan item yang mau diambil, misalnya `"Gudang","Gudang A"`.

**Contoh:**

- *Batang per cabang* — tabel Cabang | Bulan | Keluhan (4 baris); rumus `=SUMIFS(C2:C5,A2:A5,"Barat")` → `22`. PivotTable dengan Cabang di Rows dan Sum of Keluhan: `Barat` 22, `Timur` 21. PivotChart Clustered Column-nya punya dua batang, dan batang `Barat` sedikit lebih tinggi.
- *Grafik ikut tersaring* — tabel Cabang | Bulan | Keluhan (4 baris); rumus `=SUMIFS(C2:C5,A2:A5,"Timur",B2:B5,"Feb")` → `9`. Bulan dimasukkan ke Filters dan dipilih `Feb`. PivotTable menampilkan `Timur` 9 dan `Barat` 15, dan batang PivotChart langsung ikut berubah.

**Kesalahan umum:**

- Membuat grafik biasa dari Insert → Chart dengan memblok angka PivotTable; grafik itu tidak tersambung sebagai PivotChart.
- Memilih Stacked Column atau Line padahal yang diminta Clustered Column.
- Membuat grafik sebelum field PivotTable-nya benar.

**Pintasan:**

- [[Alt+F5]]: Refresh PivotTable; PivotChart ikut diperbarui.

### Slicer: tombol filter PivotTable (`slicer`)

Slicer adalah kotak berisi tombol untuk menyaring PivotTable. Pilihan yang aktif terlihat jelas, jadi cocok untuk laporan yang sering disaring per shift, per wilayah, atau per produk.

**Menambah Slicer**

Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer. Centang field yang mau dijadikan tombol, lalu OK.

Field Slicer tidak perlu ada di Rows, Columns, atau Filters. Slicer tetap menyaring PivotTable yang tersambung.

**Memilih item**

Klik satu tombol untuk memilih satu item; semua angka PivotTable dihitung ulang hanya untuk item itu.

Tahan tombol Ctrl sambil klik untuk memilih beberapa item. Klik Clear Filter di pojok kanan atas Slicer untuk kembali ke semua item.

**Slicer dan PivotTable**

Slicer yang dibuat dari PivotTable otomatis tersambung ke PivotTable itu. Sambungannya bisa dicek lewat klik kanan Slicer → Report Connections.

Slicer bisa digeser dan diubah ukurannya; letaknya tidak memengaruhi hasil.

**Sintaks:** `=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)`

- `data_field`: Nama field di Values dalam tanda kutip, misalnya `"Qty"`.
- `pivot_table`: Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`.
- `field1, item1`: Opsional. Pasangan field dan item yang mau diambil, misalnya `"Gudang","Gudang A"`.

**Contoh:**

- *Slicer satu wilayah* — tabel Wilayah | Minuman | Penjualan (5 baris); rumus `=SUMIFS(C2:C6,A2:A6,"Utara",B2:B6,"Teh")` → `140`. PivotTable dengan Minuman di Rows dan Sum of Penjualan, Slicer Wilayah dipilih `Utara`: `Teh` 100 + 40 = 140, `Kopi` 60.
- *Semua item terpilih* — tabel Wilayah | Minuman | Penjualan (5 baris); rumus `=SUMIFS(C2:C6,B2:B6,"Kopi")` → `150`. Setelah Clear Filter, kedua wilayah ikut dihitung: `Kopi` 60 + 90 = 150 dan `Teh` 220.

**Kesalahan umum:**

- Membuat Slicer dari Excel Table lain, sehingga tidak tersambung ke PivotTable yang diminta.
- Beberapa tombol masih menyala padahal soal meminta satu item.
- Lupa Clear Filter, sehingga angka PivotTable tetap tersaring.

**Pintasan:**

- [[Alt+F5]]: Refresh PivotTable yang disaring Slicer.

## Alasan penilaian PivotTable (baru)

`{field}`, `{area}`, `{expected}`, `{ref}` diisi saat menilai. Alasan tidak pernah menyebut angka kunci; `pivot_missing_label` hanya menyebut field Rows (misalnya "Ada item Produk yang belum muncul…"), bukan item yang hilang.

- `no_pivot`: Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel {ref}.
- `pivot_field_missing`: Field {field} belum dipakai di PivotTable; seharusnya ada di {expected}.
- `pivot_field_area`: {field} ada di {area}, seharusnya di {expected}.
- `pivot_extra_field`: Ada field {field} di {area} yang tidak diminta soal; keluarkan dari PivotTable.
- `pivot_aggregation`: {field} di Values masih dihitung dengan {area}, seharusnya {expected}. Ubah lewat Value Field Settings.
- `pivot_values_layout`: Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.
- `pivot_missing_label`: Ada item {field} yang belum muncul di PivotTable. Cek range sumber, filter, dan Slicer-nya, lalu Refresh.
- `pivot_extra_label`: Ada label {field} di PivotTable yang seharusnya tidak muncul. Cek filter atau Slicer-nya, lalu Refresh.
- `pivot_wrong_value`: Nilai PivotTable untuk {field} belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.
- `pivot_filter_missing`: Field {field} belum ada di area Filters PivotTable.
- `pivot_filter_all`: Filter {field} di PivotTable masih (All); pilih item sesuai sel patokan.
- `pivot_filter_wrong`: Item yang dipilih di Filter {field} belum sama dengan sel patokan.
- `no_slicer`: Belum ada Slicer {field} yang tersambung ke PivotTable. Klik PivotTable → PivotTable Analyze → Insert Slicer.
- `slicer_wrong_item`: Item yang dipilih di Slicer {field} belum sama dengan sel patokan; pilih satu item itu saja.
- `no_pivotchart`: Belum ada PivotChart dari PivotTable ini. Klik PivotTable → PivotTable Analyze → PivotChart.
- `pivotchart_type`: PivotChart sudah ada, tapi jenisnya belum {expected}.
