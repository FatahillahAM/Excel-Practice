# Level 5 "Rapikan data" — teks untuk review

Tiket 6.2. Semua teks yang dibaca user: Instructions (contoh seed 7, skenario `minuman-segar-abadi`), soal, hint, Tips, kartu Materi, dan halaman pelajaran. Istilah Excel di hint, Tips, Materi dan pelajaran memakai markup backtick (`` `TRIM` ``) dan kunci `[[Ctrl+D]]`. Angka baris dan rentang di soal berubah per seed.

## Level

- Nama: Rapikan data · jatah hint 2 · fungsi: TRIM, CLEAN, PROPER, UPPER, LEFT, MID, RIGHT, FIND, LEN, DATE, TEXT, MONTH, EDATE, COUNTIF, Remove Duplicates, Power Query

## Skenario (bank, 10)

- **Log Produksi PT Segar Abadi** (`minuman-segar-abadi`): PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel.
- **Rekap Jahit CV Benang Emas** (`garmen-benang-emas`): CV Benang Emas menjahit seragam kerja. Admin produksi menggabungkan rekap dari tiga lini jahit, dan hasil tempelannya berantakan sebelum bisa dihitung.
- **Log Mixing PT Pakan Subur** (`pakan-ternak-subur`): PT Pakan Subur mencampur pakan ayam. Data batch mixing diekspor dari panel mesin, lalu ditambah nama operator secara manual, jadi formatnya tidak seragam.
- **Log Injeksi PT Sinar Jaya Plastik** (`plastik-sinar-jaya`): PT Sinar Jaya Plastik mencetak wadah plastik dengan mesin injeksi. Supervisor ingin log produksi yang ditulis operator dirapikan dulu sebelum dibuat laporan bulanan.
- **Log Oven CV Mentari Pagi** (`roti-mentari-pagi`): CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi menerima log oven dari dua shift yang formatnya beda-beda dan harus dirapikan sebelum dihitung.
- **Log Machining PT Presisi Motor** (`komponen-motor-presisi`): PT Presisi Motor membubut komponen sepeda motor. Data hasil machining digabung dari beberapa sel kerja, sehingga kode batch dan nama operator perlu dirapikan dan dipotong.
- **Log Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`): PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC menerima log pengemasan dari mesin dan catatan operator yang perlu dirapikan supaya tanggal kedaluwarsa bisa dihitung.
- **Log Pembakaran CV Tanah Liat Indah** (`keramik-tanah-liat`): CV Tanah Liat Indah membuat ubin dan genteng keramik. Catatan pembakaran tungku ditulis tangan lalu diketik ulang, jadi banyak salah spasi dan kode yang harus dipisah.
- **Log Mesin Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`): PT Lembar Nusantara memotong dan mengemas kertas. Data dari mesin potong dan catatan operator digabung, lalu dirapikan sebelum dikirim ke bagian PPIC.
- **Log Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`): PT Cahaya Terang merakit lampu LED. Data dari lini SMT dan lini perakitan akhir digabung dalam satu sheet, lalu dirapikan dulu sebelum dilaporkan.

## L05-P1

**Judul (B2):** Level 5 · Practice 1 — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Log mentah ada di sheet "Data" (A1:C7). Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (35 poin, D2:D7)

Di D2:D7, tulis "Nama Operator" yang rapi: spasi berlebih dibuang dan tiap kata diawali huruf besar. Pakai TRIM dan PROPER. Data produksi ada di baris 2 sampai 7. Isi D2 lalu salin rumusnya ke bawah sampai D7.

Hint:
1. Kerjakan dari dalam ke luar: spasinya dirapikan dulu, baru hurufnya.
2. `TRIM` dibungkus `PROPER`, dan isinya sel nama operator di baris yang sama.

Tip: **`TRIM` dulu, baru `PROPER`** — `TRIM` membuang spasi di depan dan belakang teks, lalu memangkas spasi ganda di tengah jadi satu. Bungkus hasilnya dengan `PROPER` supaya tiap kata diawali huruf besar. Urutan dari dalam ke luar: rapikan spasinya dulu, baru hurufnya. (shortcut: Ctrl+D)

### Soal 2 (35 poin, E2:E7)

Di E2:E7, tulis "Nama Produk" yang bersih: enter (pindah baris) di dalam teks dibuang, lalu spasinya dirapikan. Pakai CLEAN dan TRIM. Data produksi ada di baris 2 sampai 7. Isi E2 lalu salin rumusnya ke bawah sampai E7.

Hint:
1. Enter di dalam sel tidak hilang dengan `TRIM` saja.
2. Buang enter-nya dulu dengan `CLEAN`, lalu bungkus hasilnya dengan `TRIM`.

Tip: **`CLEAN` membuang enter dan karakter tak terlihat** — Teks hasil tempel dari mesin atau web sering membawa enter (pindah baris) yang tidak kelihatan. `CLEAN` membuangnya, `TRIM` merapikan spasi sisanya. Kalau sel terlihat dua baris padahal isinya satu kalimat, itu tandanya ada enter di dalamnya.

### Soal 3 (30 poin, F2:F7)

Di F2:F7, tulis "Kode Lini" dalam huruf besar semua tanpa spasi di depan atau belakang. Pakai TRIM dan UPPER. Data produksi ada di baris 2 sampai 7. Isi F2 lalu salin rumusnya ke bawah sampai F7.

Hint:
1. Polanya sama dengan soal 1, hanya fungsi hurufnya yang lain.
2. `UPPER` mengubah semua huruf jadi besar; bungkus hasil `TRIM` dengannya.

Tip: **Kode selalu huruf besar: `UPPER`** — Kode lini, kode part, dan kode batch lebih aman ditulis huruf besar semua supaya mudah dicari dan dibandingkan. `UPPER` mengubah semua huruf jadi besar; angka dan tanda baca tidak berubah.

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L05-P1

- **`TRIM`: buang spasi berlebih** (pelajaran: `trim-clean`)
  - Konsep: `TRIM` membuang spasi di depan dan di belakang teks, lalu memangkas spasi ganda di tengah menjadi satu spasi.
  - Contoh: `=TRIM(K5)` — `"  PT   Maju Jaya "` di `K5` menjadi `"PT Maju Jaya"`.
  - Langkah 1: Ketik `=TRIM(` → klik sel teksnya → `)` → [[Enter]].
  - Langkah 2: Salin ke bawah dengan [[Ctrl+D]].
  - Shortcut: Enter, Ctrl+D
- **`PROPER`, `UPPER`, `LOWER`: atur huruf** (pelajaran: `trim-clean`)
  - Konsep: `PROPER` membuat huruf pertama tiap kata besar, `UPPER` membuat semua huruf besar, `LOWER` membuat semua huruf kecil. Bisa membungkus `TRIM`.
  - Contoh: `=PROPER(TRIM(M3))` — `" sinta   DEWI"` di `M3` menjadi `"Sinta Dewi"`.
  - Langkah 1: Tulis fungsi spasi di dalam, fungsi huruf di luar.
  - Langkah 2: Cek hasilnya di satu baris dulu, baru salin ke bawah.
- **`CLEAN`: buang enter dari hasil tempel** (pelajaran: `trim-clean`)
  - Konsep: Teks yang ditempel dari mesin atau web bisa membawa enter dan karakter tak terlihat. `CLEAN` membuangnya; `TRIM` merapikan spasi yang tersisa.
  - Contoh: `=TRIM(CLEAN(P8))` — alamat pemasok yang terpotong jadi dua baris di `P8` kembali jadi satu baris rapi.
  - Langkah 1: Ketik `=TRIM(CLEAN(` → klik selnya → `))` → [[Enter]].
  - Langkah 2: Sel yang tadinya tampil dua baris sekarang satu baris.
  - Shortcut: Enter

## L05-P2

**Judul (B2):** Level 5 · Practice 2 — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Kode batch ada di sheet "Data" (A1:A7). Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (25 poin, B2:B7)

Di B2:B7, ambil kode lini dari "Kode Batch": semua karakter sebelum tanda - pertama. Panjangnya beda-beda, jadi pakai LEFT dan FIND. Data produksi ada di baris 2 sampai 7. Isi B2 lalu salin rumusnya ke bawah sampai B7.

Hint:
1. `FIND` memberi posisi tanda `-`; karakter sebelum tanda itu jumlahnya satu lebih sedikit.
2. Pakai hasil `FIND` dikurangi 1 sebagai jumlah karakter di `LEFT`.

Tip: **`LEFT` + `FIND`: ambil teks sebelum tanda `-`** — `FIND` memberi posisi tanda `-` pertama. Kurangi 1, lalu pakai sebagai jumlah karakter di `LEFT`. Dengan begitu panjang bagian depan boleh beda-beda, rumusnya tetap benar.

### Soal 2 (20 poin, C2:C7)

Di C2:C7, ambil huruf shift: karakter paling belakang dari "Kode Batch". Pakai RIGHT. Data produksi ada di baris 2 sampai 7. Isi C2 lalu salin rumusnya ke bawah sampai C7.

Hint:
1. Huruf shift selalu satu karakter di ujung kanan.
2. `RIGHT` butuh teksnya dan berapa karakter yang diambil dari kanan.

Tip: **`RIGHT`: ambil karakter paling belakang** — `RIGHT` mengambil sejumlah karakter dari ujung kanan teks. Cocok untuk kode yang bagian akhirnya selalu sama panjang, seperti satu huruf shift.

### Soal 3 (20 poin, D2:D7)

Di D2:D7, hitung jumlah karakter tiap "Kode Batch". Pakai LEN. Data produksi ada di baris 2 sampai 7. Isi D2 lalu salin rumusnya ke bawah sampai D7.

Hint:
1. Tanda `-` juga dihitung sebagai karakter.
2. `LEN` cukup diberi satu argumen: sel kodenya.

Tip: **`LEN` menghitung semua karakter** — `LEN` menghitung huruf, angka, tanda baca, dan spasi. Kalau hasilnya lebih besar dari dugaan, biasanya ada spasi tersembunyi: cek dengan `TRIM`.

### Soal 4 (35 poin, E2:E7)

Di E2:E7, ambil nomor urut: angka di antara dua tanda - pada "Kode Batch", nol di depan tetap ada. Pakai MID dan FIND (boleh dibantu LEN). Data produksi ada di baris 2 sampai 7. Isi E2 lalu salin rumusnya ke bawah sampai E7.

Hint:
1. Nomor urut mulai satu karakter setelah tanda `-` pertama, dan berhenti sebelum dua karakter terakhir (tanda `-` dan huruf shift).
2. Jumlah karakternya = `LEN` dikurangi posisi tanda `-` pertama dikurangi 2.

Tip: **`MID` + `FIND`: ambil bagian tengah** — Bagian tengah mulai satu karakter setelah tanda `-` pertama. Panjangnya = panjang teks dikurangi posisi tanda `-` pertama dikurangi bagian belakang. Hasil `MID` selalu teks, jadi angka nol di depan tetap ada.

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L05-P2

- **`LEFT` dan `RIGHT`: ambil dari kiri atau kanan** (pelajaran: `potong-teks`)
  - Konsep: `LEFT` mengambil sejumlah karakter dari awal teks, `RIGHT` dari akhir teks. Argumen kedua adalah jumlah karakternya.
  - Contoh: `=RIGHT(K3,4)` — nomor faktur `INV-2025-0087` di `K3` memberi `"0087"`.
  - Langkah 1: Ketik `=LEFT(` atau `=RIGHT(` → klik sel teks → `,` → jumlah karakter → `)`.
  - Langkah 2: Tekan [[Enter]], lalu salin ke bawah dengan [[Ctrl+D]].
  - Shortcut: Enter, Ctrl+D
- **`FIND` dan `LEN`: posisi dan panjang** (pelajaran: `potong-teks`)
  - Konsep: `FIND` memberi posisi sebuah karakter di dalam teks (dihitung dari 1). `LEN` memberi jumlah semua karakter. Keduanya dipakai supaya potongan teks tetap benar walau panjangnya beda-beda.
  - Contoh: `=LEFT(M6,FIND("/",M6)-1)` — `GDG/RAK-04` di `M6` memberi `"GDG"`: semua karakter sebelum tanda `/`.
  - Langkah 1: Cari dulu posisi pemisahnya dengan `FIND`.
  - Langkah 2: Pakai posisi itu (ditambah atau dikurangi) di `LEFT`, `MID`, atau `RIGHT`.
- **`MID`: ambil bagian tengah** (pelajaran: `potong-teks`)
  - Konsep: `MID` butuh teks, posisi mulai, dan jumlah karakter. Hasilnya selalu teks, jadi angka nol di depan tidak hilang.
  - Contoh: `=MID(P4,5,3)` — kode part `BRG-017-X` di `P4` memberi `"017"`: mulai karakter ke-5, ambil 3 karakter.
  - Langkah 1: Hitung posisi mulai: biasanya posisi pemisah + 1.
  - Langkah 2: Hitung jumlah karakter dari panjang teks dikurangi bagian depan dan belakang.

## L05-P3

**Judul (B2):** Level 5 · Practice 3 — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Data batch ada di sheet "Data" (A1:E7). Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (25 poin, F2:F7)

Di F2:F7, gabungkan "Tahun", "Bulan", dan "Tgl" menjadi satu tanggal produksi. Pakai DATE. Data produksi ada di baris 2 sampai 7. Isi F2 lalu salin rumusnya ke bawah sampai F7.

Hint:
1. Urutan argumennya tahun, bulan, lalu tanggal.
2. Tiga argumen `DATE` diambil dari tiga sel di baris yang sama.

Tip: **`DATE` menggabungkan tahun, bulan, dan tanggal** — `DATE` butuh tiga angka berurutan: tahun, bulan, tanggal. Hasilnya nomor seri tanggal yang bisa dihitung. Kalau yang tampil angka lima digit seperti 46000, ubah ke format tanggal (Ctrl+Shift+3) atau Short Date di Home > Number Format. (shortcut: Ctrl+Shift+3)

### Soal 2 (15 poin, G2:G7)

Di G2:G7, tulis tanggal produksi dari kolom F sebagai teks berformat dd-mm-yyyy (misalnya 05-03-2026). Pakai TEXT. Data produksi ada di baris 2 sampai 7. Isi G2 lalu salin rumusnya ke bawah sampai G7.

Hint:
1. `TEXT` butuh nilainya dan kode format di antara tanda kutip.
2. Kode formatnya dua huruf `d`, dua huruf `m`, empat huruf `y`, dipisah tanda `-`.

Tip: **`TEXT` mengubah tanggal jadi teks berformat** — `TEXT` menulis tanggal dengan format yang kamu pilih, misalnya `"dd-mm-yyyy"`. Hasilnya teks, jadi bagus untuk label atau digabung dengan teks lain, tapi tidak bisa dihitung lagi. Kode format tanggal bisa berbeda kalau Excel memakai bahasa lain.

### Soal 3 (25 poin, H2:H7)

Di H2:H7, hitung tanggal kedaluwarsa: tanggal produksi di kolom F ditambah "Umur Simpan (Bulan)". Pakai EDATE. Data produksi ada di baris 2 sampai 7. Isi H2 lalu salin rumusnya ke bawah sampai H7.

Hint:
1. Umur simpannya dalam bulan, jadi jangan dikali 30.
2. `EDATE` butuh tanggal awal dan jumlah bulan yang ditambahkan.

Tip: **`EDATE` menambah bulan, bukan hari** — Umur simpan dalam bulan? Pakai `EDATE`, jangan dikali 30. `EDATE` paham bulan yang pendek: 31 Januari ditambah 1 bulan jadi tanggal terakhir Februari.

### Soal 4 (15 poin, I2:I7)

Di I2:I7, ambil nomor bulan (1–12) dari tanggal kedaluwarsa di kolom H. Pakai MONTH. Data produksi ada di baris 2 sampai 7. Isi I2 lalu salin rumusnya ke bawah sampai I7.

Hint:
1. Yang dibaca tanggal kedaluwarsa, bukan tanggal produksi.
2. `MONTH` cukup diberi satu argumen: sel tanggalnya.

Tip: **`YEAR`, `MONTH`, `DAY` memecah tanggal** — Ketiganya membaca satu bagian dari sebuah tanggal dan memberi angka biasa: `MONTH` memberi 1–12. Cocok untuk mengelompokkan data per bulan.

### Soal 5 (20 poin, J2:J7)

Di J2:J7, hitung masa simpan dalam hari: selisih tanggal kedaluwarsa (kolom H) dan tanggal produksi (kolom F). Data produksi ada di baris 2 sampai 7. Isi J2 lalu salin rumusnya ke bawah sampai J7.

Hint:
1. Tanggal di Excel sebenarnya angka hari, jadi bisa dikurangkan langsung.
2. Tanggal akhir dikurangi tanggal awal; kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General.

Tip: **Selisih dua tanggal = jumlah hari** — Tanggal di Excel adalah angka hari, jadi tanggal akhir dikurangi tanggal awal langsung memberi jumlah hari. Kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General dengan Ctrl+Shift+~. (shortcut: Ctrl+Shift+~)

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L05-P3

- **`DATE`: tahun, bulan, tanggal jadi satu** (pelajaran: `fungsi-tanggal`)
  - Konsep: `DATE` menyusun tanggal dari tiga angka. Hasilnya nomor seri tanggal: bisa dihitung, diurutkan, dan diformat.
  - Contoh: `=DATE(L4,M4,N4)` — 2025, 7, dan 14 di `L4:N4` menjadi tanggal 14 Juli 2025.
  - Langkah 1: Ketik `=DATE(` → klik sel tahun → `,` → sel bulan → `,` → sel tanggal → `)`.
  - Langkah 2: Kalau tampil angka 45000-an, tekan [[Ctrl+Shift+3]] untuk format tanggal.
  - Shortcut: Ctrl+Shift+3
- **`TEXT` dan `YEAR`/`MONTH`/`DAY`** (pelajaran: `fungsi-tanggal`)
  - Konsep: `TEXT` menulis tanggal sebagai teks berformat. `YEAR`, `MONTH`, dan `DAY` mengambil satu bagian tanggal sebagai angka.
  - Contoh: `=TEXT(K9,"dd-mm-yyyy")` — tanggal servis 3 Februari 2025 di `K9` menjadi teks `"03-02-2025"`.
  - Langkah 1: Tulis kode format di antara tanda kutip; kode format tanggal bisa berbeda kalau Excel memakai bahasa lain.
  - Langkah 2: Pakai `MONTH(K9)` kalau yang dibutuhkan angka bulannya saja.
- **`EDATE` dan selisih hari** (pelajaran: `fungsi-tanggal`)
  - Konsep: `EDATE` menambah sejumlah bulan ke sebuah tanggal. Dua tanggal yang dikurangkan memberi jumlah hari di antaranya.
  - Contoh: `=EDATE(P2,6)-P2` — kontrak mulai 31 Agustus 2025 di `P2`: enam bulan kemudian 28 Februari 2026, jadi 181 hari.
  - Langkah 1: `EDATE` untuk menambah bulan, pengurangan biasa untuk menghitung hari.
  - Langkah 2: Hasil selisih tampil sebagai tanggal? Ubah format selnya ke General dengan [[Ctrl+Shift+~]].
  - Shortcut: Ctrl+Shift+~

## L05-P4

**Judul (B2):** Level 5 · Practice 4 — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Log batch ada di sheet "Data" (A1:D9); ada beberapa baris yang tertempel dua kali. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (40 poin, E2:E9)

Di E2:E9, hitung berapa kali "Kode Batch" di baris itu muncul di seluruh kolom A (1 = unik, 2 atau lebih = dobel). Pakai COUNTIF. Data produksi ada di baris 2 sampai 9. Isi E2 lalu salin rumusnya ke bawah sampai E9.

Hint:
1. Range yang dihitung seluruh kolom kode dari baris 2 sampai baris terakhir, dan harus dikunci.
2. Kriterianya kode di baris yang sama, tanpa dikunci, supaya ikut turun saat disalin.

Tip: **`COUNTIF` menandai data dobel** — Hitung berapa kali kode di baris itu muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel. Kunci range kolomnya supaya tidak bergeser saat rumus disalin ke bawah. (shortcut: F4)

### Soal 2 (60 poin, H2:K9)

Salin A2:D9 ke H2 (judulnya sudah ada di H1:K1). Lalu blok H1:K9 dan pakai Data → Remove Duplicates dengan semua kolom dicentang. Data produksi ada di baris 2 sampai 9. Yang tersisa di H2:K9 hanya baris unik, sisanya kosong.

Hint:
1. Kerjakan di salinan, bukan di data asli: data asli tetap dipakai soal 1.
2. Di jendela Remove Duplicates, centang My data has headers dan semua kolom, lalu OK.

Tip: **Remove Duplicates menyisakan kemunculan pertama** — Data → Remove Duplicates menghapus baris yang sama persis di kolom yang dicentang dan menyisakan baris yang muncul pertama. Kerjakan di salinan data supaya data asli tetap utuh, dan centang My data has headers. (shortcut: Ctrl+C, Ctrl+V)

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L05-P4

- **Tandai dobel dengan `COUNTIF`** (pelajaran: `hapus-duplikat`)
  - Konsep: `COUNTIF` menghitung berapa kali sebuah nilai muncul di satu kolom. Lebih dari 1 berarti nilainya dobel.
  - Contoh: `=COUNTIF($M$2:$M$40,M2)` — berapa kali nomor faktur di `M2` muncul di daftar faktur `M2:M40`.
  - Langkah 1: Blok range kolomnya lalu kunci dengan [[F4]].
  - Langkah 2: Kriterianya sel di baris yang sama tanpa `$` → [[Enter]] → salin ke bawah dengan [[Ctrl+D]].
  - Shortcut: F4, Enter, Ctrl+D
- **Data → Remove Duplicates** (pelajaran: `hapus-duplikat`)
  - Konsep: Remove Duplicates menghapus baris yang isinya sama di kolom yang dicentang, dan menyisakan baris yang muncul pertama.
  - Contoh: `=COUNTA(P2:P15)` — setelah Remove Duplicates, hitung baris pemasok yang tersisa di salinan `P2:P15`, lalu cocokkan dengan pesan Excel.
  - Langkah 1: Salin datanya dulu ke tempat lain dengan [[Ctrl+C]] dan [[Ctrl+V]].
  - Langkah 2: Klik satu sel di salinan → Data → Remove Duplicates.
  - Langkah 3: Centang My data has headers dan kolom yang dibandingkan → OK.
  - Langkah 4: Excel memberi tahu berapa baris dihapus dan berapa yang tersisa.
  - Shortcut: Ctrl+C, Ctrl+V

## L05-P5

**Judul (B2):** Level 5 · Practice 5 — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Daftar produk mentah ada di sheet "Data" (A1:D8). Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (50 poin, G2:H6)

Muat A1:D8 ke Power Query (Data → From Table/Range). Di Power Query: Trim "Kode Produk" dan "Nama Produk", UPPERCASE "Kode Produk", Capitalize Each Word "Nama Produk", lalu Remove Duplicates. Muat hasilnya dengan Close & Load To → Table → Existing worksheet di G1. Data produksi ada di baris 2 sampai 8. Kolom kode dan nama hasilnya ada di G2:H6.

Hint:
1. Klik kanan judul kolom di Power Query Editor → Transform: di situ ada Trim, `UPPERCASE` dan Capitalize Each Word.
2. Urutannya rapikan teks dulu, baru hapus duplikat. Capitalize Each Word mengubah "350 ml" jadi "350 Ml": itu wajar dan tetap dinilai benar.

Tip: **Power Query: Trim dan Capitalize lewat menu** — Di Power Query Editor, klik kanan judul kolom → Transform → Trim, `UPPERCASE` atau Capitalize Each Word. Setiap klik dicatat sebagai langkah di Applied Steps, jadi bisa diulang kapan saja dengan Refresh.

### Soal 2 (50 poin, I2:J6)

Hasil query yang sama harus berupa tabel di G1:J6 tanpa baris dobel, dengan judul kolom yang sama dengan data asli. Data produksi ada di baris 2 sampai 8. Kolom "Lini" dan "Jumlah" hasilnya ada di I2:J6.

Hint:
1. Remove Duplicates di Power Query ada di Home → Remove Rows; pilih semua kolom dulu.
2. Saat Close & Load To, pilih Table dan Existing worksheet, lalu klik sel `G1`.

Tip: **Remove Duplicates di Power Query, lalu Close & Load To** — Pilih semua kolom (Ctrl+A) → Home → Remove Rows → Remove Duplicates. Setelah itu Home → Close & Load To… → Table → Existing worksheet, lalu klik sel tujuan. Data baru? Cukup Data → Refresh All (Ctrl+Alt+F5). (shortcut: Ctrl+A, Ctrl+Alt+F5)

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L05-P5

- **Masuk ke Power Query** (pelajaran: `power-query-dasar`)
  - Konsep: Power Query merapikan data lewat menu, tanpa rumus. Setiap klik dicatat sebagai langkah, jadi bisa diulang untuk data baru.
  - Contoh: `=COUNTA(M2:M50)` — cek dulu berapa baris kontak pemasok di `M2:M50` sebelum dimuat ke Power Query.
  - Langkah 1: Klik satu sel di data → Data → From Table/Range.
  - Langkah 2: Centang My table has headers → OK: Power Query Editor terbuka.
- **Trim, `UPPERCASE`, Capitalize Each Word** (pelajaran: `power-query-dasar`)
  - Konsep: Di Power Query Editor, klik kanan judul kolom → Transform. Trim membuang spasi di ujung teks, `UPPERCASE` membuat huruf besar, Capitalize Each Word membuat huruf awal tiap kata besar.
  - Contoh: `=PROPER(TRIM(N2))` — hasilnya sama dengan Trim lalu Capitalize Each Word di Power Query, tapi Power Query tidak butuh kolom rumus tambahan.
  - Langkah 1: Klik kanan judul kolom → Transform → Trim.
  - Langkah 2: Ulangi untuk `UPPERCASE` atau Capitalize Each Word.
  - Langkah 3: Cek Applied Steps di kanan: setiap langkah tercatat.
- **Remove Duplicates lalu Close & Load To** (pelajaran: `power-query-dasar`)
  - Konsep: Hapus baris dobel di Home → Remove Rows → Remove Duplicates, lalu muat hasilnya ke sel yang kamu pilih.
  - Contoh: `=ROWS(Table2)` — jumlah baris tabel hasil query setelah duplikatnya dibuang.
  - Langkah 1: Pilih semua kolom dengan [[Ctrl+A]] → Home → Remove Rows → Remove Duplicates.
  - Langkah 2: Home → Close & Load → Close & Load To….
  - Langkah 3: Pilih Table → Existing worksheet → klik sel tujuan → OK.
  - Langkah 4: Data berubah? Data → Refresh All dengan [[Ctrl+Alt+F5]].
  - Shortcut: Ctrl+A, Ctrl+Alt+F5

## L05-T

**Judul (B2):** Level 5 · Test — Log Produksi PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel. / Log produksi ada di sheet "Data" (A1:G9); ada beberapa baris yang tertempel dua kali. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

### Soal 1 (15 poin, H2:H9)

Di H2:H9, tulis "Operator" yang rapi: tanpa spasi berlebih dan tiap kata diawali huruf besar. Data produksi ada di baris 2 sampai 9. Isi H2 lalu salin rumusnya ke bawah sampai H9.

Hint:
1. Satu fungsi merapikan spasi, satu lagi merapikan huruf.
2. `TRIM` di dalam, `PROPER` di luar.

Tip: **`TRIM` dulu, baru `PROPER`** — `TRIM` membuang spasi di depan dan belakang teks, lalu memangkas spasi ganda di tengah jadi satu. Bungkus hasilnya dengan `PROPER` supaya tiap kata diawali huruf besar. Urutan dari dalam ke luar: rapikan spasinya dulu, baru hurufnya. (shortcut: Ctrl+D)

### Soal 2 (15 poin, I2:I9)

Di I2:I9, ambil kode lini dari "Kode Batch": semua karakter sebelum tanda - pertama (panjangnya beda-beda). Data produksi ada di baris 2 sampai 9. Isi I2 lalu salin rumusnya ke bawah sampai I9.

Hint:
1. Panjang bagian depan tidak selalu sama, jadi cari dulu posisi tanda `-`.
2. `LEFT` dengan jumlah karakter dari `FIND` dikurangi 1.

Tip: **`LEFT` + `FIND`: ambil teks sebelum tanda `-`** — `FIND` memberi posisi tanda `-` pertama. Kurangi 1, lalu pakai sebagai jumlah karakter di `LEFT`. Dengan begitu panjang bagian depan boleh beda-beda, rumusnya tetap benar.

### Soal 3 (20 poin, J2:J9)

Di J2:J9, gabungkan "Tahun", "Bulan", dan "Tgl" menjadi tanggal produksi. Data produksi ada di baris 2 sampai 9. Isi J2 lalu salin rumusnya ke bawah sampai J9.

Hint:
1. Ada fungsi yang menyusun tanggal dari tiga angka.
2. Urutan argumen `DATE`: tahun, bulan, tanggal.

Tip: **`DATE` menggabungkan tahun, bulan, dan tanggal** — `DATE` butuh tiga angka berurutan: tahun, bulan, tanggal. Hasilnya nomor seri tanggal yang bisa dihitung. Kalau yang tampil angka lima digit seperti 46000, ubah ke format tanggal (Ctrl+Shift+3) atau Short Date di Home > Number Format. (shortcut: Ctrl+Shift+3)

### Soal 4 (15 poin, K2:K9)

Di K2:K9, hitung tanggal kedaluwarsa: tanggal produksi di kolom J ditambah "Umur Simpan (Bulan)". Data produksi ada di baris 2 sampai 9. Isi K2 lalu salin rumusnya ke bawah sampai K9.

Hint:
1. Yang ditambahkan bulan, bukan hari.
2. `EDATE` dengan tanggal produksi dan umur simpannya.

Tip: **`EDATE` menambah bulan, bukan hari** — Umur simpan dalam bulan? Pakai `EDATE`, jangan dikali 30. `EDATE` paham bulan yang pendek: 31 Januari ditambah 1 bulan jadi tanggal terakhir Februari.

### Soal 5 (15 poin, L2:L9)

Di L2:L9, hitung berapa kali "Kode Batch" di baris itu muncul di seluruh kolom A. Data produksi ada di baris 2 sampai 9. Isi L2 lalu salin rumusnya ke bawah sampai L9.

Hint:
1. Fungsi hitung dengan satu kriteria.
2. Range kode dikunci, kriterianya kode di baris yang sama.

Tip: **`COUNTIF` menandai data dobel** — Hitung berapa kali kode di baris itu muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel. Kunci range kolomnya supaya tidak bergeser saat rumus disalin ke bawah. (shortcut: F4)

### Soal 6 (20 poin, N2:O9)

Salin A2:A9 ke N2 dan G2:G9 ke O2 (judulnya sudah ada di N1:O1), lalu buang baris dobelnya dengan Data → Remove Duplicates. Data produksi ada di baris 2 sampai 9. Yang tersisa di N2:O9 hanya baris unik, sisanya kosong.

Hint:
1. Kerjakan di salinan supaya data asli tetap utuh untuk soal lain.
2. Blok salinan beserta judulnya → Data → Remove Duplicates, centang kedua kolom.

Tip: **Remove Duplicates menyisakan kemunculan pertama** — Data → Remove Duplicates menghapus baris yang sama persis di kolom yang dicentang dan menyisakan baris yang muncul pertama. Kerjakan di salinan data supaya data asli tetap utuh, dan centang My data has headers. (shortcut: Ctrl+C, Ctrl+V)

Baris penutup: Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

## Semua Tips Level 5

- `l05-trim-lalu-proper` **`TRIM` dulu, baru `PROPER`** — `TRIM` membuang spasi di depan dan belakang teks, lalu memangkas spasi ganda di tengah jadi satu. Bungkus hasilnya dengan `PROPER` supaya tiap kata diawali huruf besar. Urutan dari dalam ke luar: rapikan spasinya dulu, baru hurufnya.
- `l05-clean-karakter-aneh` **`CLEAN` membuang enter dan karakter tak terlihat** — Teks hasil tempel dari mesin atau web sering membawa enter (pindah baris) yang tidak kelihatan. `CLEAN` membuangnya, `TRIM` merapikan spasi sisanya. Kalau sel terlihat dua baris padahal isinya satu kalimat, itu tandanya ada enter di dalamnya.
- `l05-upper-kode` **Kode selalu huruf besar: `UPPER`** — Kode lini, kode part, dan kode batch lebih aman ditulis huruf besar semua supaya mudah dicari dan dibandingkan. `UPPER` mengubah semua huruf jadi besar; angka dan tanda baca tidak berubah.
- `l05-left-find` **`LEFT` + `FIND`: ambil teks sebelum tanda `-`** — `FIND` memberi posisi tanda `-` pertama. Kurangi 1, lalu pakai sebagai jumlah karakter di `LEFT`. Dengan begitu panjang bagian depan boleh beda-beda, rumusnya tetap benar.
- `l05-right-akhir` **`RIGHT`: ambil karakter paling belakang** — `RIGHT` mengambil sejumlah karakter dari ujung kanan teks. Cocok untuk kode yang bagian akhirnya selalu sama panjang, seperti satu huruf shift.
- `l05-len-panjang` **`LEN` menghitung semua karakter** — `LEN` menghitung huruf, angka, tanda baca, dan spasi. Kalau hasilnya lebih besar dari dugaan, biasanya ada spasi tersembunyi: cek dengan `TRIM`.
- `l05-mid-find` **`MID` + `FIND`: ambil bagian tengah** — Bagian tengah mulai satu karakter setelah tanda `-` pertama. Panjangnya = panjang teks dikurangi posisi tanda `-` pertama dikurangi bagian belakang. Hasil `MID` selalu teks, jadi angka nol di depan tetap ada.
- `l05-date-gabung` **`DATE` menggabungkan tahun, bulan, dan tanggal** — `DATE` butuh tiga angka berurutan: tahun, bulan, tanggal. Hasilnya nomor seri tanggal yang bisa dihitung. Kalau yang tampil angka lima digit seperti 46000, ubah ke format tanggal (Ctrl+Shift+3) atau Short Date di Home > Number Format.
- `l05-text-format-tanggal` **`TEXT` mengubah tanggal jadi teks berformat** — `TEXT` menulis tanggal dengan format yang kamu pilih, misalnya `"dd-mm-yyyy"`. Hasilnya teks, jadi bagus untuk label atau digabung dengan teks lain, tapi tidak bisa dihitung lagi. Kode format tanggal bisa berbeda kalau Excel memakai bahasa lain.
- `l05-edate-tambah-bulan` **`EDATE` menambah bulan, bukan hari** — Umur simpan dalam bulan? Pakai `EDATE`, jangan dikali 30. `EDATE` paham bulan yang pendek: 31 Januari ditambah 1 bulan jadi tanggal terakhir Februari.
- `l05-month-ambil-bulan` **`YEAR`, `MONTH`, `DAY` memecah tanggal** — Ketiganya membaca satu bagian dari sebuah tanggal dan memberi angka biasa: `MONTH` memberi 1–12. Cocok untuk mengelompokkan data per bulan.
- `l05-selisih-hari` **Selisih dua tanggal = jumlah hari** — Tanggal di Excel adalah angka hari, jadi tanggal akhir dikurangi tanggal awal langsung memberi jumlah hari. Kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General dengan Ctrl+Shift+~.
- `l05-countif-tandai-dobel` **`COUNTIF` menandai data dobel** — Hitung berapa kali kode di baris itu muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel. Kunci range kolomnya supaya tidak bergeser saat rumus disalin ke bawah.
- `l05-remove-duplicates` **Remove Duplicates menyisakan kemunculan pertama** — Data → Remove Duplicates menghapus baris yang sama persis di kolom yang dicentang dan menyisakan baris yang muncul pertama. Kerjakan di salinan data supaya data asli tetap utuh, dan centang My data has headers.
- `l05-power-query-rapikan` **Power Query: Trim dan Capitalize lewat menu** — Di Power Query Editor, klik kanan judul kolom → Transform → Trim, `UPPERCASE` atau Capitalize Each Word. Setiap klik dicatat sebagai langkah di Applied Steps, jadi bisa diulang kapan saja dengan Refresh.
- `l05-power-query-muat` **Remove Duplicates di Power Query, lalu Close & Load To** — Pilih semua kolom (Ctrl+A) → Home → Remove Rows → Remove Duplicates. Setelah itu Home → Close & Load To… → Table → Existing worksheet, lalu klik sel tujuan. Data baru? Cukup Data → Refresh All (Ctrl+Alt+F5).

## Halaman pelajaran (menu Materi)

### TRIM, CLEAN, PROPER: rapikan spasi dan huruf (`trim-clean`)

Data ketikan tangan atau hasil tempel sering membawa spasi berlebih, enter tersembunyi, dan huruf yang campur aduk. `TRIM` dan `CLEAN` membersihkan teksnya, `PROPER`, `UPPER`, dan `LOWER` merapikan hurufnya.

**Kenapa perlu dirapikan**

Bagi Excel, `"Budi"` dan `"Budi "` (dengan spasi di belakang) adalah dua teks berbeda. Akibatnya `COUNTIF`, `VLOOKUP`, atau `XLOOKUP` bisa tidak menemukan data yang jelas-jelas ada.

Spasi dan enter tidak kelihatan di sel, jadi rapikan dulu datanya sebelum dihitung atau dicari.

**TRIM dan CLEAN**

`TRIM` membuang spasi di depan dan di belakang teks, lalu memangkas spasi ganda di tengah menjadi satu spasi.

`CLEAN` membuang karakter tak terlihat, terutama enter (pindah baris) yang ikut saat teks ditempel dari mesin, email, atau web. Biasanya dipakai berdua: `TRIM(CLEAN(...))`.

**PROPER, UPPER, LOWER**

`PROPER` membuat huruf pertama tiap kata besar dan sisanya kecil: cocok untuk nama orang. `UPPER` membuat semua huruf besar: cocok untuk kode. `LOWER` membuat semua huruf kecil: cocok untuk alamat email.

Fungsi huruf bisa membungkus `TRIM`, jadi satu rumus merapikan spasi dan huruf sekaligus. Kerjakan dari dalam ke luar: spasi dulu, baru huruf.

Setelah rapi, kalau mau mengganti data asli, salin kolom hasil lalu Paste Values ([[Ctrl+Shift+V]] atau Paste → Values) di atas data asli.

**Sintaks:** `=PROPER(TRIM(CLEAN(text)))`

- `text`: Sel teks yang mau dirapikan, misalnya nama dari data mentah.
- `CLEAN`: Membuang enter dan karakter tak terlihat.
- `TRIM`: Membuang spasi di ujung dan memangkas spasi ganda di tengah.
- `PROPER`: Huruf awal tiap kata besar. Ganti dengan `UPPER` atau `LOWER` sesuai kebutuhan.

**Contoh:**

- *Spasi berlebih di nama pemasok* — tabel: Nama Pemasok / "  PT   Baja   Utama "
  - Rumus: `=TRIM(A2)` → `PT Baja Utama`.
  - Dua spasi di depan dan satu di belakang dibuang, tiga spasi di antara kata dipangkas jadi satu.
- *Nama pelanggan yang hurufnya campur aduk* — tabel: Nama Pelanggan / " toko SUMBER   rejeki"
  - Rumus: `=PROPER(TRIM(A2))` → `Toko Sumber Rejeki`.
  - `TRIM` merapikan spasinya dulu, lalu `PROPER` membuat huruf awal tiap kata besar dan sisanya kecil.
- *Alamat yang terpotong enter* — tabel: Alamat Gudang / "Jl. Industri 5 \nBlok C"
  - Rumus: `=TRIM(CLEAN(A2))` → `Jl. Industri 5 Blok C`.
  - Ada enter setelah `Industri 5 ` sehingga sel tampil dua baris. `CLEAN` membuang enter-nya, `TRIM` memastikan tidak ada spasi ganda.

**Kesalahan umum:**

- Mengira data sudah rapi karena spasinya tidak kelihatan; cek dengan `LEN` kalau curiga.
- Memakai `TRIM` saja untuk teks hasil tempel, padahal enter-nya hanya hilang dengan `CLEAN`.
- Menghapus kolom data asli padahal kolom hasil masih berupa rumus yang merujuknya; Paste Values dulu.
- Memakai `PROPER` untuk kode, sehingga `AB-12X` menjadi `Ab-12X`.

**Shortcut:**

- Ctrl+D: Salin rumus dari sel atas ke seluruh pilihan di bawahnya.
- Ctrl+Shift+V: Paste Values di Excel versi baru; kalau tidak ada, pakai Home → Paste → Values.

### LEFT, MID, RIGHT, FIND, LEN: potong teks (`potong-teks`)

Kode batch, nomor faktur, dan lokasi rak sering berisi beberapa informasi sekaligus. `LEFT`, `MID`, dan `RIGHT` mengambil potongannya; `FIND` dan `LEN` membantu menentukan posisi dan panjangnya.

**Ambil dari kiri, tengah, atau kanan**

`LEFT(text, n)` mengambil n karakter pertama, `RIGHT(text, n)` mengambil n karakter terakhir, `MID(text, mulai, n)` mengambil n karakter mulai dari posisi tertentu.

Hasil ketiganya selalu teks. Angka nol di depan (`0087`) tetap ada; kalau perlu dihitung sebagai angka, bungkus dengan `VALUE`.

**FIND untuk panjang yang berubah**

Kalau bagian yang diambil panjangnya beda-beda, jangan menulis angka tetap. Pakai `FIND` untuk mencari posisi pemisahnya (tanda `-`, `/`, atau spasi), lalu pakai posisi itu.

Bagian sebelum pemisah: `LEFT(text, FIND("-", text) - 1)`. Bagian sesudah pemisah mulai di posisi `FIND(...) + 1`.

`FIND` membedakan huruf besar dan kecil. Kalau pemisahnya tidak ada, hasilnya `#VALUE!`.

**LEN menghitung panjang**

`LEN` menghitung semua karakter, termasuk spasi. Dipakai untuk menghitung sisa karakter: panjang total dikurangi bagian yang sudah diambil.

**Sintaks:** `=MID(text, start_num, num_chars)`

- `text`: Sel teks yang mau dipotong.
- `start_num`: Posisi karakter pertama yang diambil (karakter pertama = 1). Sering dari `FIND(...) + 1`.
- `num_chars`: Berapa karakter yang diambil. Untuk `LEFT` dan `RIGHT`, ini argumen kedua.

**Contoh:**

- *Empat digit terakhir nomor faktur* — tabel: Nomor Faktur / "INV-2025-0087"
  - Rumus: `=RIGHT(A2,4)` → `0087` (teks).
  - `RIGHT` mengambil 4 karakter dari ujung kanan. Nol di depan tetap ada karena hasilnya teks.
- *Nama gudang sebelum tanda /* — tabel: Lokasi Rak / "GDG/RAK-04" / "GUDANGB/RAK-11"
  - Rumus: `=LEFT(A2,FIND("/",A2)-1)` → `GDG`.
  - Tanda `/` ada di posisi 4, jadi `LEFT` mengambil 3 karakter. Disalin ke baris 3, `/` ada di posisi 8 dan hasilnya `GUDANGB`: rumus yang sama tetap benar.
- *Nomor part di tengah kode* — tabel: Kode Part / "BRG-017-X"
  - Rumus: `=MID(A2,FIND("-",A2)+1,3)` → `017`.
  - Tanda `-` pertama di posisi 4, jadi `MID` mulai di posisi 5 dan mengambil 3 karakter.
- *Spasi tersembunyi ketahuan dari panjangnya* — tabel: Nomor Seri / "SN 4471 "
  - Rumus: `=LEN(A2)` → 8.
  - Yang terlihat hanya 7 karakter (`SN 4471`), tapi ada satu spasi di belakang. `TRIM` dulu sebelum dipotong.

**Kesalahan umum:**

- Menulis jumlah karakter tetap (misalnya `LEFT(A2,3)`) padahal panjang bagian depannya beda-beda.
- Lupa `-1` setelah `FIND`, sehingga tanda pemisahnya ikut terambil.
- Mengira hasil `MID` adalah angka, lalu heran kenapa tidak bisa dijumlah; hasilnya teks.
- Memotong teks yang masih punya spasi di depan, sehingga posisinya bergeser satu.

**Shortcut:**

- F2: Masuk ke mode edit sel untuk mengecek posisi karakter.
- Ctrl+E: Flash Fill: contohkan satu hasil, Excel menebak sisanya (hasilnya nilai, bukan rumus).

### DATE, TEXT, EDATE: hitung dengan tanggal (`fungsi-tanggal`)

Tanggal di Excel sebenarnya angka hari (nomor seri), jadi bisa disusun, dipecah, ditambah, dan dikurangkan. `DATE` menyusun tanggal, `YEAR`/`MONTH`/`DAY` memecahnya, `TEXT` memformatnya jadi teks, `EDATE` menambah bulan.

**Tanggal adalah angka**

1 Januari 1900 adalah angka 1, dan setiap hari bertambah satu. 14 Juli 2025 adalah 45852. Format tanggal hanya mengatur tampilannya.

Karena itu, dua tanggal yang dikurangkan langsung memberi jumlah hari di antaranya. Kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General.

**Menyusun dan memecah**

`DATE(tahun, bulan, tanggal)` menyusun tanggal dari tiga angka, misalnya dari kolom hasil ekspor mesin yang terpisah.

`YEAR`, `MONTH`, dan `DAY` mengambil satu bagian tanggal sebagai angka biasa: berguna untuk mengelompokkan data per bulan atau per tahun.

**TEXT dan EDATE**

`TEXT(tanggal, "dd-mm-yyyy")` menulis tanggal sebagai teks dengan format pilihanmu. Hasilnya teks: bagus untuk label, tapi tidak bisa dihitung lagi.

`EDATE(tanggal, bulan)` menambah sejumlah bulan. Lebih tepat daripada menambah 30 hari, karena panjang bulan berbeda-beda: 31 Agustus ditambah 6 bulan menjadi 28 Februari.

Untuk selisih dalam bulan atau tahun penuh, Excel 2021 punya `DATEDIF(awal, akhir, "m")`; fungsi ini tidak muncul di daftar saran, jadi ketik lengkap.

**Sintaks:** `=EDATE(start_date, months)`

- `start_date`: Tanggal awal, misalnya hasil `DATE` atau sel berformat tanggal.
- `months`: Jumlah bulan yang ditambahkan; angka negatif untuk mundur.

**Contoh:**

- *Tiga kolom angka jadi satu tanggal* — tabel: Thn | Bln | Hari / 2025 | 7 | 14
  - Rumus: `=DATE(A2,B2,C2)` → 14 Juli 2025 (nomor seri 45852).
  - Urutan argumennya tahun, bulan, tanggal. Kalau yang tampil 45852, ubah ke format tanggal dengan [[Ctrl+Shift+3]] atau Short Date di Home > Number Format.
- *Nomor bulan dari tanggal servis* — tabel: Tanggal Servis / "3 Feb 2025"
  - Rumus: `=MONTH(A2)` → 2.
  - Sel `A2` berisi tanggal (bukan teks) 3 Februari 2025. `MONTH` memberi angka 1–12; `YEAR(A2)` akan memberi 2025.
- *Akhir kontrak enam bulan* — tabel: Mulai Kontrak | Durasi (Bulan) / "31 Agu 2025" | 6
  - Rumus: `=EDATE(A2,B2)` → 28 Februari 2026.
  - Sel `A2` berisi tanggal, bukan teks. Februari 2026 tidak punya tanggal 31, jadi `EDATE` memberi tanggal terakhirnya. Kalau dihitung `A2+6*30`, hasilnya 27 Februari: meleset sehari.
- *Lama barang di gudang* — tabel: Tanggal Masuk | Tanggal Keluar / "10 Mar 2025" | "2 Apr 2025"
  - Rumus: `=B2-A2` → 23 (hari).
  - Kedua sel berisi tanggal, bukan teks. Sisa Maret dari tanggal 10 adalah 21 hari, ditambah 2 hari di April. Ubah format sel hasil ke General kalau tampil sebagai tanggal.

**Kesalahan umum:**

- Mengetik tanggal sebagai teks (rata kiri di sel), sehingga tidak bisa dihitung.
- Menambah umur simpan dengan `*30`, padahal panjang bulan berbeda; pakai `EDATE`.
- Memakai hasil `TEXT` untuk dihitung lagi, padahal hasilnya teks.
- Urutan argumen `DATE` tertukar menjadi tanggal, bulan, tahun.

**Shortcut:**

- Ctrl+Shift+3: Format sel sebagai tanggal.
- Ctrl+;: Ketik tanggal hari ini sebagai nilai tetap.

### COUNTIF dan Remove Duplicates: urus data dobel (`hapus-duplikat`)

Data gabungan dari beberapa sumber sering punya baris yang tertempel dua kali. `COUNTIF` menandai mana yang dobel, Data → Remove Duplicates menghapusnya dan menyisakan kemunculan pertama.

**Tandai dulu dengan COUNTIF**

`COUNTIF($A$2:$A$50, A2)` menghitung berapa kali isi `A2` muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel.

Range dikunci dengan `$` supaya tidak bergeser saat disalin; kriterianya tidak dikunci supaya ikut turun. Bisa dibungkus `IF` untuk label: `IF(COUNTIF(...)>1, "Dobel", "Unik")`.

**Remove Duplicates**

Klik satu sel di data → Data → Remove Duplicates. Centang My data has headers, lalu centang kolom yang dibandingkan. Baris dianggap dobel kalau semua kolom yang dicentang isinya sama.

Excel menyisakan baris yang muncul pertama dan menghapus sisanya, lalu memberi tahu berapa baris dihapus. Perbandingannya tidak membedakan huruf besar dan kecil.

Remove Duplicates mengubah data secara permanen. Kerjakan di salinan, atau pastikan bisa dibatalkan dengan [[Ctrl+Z]].

**Rapikan dulu, baru hapus**

`"AB-01"` dan `"AB-01 "` tidak dianggap sama. Jalankan `TRIM` dulu (lalu Paste Values) sebelum Remove Duplicates, supaya duplikat yang beda spasi ikut terhapus.

**Sintaks:** `=COUNTIF(range, criteria)`

- `range`: Seluruh kolom yang dicek, dikunci dengan `$`.
- `criteria`: Sel di baris yang sama, tanpa `$`.

**Contoh:**

- *Berapa kali nomor faktur muncul* — tabel: No Faktur | Pemasok / "F-101" | "CV Andalan" / "F-102" | "PT Sinar" / "F-101" | "CV Andalan"
  - Rumus: `=COUNTIF($A$2:$A$4,A2)` → 2.
  - F-101 muncul di baris 2 dan 4. Disalin ke bawah, baris 3 memberi 1 (unik) dan baris 4 memberi 2.
- *Label dobel atau unik* — tabel: No Faktur | Pemasok / "F-101" | "CV Andalan" / "F-102" | "PT Sinar" / "F-101" | "CV Andalan"
  - Rumus: `=IF(COUNTIF($A$2:$A$4,A3)>1,"Dobel","Unik")` → `Unik`.
  - F-102 di `A3` hanya muncul sekali. Untuk `A2` dan `A4`, hasilnya `Dobel`.
- *Sisa baris setelah Remove Duplicates* — tabel: No Faktur | Pemasok / "F-101" | "CV Andalan" / "F-102" | "PT Sinar"
  - Rumus: `=COUNTA(A2:A3)` → 2.
  - Tabel di atas sudah lewat Remove Duplicates: baris F-101 yang kedua hilang, yang pertama tetap. Excel melapor 1 duplikat dihapus, 2 nilai unik tersisa.

**Kesalahan umum:**

- Menjalankan Remove Duplicates di data asli lalu menyimpan, sehingga data asli hilang.
- Hanya mencentang satu kolom, sehingga baris yang kodenya sama tapi isinya beda ikut terhapus.
- Lupa merapikan spasi dulu, sehingga duplikat yang beda spasi tidak terhapus.
- Range `COUNTIF` tidak dikunci, sehingga baris bawah hanya menghitung sebagian data.

**Shortcut:**

- F4: Kunci range `COUNTIF` dengan `$`.
- Ctrl+Z: Batalkan Remove Duplicates kalau hasilnya tidak sesuai.

### Power Query dasar: rapikan data lewat menu (`power-query-dasar`)

Power Query merapikan data tanpa rumus: setiap klik (Trim, `UPPERCASE`, Remove Duplicates) dicatat sebagai langkah. Data baru datang? Cukup Refresh, semua langkah diulang otomatis.

**Masuk ke Power Query**

Klik satu sel di data → Data → From Table/Range. Excel menjadikan data itu Excel Table (centang My table has headers), lalu membuka Power Query Editor.

Di Power Query Editor, data asli tidak berubah. Semua perubahan dicatat di panel Applied Steps di sebelah kanan.

**Langkah merapikan**

Klik kanan judul kolom → Transform → Trim (buang spasi di ujung), Clean (buang enter), `UPPERCASE`, lowercase, atau Capitalize Each Word.

Trim di Power Query hanya membuang spasi di ujung teks. Spasi ganda di tengah tetap ada, berbeda dengan `TRIM` di sheet.

Pilih semua kolom ([[Ctrl+A]]) → Home → Remove Rows → Remove Duplicates untuk membuang baris dobel. Power Query membandingkan huruf besar-kecil, jadi rapikan hurufnya dulu.

**Memuat hasil dan Refresh**

Home → Close & Load To… → Table → Existing worksheet → klik sel tujuan → OK. Hasilnya Excel Table baru yang terhubung ke query.

Setiap langkah tersimpan sebagai rumus M, misalnya `Text.Trim` untuk Trim dan `Table.Distinct` untuk Remove Duplicates. Rumusnya terlihat di formula bar Power Query Editor (View → Formula Bar).

Kalau data asli berubah, Data → Refresh All ([[Ctrl+Alt+F5]]) menjalankan ulang semua langkah.

**Sintaks:** `= Table.TransformColumns(Source, {{"Kolom", Text.Trim, type text}})`

- `Source`: Langkah sebelumnya di Applied Steps.
- `"Kolom"`: Nama kolom yang diubah.
- `Text.Trim`: Fungsi yang dijalankan: `Text.Trim`, `Text.Upper`, atau `Text.Proper`.

**Contoh:**

- *Langkah Trim pada kode alat* — tabel: Kode Alat | Nama Alat / " ka-07" | "kunci pas 12" / "KA-09 " | "OBENG PLUS"
  - Rumus: `= Table.TransformColumns(Source,{{"Kode Alat", Text.Trim, type text}})` → `ka-07` dan `KA-09` tanpa spasi di ujung.
  - Ini rumus yang ditulis Power Query saat kamu klik kanan Kode Alat → Transform → Trim. Langkah `UPPERCASE` berikutnya menulis `Text.Upper`.
- *Huruf awal besar pada nama alat* — tabel: Kode Alat | Nama Alat / "KA-07" | "kunci pas 12" / "KA-09" | "OBENG PLUS"
  - Rumus: `= Table.TransformColumns(#"Uppercased Text",{{"Nama Alat", Text.Proper, type text}})` → `Kunci Pas 12` dan `Obeng Plus`.
  - Capitalize Each Word menulis `Text.Proper`. Langkah sebelumnya (Uppercased Text) menjadi masukannya.
- *Buang baris dobel* — tabel: Kode Alat | Nama Alat / "KA-07" | "Kunci Pas 12" / "KA-09" | "Obeng Plus" / "KA-07" | "Kunci Pas 12"
  - Rumus: `= Table.Distinct(#"Capitalized Each Word")` → Dua baris: KA-07 dan KA-09.
  - Remove Duplicates menulis `Table.Distinct`. Baris KA-07 kedua sama persis setelah dirapikan, jadi dibuang; yang pertama tetap.

**Kesalahan umum:**

- Mengira Trim di Power Query sama dengan `TRIM` di sheet; spasi ganda di tengah tidak dipangkas.
- Remove Duplicates sebelum merapikan huruf dan spasi, sehingga duplikat yang beda tulisan tidak terbuang.
- Memilih Close & Load biasa, sehingga hasilnya masuk ke sheet baru, bukan ke sel yang diminta.
- Mengedit isi tabel hasil secara manual; perubahan itu hilang saat Refresh.

**Shortcut:**

- Ctrl+A: Di Power Query Editor: pilih semua kolom sebelum Remove Duplicates.
- Ctrl+Alt+F5: Refresh All: jalankan ulang semua query.

## Teks sistem baru

- Alasan `leftover_value`: "Sel {ref} seharusnya kosong: masih ada baris dobel yang belum terhapus."
- Alasan `no_query`: "Hasil di {ref} belum dari Power Query: file ini belum punya query. Buat lewat Data → From Table/Range, lalu muat hasilnya dengan Close & Load To."
- Alasan `missing_query_step`: "Query Power Query untuk hasil di {ref} belum punya langkah {function}."
- Baris akhir konten (Results, Level Path, panel level): "Level 5 complete — Level 6 is coming soon" (otomatis dari level terakhir yang ada di registry).
