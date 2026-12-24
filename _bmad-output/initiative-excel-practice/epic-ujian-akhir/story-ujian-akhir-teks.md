# Ujian Akhir: teks untuk review

Tiket 7.4. Dokumen ini berisi semua teks baru yang dibaca user:
- Instructions (contoh seed 7, skenario `minuman-segar-abadi`)
- soal
- Tips
- teks aplikasi baru (peta level, Dashboard, Results)

Ujian Akhir tidak punya hint dan tidak punya kartu Materi. Tidak ada alasan penilaian baru: semua alasan memakai checker yang sudah ada (Level 5, 8, 9).

Jumlah mesin (4–6), jumlah hari (4–5), jumlah kejadian downtime (12–16), penyebab (3–4), angka ambang Conditional Formatting, dan isi kunci berubah per seed. Kolom Tanggal berisi label teks `Tgl N`, bukan tanggal Excel.

## Ujian Akhir

- Nama: **Ujian Akhir** (item `UA`, modul `src/content/final-exam/`, bukan Level 10)
- Jatah hint: 0. Soal tidak punya hint.
- Waktu: 60 menit (deadline dari database; timer template v2 di status bar; Finish otomatis saat waktu habis).
- Fungsi: TRIM, PROPER, XLOOKUP, SUMIFS, AVERAGEIFS, SUM, LARGE, INDEX, MATCH
- Hanya Excel 2021
- Terbuka setelah Test Level 9 lulus. Bisa diulang.

## Pembagian poin (100)

| Bagian | Soal | Poin |
|---|---|---|
| Rapikan data | 1. Nama Mesin dari Master Mesin, dirapikan dengan TRIM + PROPER | 15 |
| Rumus lintas file | 2. Lini (XLOOKUP) · 3. Total Output dan Total Downtime (SUMIFS) | 10 + 15 = 25 |
| Pivot dari file lain | 4. PivotTable dari file Downtime (koneksi), Rows Penyebab, Sum of Durasi | 20 |
| Summary | 5. KPI (10) · 6. sebelum/sesudah (10) · 7. Top 3 downtime (10) · 8. Column Chart (5) · 9. Conditional Formatting (5) | 40 |

Soal 1–3 wajib membaca file lain (`external_link`, nama file bebas). Soal 4 wajib bersumber dari file lain (`pivot_source_external`). Soal 5–7 dinilai dari nilai dan rumusnya saja: boleh membaca file data atau sel di sheet Data.

## Sheet dan tata letak

File soal berisi lima sheet: Instructions, Data, Produksi, Downtime, Master Mesin.

- **Produksi** A1:F{n+1}: Tanggal, Kode Mesin, Produk, Output, Target, Periode. Tiap mesin sekali per hari; ⌊hari/2⌋ hari pertama `Sebelum`, sisanya `Sesudah`. Rata-rata Output `Sesudah` selalu paling sedikit 1% di atas `Sebelum` (perbaikan setting berhasil); data yang tidak begitu diundi ulang.
- **Downtime** A1:D{d+1}: Tanggal, Kode Mesin, Penyebab, Durasi (menit). Tiap mesin dan tiap penyebab muncul paling sedikit sekali; durasi kelipatan 5.
- **Master Mesin** A1:C{k+1}: Kode Mesin, Nama Mesin (spasi berlebih, huruf besar-kecil acak), Lini. Berisi mesin laporan ditambah 1–2 mesin lain, urutan acak.
- **Data**: A1:E1 judul (Kode Mesin, Nama Mesin, Lini, Total Output, Total Downtime (menit)), A2:A{m+1} kode mesin (urut A–Z). G1:H1 "KPI"/"Nilai", G2:G4 "Total Output", "Total Target", "% Capaian". G6:H6 "Periode"/"Rata-rata Output", G7:G8 "Sebelum", "Sesudah". G10:I10 "Peringkat", "Total Downtime (menit)", "Kode Mesin", G11:G13 1, 2, 3. K1 "Downtime per Penyebab" (PivotTable di K3).

## Skenario (bank, 22)

- **Laporan Mingguan PT Segar Abadi** (`minuman-segar-abadi`, Pabrik Bekasi): PT Segar Abadi mengisi minuman kemasan di Pabrik Bekasi. Data produksi, catatan downtime, dan daftar mesin dikirim dalam satu file; manajer pabrik minta laporan mingguan yang membaca ketiganya dari file masing-masing.
- **Laporan Lini Jahit CV Benang Emas** (`garmen-benang-emas`, Pabrik Bandung): CV Benang Emas menjahit seragam kerja di Bandung. Pemilik ingin satu laporan dari log produksi, log downtime, dan master mesin yang selama ini disimpan terpisah.
- **Laporan Mingguan PT Pakan Subur** (`pakan-ternak-subur`, Pabrik Sidoarjo): PT Pakan Subur mencampur dan mengemas pakan ternak. Kepala produksi minta laporan yang menggabungkan output, downtime, dan data mesin untuk rapat Senin.
- **Laporan Injeksi PT Sinar Jaya Plastik** (`plastik-sinar-jaya`, Pabrik Tangerang): PT Sinar Jaya Plastik mencetak wadah plastik. Supervisor perlu laporan akhir minggu dari tiga sumber data: produksi, downtime, dan master mesin.
- **Laporan Dapur CV Mentari Pagi** (`roti-mentari-pagi`, Dapur Produksi Depok): CV Mentari Pagi memanggang roti untuk toko sekitar. Pemilik ingin tahu mesin mana yang paling sering berhenti dan berapa capaian target minggu ini.
- **Laporan Machining PT Presisi Motor** (`komponen-motor-presisi`, Pabrik Karawang): PT Presisi Motor membubut komponen sepeda motor. Engineer produksi minta laporan mingguan dari log produksi, log downtime, dan daftar mesin yang dipegang bagian maintenance.
- **Laporan Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`, Pabrik Cikarang): PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian PPIC menyiapkan laporan untuk manajemen dari tiga file yang dipegang bagian berbeda.
- **Laporan Tungku CV Tanah Liat Indah** (`keramik-tanah-liat`, Pabrik Plered): CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik minta ringkasan output, capaian target, dan penyebab downtime minggu ini.
- **Laporan Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`, Pabrik Serang): PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin laporan yang tersambung ke file produksi, downtime, dan master mesin di folder yang sama.
- **Laporan Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`, Pabrik Batam): PT Cahaya Terang merakit lampu LED. Supervisor lini membuat laporan mingguan berisi KPI, perbandingan sebelum dan sesudah perbaikan, dan mesin dengan downtime terlama.
- **Laporan Roll Forming PT Kokoh Baja Ringan** (`baja-ringan-kokoh`, Pabrik Gresik): PT Kokoh Baja Ringan membuat rangka atap. Manajer pabrik minta laporan mingguan dari data produksi, downtime, dan master mesin yang dicatat terpisah.
- **Laporan Karton PT Karton Prima** (`kemasan-karton-prima`, Pabrik Cibitung): PT Karton Prima membuat kardus kemasan. Kepala produksi ingin melihat capaian target, efek perbaikan setting, dan penyebab downtime dalam satu laporan.
- **Laporan Mingguan CV Wangi Lestari** (`sabun-wangi-lestari`, Pabrik Klaten): CV Wangi Lestari membuat sabun batang. Pemilik minta laporan yang membaca tiga file data dan menunjukkan mesin dengan downtime terlama.
- **Laporan Lini Mi PT Sari Rasa Pangan** (`mi-instan-sari-rasa`, Pabrik Semarang): PT Sari Rasa Pangan membuat mi instan. Kepala shift menyiapkan laporan mingguan dari log produksi, log downtime, dan master mesin.
- **Laporan Filling PT Warna Ceria** (`cat-warna-ceria`, Pabrik Medan): PT Warna Ceria memproduksi cat tembok. Manajer operasional minta laporan dari tiga file data untuk melihat capaian target dan penyebab downtime.
- **Laporan Mingguan PT Karet Perkasa** (`ban-karet-perkasa`, Pabrik Palembang): PT Karet Perkasa membuat ban sepeda motor. Kepala pabrik ingin laporan dengan KPI, sebelum dan sesudah perbaikan, dan PivotTable penyebab downtime.
- **Laporan Produksi CV Langkah Jaya** (`sepatu-langkah-jaya`, Workshop Cibaduyut): CV Langkah Jaya membuat sepatu kerja. Pemilik minta laporan mingguan dari data produksi, downtime, dan daftar mesin yang dicatat admin.
- **Laporan Forming PT Bening Utama** (`kaca-bening-utama`, Pabrik Mojokerto): PT Bening Utama membuat botol kaca. Manajer produksi ingin laporan yang membaca file produksi, downtime, dan master mesin tanpa menyalin datanya.
- **Laporan Workshop CV Jati Indah** (`furnitur-jati-indah`, Workshop Jepara): CV Jati Indah membuat kursi dan meja kayu. Pemilik minta laporan mingguan untuk melihat output tiap mesin dan penyebab downtime terbesar.
- **Laporan Filling PT Susu Murni Nusantara** (`susu-murni-nusantara`, Pabrik Boyolali): PT Susu Murni Nusantara mengemas susu UHT. Bagian produksi menyiapkan laporan mingguan dari tiga file yang dipegang operator, maintenance, dan PPIC.
- **Laporan Heading PT Andalan Fastener** (`baut-mur-andalan`, Pabrik Cilegon): PT Andalan Fastener membuat baut dan mur. Kepala produksi ingin laporan mingguan dengan KPI, sebelum dan sesudah ganti jadwal perawatan, dan Top 3 downtime.
- **Laporan Tenun PT Tenun Sejahtera** (`tekstil-tenun-sejahtera`, Pabrik Pekalongan): PT Tenun Sejahtera menenun kain. Manajer pabrik minta laporan dari log produksi, log downtime, dan master mesin, lengkap dengan grafik output tiap mesin.

## Instructions (seed 7, `minuman-segar-abadi`)

Baris B11 ke bawah adalah baris baru di Instructions (soal 6–9 dan baris Finish). Template v2 hanya memformat B6:B10 (wrap text); saat Start, B11:B15 diberi format yang sama dengan B6 (wrap text), tanpa mengubah file template.

- **B2:** Ujian Akhir — Laporan Mingguan PT Segar Abadi
- **B4:** PT Segar Abadi mengisi minuman kemasan di Pabrik Bekasi. Data produksi, catatan downtime, dan daftar mesin dikirim dalam satu file; manajer pabrik minta laporan mingguan yang membaca ketiganya dari file masing-masing. / File ini berisi tiga sheet data dari Pabrik Bekasi: "Produksi" (A1:F21, Output dalam botol; kolom Periode menandai hari sebelum dan sesudah perbaikan setting mesin), "Downtime" (A1:D14, durasi dalam menit) dan "Master Mesin" (A1:C6). / Langkah pertama: pindahkan tiap sheet itu ke workbook sendiri. Klik kanan tab sheet → Move or Copy → To book: (new book) → OK (jangan centang Create a copy), lalu simpan workbook baru itu (Excel Workbook) di folder yang sama dengan file soal ini. Nama file bebas, misalnya produksi.xlsx, downtime.xlsx dan master-mesin.xlsx; nama sheet jangan diubah. Biarkan ketiga file terbuka saat mengerjakan. / Semua jawaban ditulis di sheet Data dengan rumus yang membaca file-file itu. Waktumu 60 menit: sisa waktu tampil di status bar Excel. Ujian Akhir tanpa hint.
- **B6:** 1. Rapikan data. Di B2:B5, tulis "Nama Mesin" tiap kode di A2:A5 dari file Master Mesin (Kode Mesin di kolom A, Nama Mesin di kolom B). Nama di file itu berantakan: buang spasi berlebih dengan TRIM dan rapikan huruf besar-kecilnya dengan PROPER. Satu rumus boleh menggabungkan XLOOKUP, TRIM dan PROPER. File Master Mesin baris 2 sampai 6.
- **B7:** 2. Di C2:C5, cari "Lini" tiap kode di A2:A5 dengan XLOOKUP ke file Master Mesin (Kode Mesin di kolom A, Lini di kolom C). File Master Mesin baris 2 sampai 6.
- **B8:** 3. Di D2:D5, hitung total "Output" tiap kode mesin dengan SUMIFS ke file Produksi (Kode Mesin di kolom B, Output di kolom D). Di E2:E5, hitung total "Durasi (menit)" tiap kode mesin dengan SUMIFS ke file Downtime (Kode Mesin di kolom B, Durasi di kolom D). File Produksi baris 2 sampai 21. File Downtime baris 2 sampai 14.
- **B9:** 4. Buat PivotTable dari file Downtime lewat Insert → PivotTable → From External Data Source (tabel Downtime$), di Existing Worksheet sel K3 sheet Data. Masukkan "Penyebab" ke Rows dan "Durasi (menit)" ke Values (Sum). Angkanya harus total durasi tiap penyebab dari seluruh data. File Downtime baris 2 sampai 14.
- **B10:** 5. KPI di H2:H4 dengan rumus: H2 total "Output" seluruh data Produksi, H3 total "Target" (kolom E), dan H4 % capaian, yaitu H2 dibagi H3. Jangan dikali 100; tampilkan H4 sebagai persen. File Produksi baris 2 sampai 21.
- **B11:** 6. Di H7:H8, hitung rata-rata "Output" untuk periode di G7 dan G8 dengan AVERAGEIFS ke file Produksi (Periode di kolom F). File Produksi baris 2 sampai 21.
- **B12:** 7. Di H11:H13, ambil 3 total downtime terbesar dari E2:E5 dengan LARGE (peringkat di G11:G13), dan di I11:I13 kode mesinnya dengan INDEX dan MATCH atau XLOOKUP. Tidak ada total yang kembar.
- **B13:** 8. Buat Clustered Column chart total Output tiap mesin: batangnya dari D2:D5 dengan label sumbu kode mesin di A2:A5. Posisi dan judul grafik bebas.
- **B14:** 9. Tandai Total Downtime (E2:E5) yang lebih dari 160 menit dengan Conditional Formatting → Highlight Cells Rules → Greater Than. Warnanya bebas.
- **B15:** Kalau sudah selesai, simpan juga ketiga file data, lalu klik Finish di file ini. File soal tidak perlu disimpan dulu: Finish mengirim salinannya. Saat waktu habis, Finish berjalan sendiri dan file dinilai apa adanya.

## Soal dan pemeriksaan

### Soal 1 (15 poin; B2:B{m+1}; formula_present, not_hard_coded, external_link, uses_functions TRIM + PROPER, value_equals_key)

- Kunci: `PROPER(TRIM(nama))` dari Master Mesin, sama dengan nama mesin skenario (mis. `Filler A`).
- Tip: `ua-rapikan-nama`

### Soal 2 (10 poin; C2:C{m+1}; formula_present, not_hard_coded, external_link, uses_functions XLOOKUP, value_equals_key)

- Tip: `ua-xlookup-file-lain`

### Soal 3 (15 poin; D2:E{m+1}; formula_present, not_hard_coded, external_link, uses_functions SUMIFS, value_equals_key)

- Tip: `ua-sumifs-file-lain`

### Soal 4 (20 poin; jangkar K3; pivot_source_external, pivot_values)

- PivotTable: Rows Penyebab, Values Sum of Durasi (menit); `pivot_values` memeriksa total tiap penyebab (urut A–Z).
- Tip: `ua-pivot-file-lain`

### Soal 5 (10 poin; H2:H4; formula_present, not_hard_coded, value_equals_key)

- Kunci: total Output, total Target, total Output / total Target.
- Tip: `ua-kpi-capaian`

### Soal 6 (10 poin; H7:H8; formula_present, not_hard_coded, uses_functions AVERAGEIFS, value_equals_key)

- Kunci: rata-rata Output tiap periode; `Sesudah` selalu lebih tinggi (paling sedikit 1%).

- Tip: `ua-sebelum-sesudah`

### Soal 7 (10 poin; H11:I13; formula_present, not_hard_coded, uses_any_function LARGE/XLOOKUP/MATCH/XMATCH, value_equals_key)

- Kunci: 3 total downtime terbesar (E2:E{m+1}) dan kodenya. Data dengan total kembar tidak dipakai (diundi ulang).
- Tip: `ua-top-n-downtime`

### Soal 8 (5 poin; jangkar D2; chart_present)

- Column Chart, nilai `Data!D2:D{m+1}`, label `Data!A2:A{m+1}`.
- Tip: `ua-column-chart`

### Soal 9 (5 poin; jangkar E2; conditional_format)

- Aturan cellIs greaterThan T di E2:E{m+1}. T kelipatan 10, tidak sama dengan total mana pun, dan paling sedikit satu total di atas dan satu tidak.
- Tip: `ua-cf-greater-than`

## Tips

### `ua-rapikan-nama`: Rapikan teks hasil lookup: `TRIM` lalu `PROPER`

Data dari file lain sering membawa spasi berlebih dan huruf besar-kecil yang acak. Bungkus hasil lookup-nya: `=PROPER(TRIM(XLOOKUP(A2,…,…)))`. `TRIM` membuang spasi di ujung dan spasi ganda, `PROPER` membuat huruf pertama tiap kata kapital.

Shortcut: —

### `ua-xlookup-file-lain`: `XLOOKUP` ke master di file lain

Ketik `=XLOOKUP(A2,` lalu pindah ke file master dengan Ctrl+Tab dan blok kolom kodenya, ketik koma, blok kolom yang mau diambil, lalu Enter. Excel menulis nama file dan sheet-nya sendiri. `XLOOKUP` tetap terhitung walau file master tertutup.

Shortcut: `Ctrl+Tab`

### `ua-sumifs-file-lain`: `SUMIFS` ke file lain: biarkan file sumbernya terbuka

`SUMIFS` dan `AVERAGEIFS` yang membaca file lain hanya bisa dihitung ulang kalau file itu terbuka; kalau tertutup hasilnya `#VALUE!`. Kunci range dari file sumber dengan `$` (F4) supaya rumus bisa disalin ke bawah, dan tekan Ctrl+Alt+F9 setelah membuka file sumbernya lagi.

Shortcut: `F4`, `Ctrl+Alt+F9`

### `ua-pivot-file-lain`: PivotTable dari file Downtime

Insert → PivotTable → From External Data Source → Choose Connection → Browse for More, pilih file downtime, pilih tabel Downtime$, lalu OK. Pilih Existing Worksheet dan klik sel tujuannya. Setelah file sumber diubah, Refresh dengan Alt+F5.

Shortcut: `Alt+F5`

### `ua-kpi-capaian`: KPI: total, lalu % capaian

Total output dan total target dijumlah dari kolom penuh file Produksi. % capaian adalah total output dibagi total target, misalnya `=H2/H3`; jangan dikali 100, cukup format persen dengan Ctrl+Shift+%.

Shortcut: `Ctrl+Shift+%`

### `ua-sebelum-sesudah`: Sebelum vs sesudah dengan `AVERAGEIFS`

`AVERAGEIFS` merata-rata Output hanya untuk baris yang Periode-nya cocok. Ambil kriterianya dari sel label (`G7`), kunci kedua range dengan `$`, lalu salin rumusnya ke baris Sesudah.

Shortcut: `F4`

### `ua-top-n-downtime`: Top N: `LARGE` lalu cari kodenya

`=LARGE($E$2:$E$7,G11)` mengambil total terbesar ke-k (k dari sel peringkat). Kode mesinnya dicari dari nilai itu: `=INDEX($A$2:$A$7,MATCH(H11,$E$2:$E$7,0))` atau `=XLOOKUP(H11,$E$2:$E$7,$A$2:$A$7)`. Sesuaikan range dengan jumlah mesin.

Shortcut: `F4`

### `ua-column-chart`: Column Chart dari dua kolom yang berjauhan

Blok kolom label (misalnya `A1:A7`), tahan Ctrl, blok kolom angkanya (`D1:D7`), lalu Insert → Insert Column or Bar Chart → Clustered Column. Cek lewat klik kanan grafik → Select Data bila batangnya salah kolom.

Shortcut: —

### `ua-cf-greater-than`: Highlight Cells Rules → Greater Than

Blok range angkanya, lalu Home → Conditional Formatting → Highlight Cells Rules → Greater Than. Isi batasnya dan pilih warna. Sel di atas batas langsung berwarna dan ikut berubah kalau datanya berubah; cek aturannya di Manage Rules.

Shortcut: —

## Teks aplikasi (bahasa Inggris, seperti teks aplikasi lain)

- Peta level, simpul Ujian Akhir terkunci: "Pass Test Level 9 to unlock."
- Panel Ujian Akhir saat terbuka:
  - "60 minutes. The time left shows in Excel's status bar; Finish runs by itself when time is up."
  - "No hints. 100 points."
  - "Three data sheets to move to their own files first; the Instructions sheet shows how."
  - Tombol: "Start Ujian Akhir"
- Dashboard (Level Path): baris Ujian Akhir terkunci / aktif dengan tombol "Start Ujian Akhir".
- Setelah Test Level 9 lulus: "Level 9 complete — Ujian Akhir is open" (sebelumnya "… is coming soon").
- Results: judul "Ujian Akhir — {skor}/100" (sebelumnya "UA — {skor}/100"). Ambang lulus 90 dan penghitung Lulus menyusul di 7.5.
- Start ditolak sebelum Test L09 lulus: pesan `level_locked` yang sudah ada ("Level ini belum terbuka. Lulus Test level sebelumnya dulu, ya.").
