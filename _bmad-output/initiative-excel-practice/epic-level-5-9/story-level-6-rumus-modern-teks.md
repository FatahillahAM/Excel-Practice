# Level 6 "Rumus modern" — teks untuk review

Tiket 6.3. Semua teks yang dibaca user: Instructions (contoh seed 7, skenario `minuman-segar-abadi`), soal, hint, Tips, kartu Materi, dan halaman pelajaran. Istilah Excel di hint, Tips, Materi dan pelajaran memakai markup backtick (`` `UNIQUE` ``) dan kunci `[[Enter]]`. Angka baris, rentang spill, mesin/shift/batas di soal berubah per seed; soal spill hanya menyebut sel pertama (ujung spill akan membocorkan jumlahnya).

## Level

- Nama: Rumus modern · jatah hint 2 · fungsi: UNIQUE, FILTER, SORT, SORTBY, LET, SEQUENCE, COUNTA
- Terbuka setelah Test Level 5 lulus. Setelah Test Level 6 lulus: "Level 6 complete — Level 7 is coming soon". Level 7–9 tetap Under Construction.

## Skenario (bank, 10)

- **Log Batch PT Segar Abadi** (`minuman-segar-abadi`): PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah.
- **Rekap Jahit CV Benang Emas** (`garmen-benang-emas`): CV Benang Emas menjahit seragam kerja. Admin produksi ingin rekap per mesin jahit dan per produk tanpa menyalin dan menyaring data secara manual.
- **Log Mixing PT Pakan Subur** (`pakan-ternak-subur`): PT Pakan Subur mencampur pakan ternak. Kepala shift ingin daftar batch per mixer dan per shift yang tersusun sendiri dari log mixing.
- **Log Injeksi PT Sinar Jaya Plastik** (`plastik-sinar-jaya`): PT Sinar Jaya Plastik mencetak wadah plastik dengan mesin injeksi. Supervisor ingin tahu mesin mana yang cacatnya tinggi tanpa membuat filter berulang-ulang.
- **Log Oven CV Mentari Pagi** (`roti-mentari-pagi`): CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi ingin daftar oven, produk, dan batch terbesar yang terisi otomatis dari log oven.
- **Log Machining PT Presisi Motor** (`komponen-motor-presisi`): PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin laporan per mesin CNC yang langsung terurut dari log machining.
- **Log Kemas PT Sehat Sentosa Farma** (`farmasi-sehat-sentosa`): PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC ingin daftar batch yang cacatnya di atas batas, langsung dari log mesin kemas.
- **Log Tungku CV Tanah Liat Indah** (`keramik-tanah-liat`): CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik ingin ringkasan per tungku dan per produk yang tidak perlu disusun ulang tiap minggu.
- **Log Mesin Potong PT Lembar Nusantara** (`kertas-lembar-nusantara`): PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin daftar batch per mesin dan per shift yang tersaring dan terurut sendiri.
- **Log Perakitan PT Cahaya Terang** (`elektronik-cahaya-terang`): PT Cahaya Terang merakit lampu LED. Supervisor lini ingin daftar batch dan mesin yang selalu terbaru tanpa menyaring dan mengurutkan ulang secara manual.

## L06-P1

**Judul (B2):** Level 6 · Practice 1 — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F15). Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Mesin Unik", J1 "Produk Unik", L1 "Pasangan Mesin", M1 "Pasangan Produk", O1 "Jumlah Produk Unik"

### Soal 1 (25 poin, H2:H5)

Di H2, tulis satu rumus UNIQUE yang menampilkan daftar "Mesin" tanpa dobel. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di H2; hasilnya tumpah (spill) sendiri.

Hint:
1. Isi `UNIQUE` cukup satu hal: range kolom mesin dari baris data pertama sampai terakhir.
2. Sel di bawah `H2` harus kosong supaya hasilnya bisa tumpah; jangan salin rumusnya ke bawah.

Tip: **`UNIQUE`: daftar tanpa dobel yang ikut berubah** — `UNIQUE` mengambil tiap nilai sekali saja, sesuai urutan kemunculan pertamanya. Kalau log ditambah mesin baru di dalam range-nya, daftarnya langsung bertambah tanpa Remove Duplicates ulang.

### Soal 2 (25 poin, J2:J5)

Di J2, tulis satu rumus UNIQUE yang menampilkan daftar "Produk" tanpa dobel. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di J2; hasilnya tumpah (spill) sendiri.

Hint:
1. Bentuknya sama dengan soal 1, hanya kolomnya yang lain.
2. Urutan hasil `UNIQUE` mengikuti kemunculan pertama di data, jadi tidak perlu diurutkan.

Tip: **Mengedit rumus spill: cukup sel pertamanya** — Sel hasil spill selain sel pertama tampil abu-abu di formula bar dan tidak bisa diedit sendiri. Klik sel pertamanya untuk mengubah rumus; tekan Delete di sel itu untuk menghapus seluruh hasil. (shortcut: Delete)

### Soal 3 (25 poin, L2:M12)

Di L2, tulis satu rumus UNIQUE yang menampilkan pasangan "Mesin" dan "Produk" yang berbeda (dua kolom sekaligus). Data produksi ada di baris 2 sampai 15. Cukup satu rumus di L2; hasilnya tumpah (spill) sendiri.

Hint:
1. Range-nya dua kolom yang bersebelahan: mesin dan produk.
2. `UNIQUE` dengan range dua kolom membuang baris yang mesin dan produknya sama persis.

Tip: **`UNIQUE` beberapa kolom: kombinasi yang unik** — Kalau range-nya dua kolom atau lebih, `UNIQUE` membandingkan seluruh baris. Satu mesin boleh muncul beberapa kali asal pasangannya berbeda.

### Soal 4 (25 poin, O2)

Di O2, hitung ada berapa "Produk" yang berbeda dengan COUNTA dan UNIQUE. Data produksi ada di baris 2 sampai 15. Hasilnya satu angka.

Hint:
1. Hitung isi hasil soal 2, tapi dalam satu rumus tanpa merujuk `J2`.
2. `UNIQUE` di dalam, `COUNTA` di luar.

Tip: **`COUNTA` + `UNIQUE`: berapa yang berbeda** — `COUNTA` menghitung sel yang berisi. Bungkus hasil `UNIQUE` dengannya untuk tahu ada berapa nilai berbeda, tanpa menampilkan daftarnya.

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L06-P1

- **`UNIQUE`: daftar tanpa dobel** (pelajaran `unique`)
  - Konsep: `UNIQUE` menampilkan tiap nilai sekali saja, sesuai urutan kemunculan pertamanya. Hasilnya tumpah (spill) ke bawah dari satu sel.
  - Contoh: `=UNIQUE(D2:D20)` — nama pemasok di `D2:D20` tanpa dobel, mulai dari sel rumusnya.
  - Langkah: Klik sel kosong yang di bawahnya juga kosong. / Ketik `=UNIQUE(` → blok kolomnya → `)` → [[Enter]]. / Jangan salin ke bawah: hasilnya tumpah sendiri.
  - Shortcut: Enter
- **`UNIQUE` dua kolom** (pelajaran `unique`)
  - Konsep: Kalau range-nya dua kolom, yang dibandingkan seluruh baris: satu nilai boleh muncul lagi asal pasangannya berbeda.
  - Contoh: `=UNIQUE(F2:G30)` — pasangan gudang dan rak di `F2:G30` yang berbeda.
  - Langkah: Blok dua kolom yang bersebelahan sekaligus. / Hasilnya dua kolom, jadi kedua kolom di sebelah kanan sel rumus juga harus kosong.
- **`COUNTA(UNIQUE(...))`: berapa yang berbeda** (pelajaran `unique`)
  - Konsep: `COUNTA` menghitung sel yang berisi. Membungkus `UNIQUE` dengannya memberi jumlah nilai berbeda dalam satu angka.
  - Contoh: `=COUNTA(UNIQUE(D2:D20))` — ada berapa pemasok berbeda di `D2:D20`.
  - Langkah: Tulis `UNIQUE` dulu dan cek hasilnya. / Klik formula bar → bungkus dengan `COUNTA(` … `)` → [[Enter]].
  - Shortcut: Enter

## L06-P2

**Judul (B2):** Level 6 · Practice 2 — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F15); syarat penyaringan ada di Q2:Q6. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Batch Mesin", J1 "Batch Mesin dan Shift", L1 "Batch Dua Produk", N1 "Batch Cacat Tinggi"

**Sel syarat:** P2 "Mesin Dipilih" → Q2 (contoh: Filler A); P3 "Shift Dipilih" → Q3 (contoh: Malam); P4 "Produk 1" → Q4 (contoh: Susu Coklat 200 ml); P5 "Produk 2" → Q5 (contoh: Kopi Susu 200 ml); P6 "Batas Cacat" → Q6 (contoh: 154)

### Soal 1 (25 poin, H2:H7)

Di H2, tulis satu rumus FILTER yang menampilkan "Kode Batch" semua batch dari mesin di sel Q2. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di H2; hasilnya tumpah (spill) sendiri.

Hint:
1. Argumen pertama range yang ditampilkan, argumen kedua syarat berupa perbandingan kolom mesin dengan satu sel.
2. Rujuk sel `Q2` di syaratnya, jangan ketik nama mesinnya.

Tip: **`FILTER`: syarat dari sel, bukan diketik** — Rujuk sel syaratnya di rumus, jangan ketik isinya. Ganti isi sel syarat, hasil `FILTER` ikut berubah. Range yang ditampilkan dan range syarat harus sama panjang.

### Soal 2 (25 poin, J2:J3)

Di J2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch dari mesin di Q2 yang juga dikerjakan pada shift di Q3. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di J2; hasilnya tumpah (spill) sendiri.

Hint:
1. Dua syarat yang harus benar dua-duanya: syarat mesin dan syarat shift.
2. Tulis tiap syarat dalam kurung, lalu kalikan keduanya dengan `*`.

Tip: **Dua syarat sekaligus: kalikan dengan `*`** — Tiap syarat menghasilkan `TRUE` atau `FALSE` per baris. Dikalikan, hasilnya 1 hanya kalau keduanya benar. Bungkus tiap syarat dengan kurung sendiri.

### Soal 3 (25 poin, L2:L9)

Di L2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch yang "Produk"-nya sama dengan Q4 atau Q5. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di L2; hasilnya tumpah (spill) sendiri.

Hint:
1. Cukup salah satu syarat yang benar: produk sama dengan sel pertama, atau sama dengan sel kedua.
2. Kedua syarat dalam kurung masing-masing, lalu dijumlah dengan `+`.

Tip: **Salah satu syarat: jumlahkan dengan `+`** — Dua syarat yang dijumlah memberi angka lebih dari 0 kalau salah satunya benar, dan `FILTER` menganggap angka selain 0 sebagai lolos. Kurung tiap syarat supaya urutan hitungnya benar.

### Soal 4 (25 poin, N2)

Di N2, tulis satu rumus FILTER yang menampilkan "Kode Batch" batch dari mesin di Q2 dengan "Cacat" lebih dari Q6; kalau tidak ada, tampilkan teks Tidak ada. Data produksi ada di baris 2 sampai 15. Kalau tidak ada yang cocok, hasilnya cukup satu sel.

Hint:
1. Syaratnya dua dan harus benar dua-duanya, seperti soal 2, tapi kolom kedua dibandingkan dengan lebih besar.
2. Isi argumen ketiga `FILTER` dengan teks pesannya dalam tanda kutip.

Tip: **Argumen ketiga `FILTER`: kalau tidak ada yang cocok** — Tanpa argumen ketiga, `FILTER` yang tidak menemukan apa-apa menampilkan `#CALC!`. Isi argumen ketiga dengan teks dalam tanda kutip supaya yang tampil pesan yang jelas.

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L06-P2

- **`FILTER` dengan satu syarat dari sel** (pelajaran `filter`)
  - Konsep: `FILTER(array, include)` menampilkan baris yang syaratnya benar. Syarat yang merujuk sel membuat hasilnya ikut berubah saat isi sel itu diganti.
  - Contoh: `=FILTER(A2:A40,E2:E40=K1)` — kode part di kolom A yang gudangnya sama dengan isi `K1`.
  - Langkah: Ketik `=FILTER(` → blok kolom yang ditampilkan → `,`. / Blok kolom syarat → ketik `=` → klik sel syarat → `)` → [[Enter]].
  - Shortcut: Enter
- **Dua syarat: `*` untuk dan, `+` untuk atau** (pelajaran `filter`)
  - Konsep: Kurung tiap syarat. Dikalikan `*`: baris lolos kalau kedua syarat benar. Dijumlah `+`: baris lolos kalau salah satu benar.
  - Contoh: `=FILTER(A2:A40,(E2:E40=K1)*(G2:G40>K2))` — part di gudang `K1` yang stoknya lebih dari `K2`.
  - Langkah: Tulis syarat pertama dalam kurung. / Ketik `*` atau `+`, lalu syarat kedua dalam kurung. / Pastikan semua range sama panjang.
- **Argumen if_empty: pesan kalau kosong** (pelajaran `filter`)
  - Konsep: Kalau tidak ada baris yang cocok, `FILTER` menampilkan `#CALC!`. Argumen ketiga mengganti error itu dengan teks yang kamu tentukan.
  - Contoh: `=FILTER(A2:A40,G2:G40<K3,"Stok aman")` — part dengan stok di bawah `K3`; kalau tidak ada, tampil `Stok aman`.
  - Langkah: Setelah syarat, ketik `,` lalu teks pesannya dalam tanda kutip. / Uji dengan mengganti isi sel syarat sampai tidak ada yang cocok.

## L06-P3

**Judul (B2):** Level 6 · Practice 3 — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F15); mesin dan shift yang dipilih ada di U2 dan U3. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Urut Jumlah", J1 "Urut Mesin", L1 "Jumlah Mesin Dipilih", N1 "Batch Shift Dipilih"

**Sel syarat:** T2 "Mesin Dipilih" → U2 (contoh: Filler A); T3 "Shift Dipilih" → U3 (contoh: Malam)

### Soal 1 (25 poin, H2:H15)

Di H2, tulis satu rumus SORTBY yang menampilkan "Kode Batch" semua batch, diurutkan dari "Jumlah" terbesar. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di H2; hasilnya tumpah (spill) sendiri.

Hint:
1. Yang ditampilkan kolom kode, patokannya kolom jumlah yang sama panjang.
2. Arah urutan dari besar ke kecil ditulis -1 setelah range patokannya.

Tip: **`SORTBY`: urutkan menurut kolom yang tidak ditampilkan** — `SORTBY` mengurutkan satu range menurut range lain yang sama panjang. Angka -1 berarti dari besar ke kecil, 1 dari kecil ke besar. Data aslinya tidak ikut berubah.

### Soal 2 (25 poin, J2:J15)

Di J2, tulis satu rumus SORTBY yang menampilkan "Kode Batch" semua batch, diurutkan menurut "Mesin" A ke Z, lalu "Jumlah" terbesar untuk mesin yang sama. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di J2; hasilnya tumpah (spill) sendiri.

Hint:
1. Patokan pertama kolom mesin dengan arah 1, patokan kedua kolom jumlah.
2. Setiap patokan diikuti arahnya sendiri: 1 naik, -1 turun.

Tip: **Urutan bertingkat: pasangan patokan berikutnya** — Tambahkan pasangan patokan dan arah lagi di `SORTBY`. Patokan kedua hanya dipakai untuk baris yang patokan pertamanya sama, seperti Sort dengan Add Level.

### Soal 3 (25 poin, L2:L7)

Di L2, tampilkan "Jumlah" semua batch dari mesin di U2, dari yang terbesar. Pakai SORT dan FILTER. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di L2; hasilnya tumpah (spill) sendiri.

Hint:
1. Saring dulu kolom jumlah dengan syarat mesin, baru urutkan hasilnya.
2. Hasilnya satu kolom, jadi argumen kedua `SORT` boleh kosong; arah -1 di argumen ketiga.

Tip: **`SORT` membungkus `FILTER`** — Saring dulu dengan `FILTER`, lalu urutkan hasilnya dengan `SORT`. Argumen kedua `SORT` boleh dikosongkan kalau hasilnya hanya satu kolom, tapi komanya tetap ditulis.

### Soal 4 (25 poin, N2:R6)

Di N2, tampilkan kolom "Kode Batch" sampai "Jumlah" (lima kolom) untuk batch pada shift di U3, diurutkan dari "Jumlah" terbesar. Pakai SORT dan FILTER. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di N2; hasilnya tumpah (spill) sendiri.

Hint:
1. `FILTER` di sini menampilkan lima kolom sekaligus; syaratnya kolom shift.
2. Patokan `SORT` adalah nomor kolom di dalam hasil: jumlah ada di kolom ke-5.

Tip: **`SORT` beberapa kolom: patokannya nomor kolom** — Untuk hasil beberapa kolom, argumen kedua `SORT` adalah nomor kolom di dalam hasil itu, dihitung dari kiri mulai 1. Bukan huruf kolom sheet-nya.

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L06-P3

- **`SORT`: urutkan menurut nomor kolom** (pelajaran `sort-sortby`)
  - Konsep: `SORT(array, sort_index, sort_order)` mengurutkan hasil tanpa mengubah data asli. `sort_index` nomor kolom di dalam `array`, `sort_order` 1 naik atau -1 turun.
  - Contoh: `=SORT(A2:C25,3,-1)` — tabel pengiriman `A2:C25` diurutkan dari kolom ke-3 (berat) terbesar.
  - Langkah: Ketik `=SORT(` → blok tabelnya. / Ketik `,3,-1)` → [[Enter]]: hasilnya tumpah tiga kolom.
  - Shortcut: Enter
- **`SORTBY` dan urutan bertingkat** (pelajaran `sort-sortby`)
  - Konsep: `SORTBY` mengurutkan menurut range lain, jadi kolom patokan tidak harus ikut tampil. Tambah pasangan patokan dan arah untuk urutan bertingkat.
  - Contoh: `=SORTBY(A2:A25,D2:D25,1,C2:C25,-1)` — nomor surat jalan per tujuan A ke Z, lalu berat terbesar di tujuan yang sama.
  - Langkah: Ketik `=SORTBY(` → blok kolom yang ditampilkan. / Tambah `,` patokan pertama `,1`, lalu `,` patokan kedua `,-1` → `)` → [[Enter]].
  - Shortcut: Enter
- **`SORT` membungkus `FILTER`** (pelajaran `sort-sortby`)
  - Konsep: Hasil `FILTER` bisa langsung diurutkan: tulis `FILTER` di dalam `SORT`. Untuk satu kolom, `sort_index` dikosongkan tapi komanya tetap ada.
  - Contoh: `=SORT(FILTER(C2:C25,D2:D25=H1),,-1)` — berat kiriman ke tujuan di `H1`, dari yang terberat.
  - Langkah: Tulis `FILTER`-nya dulu dan cek hasilnya. / Bungkus dengan `SORT(` … `,,-1)` → [[Enter]].
  - Shortcut: Enter

## L06-P4

**Judul (B2):** Level 6 · Practice 4 — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F15); mesin, shift, dan batas persen cacat ada di N2:N4. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Persen Cacat Mesin", I1 "Selisih Jumlah Shift", K1 "Batch Persen Cacat Tinggi"

**Sel syarat:** M2 "Mesin Dipilih" → N2 (contoh: Filler A); M3 "Shift Dipilih" → N3 (contoh: Malam); M4 "Batas Persen Cacat" → N4 (contoh: 0.042)

### Soal 1 (35 poin, H2)

Di H2, hitung persen cacat mesin di N2: total "Cacat" mesin itu dibagi total "Jumlah"-nya. Pakai LET untuk memberi nama kedua total, lalu SUMIFS untuk menghitungnya. Data produksi ada di baris 2 sampai 15. Hasilnya satu angka desimal; format persen boleh, tidak wajib.

Hint:
1. Pasangan pertama di `LET`: nama untuk total cacat dan rumus `SUMIFS`-nya. Pasangan kedua untuk total jumlah.
2. Argumen terakhir `LET` adalah hitungan yang memakai kedua nama itu: nama pertama dibagi nama kedua.

Tip: **`LET`: beri nama hasil antara** — `LET` berisi pasangan nama dan nilai, lalu satu perhitungan terakhir yang memakai nama-nama itu. Rumus panjang jadi mudah dibaca, dan bagian yang dipakai dua kali cukup dihitung sekali.

### Soal 2 (35 poin, I2)

Di I2, hitung selisih "Jumlah" terbesar dan terkecil untuk batch pada shift di N3. Simpan hasil FILTER-nya di satu nama dengan LET, lalu pakai MAX dan MIN. Data produksi ada di baris 2 sampai 15. Hasilnya satu angka.

Hint:
1. Nama di `LET` berisi daftar jumlah batch shift itu, hasil dari `FILTER`.
2. Hitungan terakhirnya `MAX` nama itu dikurangi `MIN` nama itu.

Tip: **`LET` menyimpan hasil `FILTER`** — Simpan hasil `FILTER` di satu nama, lalu pakai nama itu di `MAX` dan `MIN`. Tanpa `LET`, `FILTER` yang sama harus ditulis dua kali.

### Soal 3 (30 poin, K2:K3)

Di K2, tampilkan "Kode Batch" yang persen cacatnya ("Cacat" dibagi "Jumlah" per baris) lebih dari N4. Pakai LET untuk memberi nama hitungan persen per baris, lalu FILTER. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di K2; hasilnya tumpah (spill) sendiri.

Hint:
1. Nilai untuk nama itu adalah kolom cacat dibagi kolom jumlah, ditulis sebagai dua range sekaligus.
2. Hitungan terakhir `LET` adalah `FILTER` kode batch dengan syarat nama itu lebih dari sel batasnya.

Tip: **Nama di `LET` boleh berisi satu kolom hitungan** — Satu nama bisa menyimpan hasil hitung per baris, misalnya kolom cacat dibagi kolom jumlah. Nama itu lalu dipakai sebagai syarat `FILTER`. Nama tidak boleh mirip alamat sel seperti `AB1`.

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L06-P4

- **`LET`: nama, nilai, lalu hitungan** (pelajaran `let`)
  - Konsep: `LET(nama1, nilai1, [nama2, nilai2, …], hitungan)`. Nama dipakai di pasangan berikutnya dan di hitungan terakhir. Nama tidak boleh mirip alamat sel.
  - Contoh: `=LET(jam,C5,tarif,D5,jam*tarif*1.5)` — upah lembur di baris 5: jam dikali tarif dikali 1,5.
  - Langkah: Ketik `=LET(` → nama → `,` → nilainya. / Ulangi pasangan nama dan nilai bila perlu. / Tutup dengan hitungan yang memakai nama-nama itu → `)` → [[Enter]].
  - Shortcut: Enter
- **Rumus panjang dibanding versi `LET`** (pelajaran `let`)
  - Konsep: Bagian yang ditulis dua kali cukup diberi nama sekali. Hasilnya sama, rumusnya lebih pendek dan mudah dicek.
  - Contoh: `=LET(t,SUMIFS(G2:G50,B2:B50,K1),IF(t>5000000,t*0.98,t))` — total pembelian pemasok `K1` dihitung sekali, lalu diberi diskon 2% kalau lebih dari 5 juta.
  - Langkah: Cari bagian rumus yang muncul lebih dari sekali. / Pindahkan bagian itu jadi nilai sebuah nama di `LET`, lalu ganti semua kemunculannya dengan nama itu.
- **Nama yang berisi satu kolom hitungan** (pelajaran `let`)
  - Konsep: Nilai sebuah nama boleh berupa hitungan per baris, misalnya dua range dibagi. Nama itu lalu bisa dipakai sebagai syarat `FILTER`.
  - Contoh: `=LET(sisa,E2:E30-F2:F30,FILTER(A2:A30,sisa<0))` — kode PO yang barang datangnya (`E`) kurang dari pesanan (`F`).
  - Langkah: Tulis hitungan per barisnya sebagai range dikurangi atau dibagi range. / Pakai nama itu di syarat `FILTER` → [[Enter]]: hasilnya tumpah.
  - Shortcut: Enter

## L06-P5

**Judul (B2):** Level 6 · Practice 5 — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F12); shift dan batas cacat ada di O2 dan O3. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Produk Shift Dipilih", J1 "No Urut", L1 "Mesin Cacat Tinggi"

**Sel syarat:** N2 "Shift Dipilih" → O2 (contoh: Pagi); N3 "Batas Cacat" → O3 (contoh: 104)

### Soal 1 (35 poin, H2:H4)

Di H2, tampilkan daftar "Produk" yang dibuat pada shift di O2, tanpa dobel dan urut A ke Z. Pakai SORT, UNIQUE, dan FILTER dalam satu rumus. Data produksi ada di baris 2 sampai 12. Cukup satu rumus di H2; hasilnya tumpah (spill) sendiri.

Hint:
1. Paling dalam `FILTER` kolom produk dengan syarat shift.
2. Bungkus hasilnya dengan `UNIQUE`, lalu bungkus lagi dengan `SORT`.

Tip: **Baca dari dalam ke luar: `FILTER`, `UNIQUE`, lalu `SORT`** — Saring baris yang cocok, buang yang dobel, lalu urutkan. Kalau hasilnya aneh, tulis bagian paling dalam dulu di sel kosong, cek, baru bungkus dengan fungsi berikutnya.

### Soal 2 (30 poin, J2:J12)

Di J2, buat nomor urut 1, 2, 3, dan seterusnya sebanyak baris data, dengan SEQUENCE dan COUNTA supaya ikut bertambah kalau data bertambah. Data produksi ada di baris 2 sampai 12. Cukup satu rumus di J2; hasilnya tumpah (spill) sendiri.

Hint:
1. Argumen pertama `SEQUENCE` adalah jumlah baris yang dibuat.
2. Jangan ketik angkanya: hitung isi kolom kode batch dengan `COUNTA`.

Tip: **`SEQUENCE`: nomor urut yang menyesuaikan** — `SEQUENCE` membuat deret angka 1, 2, 3, dan seterusnya. Isi jumlah barisnya dengan `COUNTA` dari kolom data, supaya nomornya bertambah sendiri saat data bertambah.

### Soal 3 (35 poin, L2:L5)

Di L2, tampilkan daftar "Mesin" yang punya batch dengan "Cacat" lebih dari O3, tanpa dobel dan urut A ke Z. Pakai SORT, UNIQUE, dan FILTER dalam satu rumus. Data produksi ada di baris 2 sampai 12. Cukup satu rumus di L2; hasilnya tumpah (spill) sendiri.

Hint:
1. Bentuknya sama dengan soal 1; yang disaring kolom mesin, syaratnya kolom cacat.
2. Syarat lebih dari memakai tanda `>` dan sel batasnya.

Tip: **Cek rumus gabungan bagian demi bagian** — Di formula bar, blok satu bagian rumus, misalnya isi `FILTER`-nya saja, lalu tekan F9 untuk melihat hasilnya. Tekan Esc sesudahnya supaya rumus tidak berubah jadi nilai. (shortcut: F9, Esc)

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

### Materi L06-P5

- **`SORT(UNIQUE(FILTER(...)))`** (pelajaran `gabung-array-dinamis`)
  - Konsep: Fungsi array dinamis bisa saling membungkus. Baca dari dalam: `FILTER` menyaring, `UNIQUE` membuang dobel, `SORT` mengurutkan.
  - Contoh: `=SORT(UNIQUE(FILTER(D2:D60,B2:B60=K2)))` — nama kurir yang mengirim ke kota di `K2`, sekali saja, urut A ke Z.
  - Langkah: Tulis `FILTER`-nya dulu di sel kosong dan cek. / Klik formula bar → bungkus dengan `UNIQUE(` … `)`. / Bungkus lagi dengan `SORT(` … `)` → [[Enter]].
  - Shortcut: Enter
- **`SEQUENCE`: deret nomor otomatis** (pelajaran `gabung-array-dinamis`)
  - Konsep: `SEQUENCE(rows)` membuat angka 1 sampai `rows` ke bawah. Isi `rows` dengan `COUNTA` supaya panjangnya mengikuti data.
  - Contoh: `=SEQUENCE(COUNTA(B2:B40))` — nomor urut 1, 2, 3, … sebanyak nama karyawan yang terisi di `B2:B40`.
  - Langkah: Klik sel paling atas kolom nomor. / Ketik `=SEQUENCE(COUNTA(` → blok kolom data → `))` → [[Enter]].
  - Shortcut: Enter

## L06-T

**Judul (B2):** Level 6 · Test — Log Batch PT Segar Abadi

**Skenario (B4):** PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah. / Log batch ada di sheet "Data" (A1:F15); mesin dan shift yang dipilih ada di V2 dan V3. Tulis jawabanmu di sel yang disebut tiap soal, lalu klik Finish.

**Judul jawaban (baris 1):** H1 "Daftar Mesin", J1 "Jumlah Produk Unik", L1 "Batch Mesin dan Shift", N1 "Urut Cacat", P1 "Unit Baik Mesin", R1 "Produk Mesin Dipilih"

**Sel syarat:** U2 "Mesin Dipilih" → V2 (contoh: Filler A); U3 "Shift Dipilih" → V3 (contoh: Malam)

### Soal 1 (15 poin, H2:H5)

Di H2, tampilkan daftar "Mesin" tanpa dobel, urut A ke Z, dalam satu rumus. Pakai SORT dan UNIQUE. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di H2; hasilnya tumpah (spill) sendiri.

Hint:
1. Dua fungsi: satu membuang dobel, satu mengurutkan.
2. `UNIQUE` di dalam, `SORT` di luar.

Tip: **`UNIQUE`: daftar tanpa dobel yang ikut berubah** — `UNIQUE` mengambil tiap nilai sekali saja, sesuai urutan kemunculan pertamanya. Kalau log ditambah mesin baru di dalam range-nya, daftarnya langsung bertambah tanpa Remove Duplicates ulang.

### Soal 2 (15 poin, J2)

Di J2, hitung ada berapa "Produk" yang berbeda. Pakai COUNTA dan UNIQUE. Data produksi ada di baris 2 sampai 15. Hasilnya satu angka.

Hint:
1. Buat daftar produk tanpa dobel, lalu hitung isinya.
2. `COUNTA` membungkus `UNIQUE`.

Tip: **`COUNTA` + `UNIQUE`: berapa yang berbeda** — `COUNTA` menghitung sel yang berisi. Bungkus hasil `UNIQUE` dengannya untuk tahu ada berapa nilai berbeda, tanpa menampilkan daftarnya.

### Soal 3 (20 poin, L2:L3)

Di L2, tampilkan "Kode Batch" batch dari mesin di V2 pada shift di V3. Pakai FILTER. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di L2; hasilnya tumpah (spill) sendiri.

Hint:
1. Dua syarat yang harus benar dua-duanya: kalikan keduanya dengan `*`, masing-masing dalam kurung.
2. Syarat pertama membandingkan kolom mesin dengan `V2`, syarat kedua kolom shift dengan `V3`.

Tip: **Dua syarat sekaligus: kalikan dengan `*`** — Tiap syarat menghasilkan `TRUE` atau `FALSE` per baris. Dikalikan, hasilnya 1 hanya kalau keduanya benar. Bungkus tiap syarat dengan kurung sendiri.

### Soal 4 (20 poin, N2:N15)

Di N2, tampilkan "Kode Batch" semua batch, diurutkan dari "Cacat" terbesar. Pakai SORTBY. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di N2; hasilnya tumpah (spill) sendiri.

Hint:
1. Yang ditampilkan kolom kode, patokannya kolom cacat.
2. Dari besar ke kecil berarti arah -1.

Tip: **`SORTBY`: urutkan menurut kolom yang tidak ditampilkan** — `SORTBY` mengurutkan satu range menurut range lain yang sama panjang. Angka -1 berarti dari besar ke kecil, 1 dari kecil ke besar. Data aslinya tidak ikut berubah.

### Soal 5 (15 poin, P2)

Di P2, hitung unit baik mesin di V2: total "Jumlah" dikurangi total "Cacat" mesin itu. Pakai LET untuk memberi nama kedua total, dan SUMIFS. Data produksi ada di baris 2 sampai 15. Hasilnya satu angka.

Hint:
1. Dua pasangan nama dan nilai, masing-masing berisi satu `SUMIFS` dengan syarat mesin.
2. Hitungan terakhir `LET`: nama total jumlah dikurangi nama total cacat.

Tip: **`LET`: beri nama hasil antara** — `LET` berisi pasangan nama dan nilai, lalu satu perhitungan terakhir yang memakai nama-nama itu. Rumus panjang jadi mudah dibaca, dan bagian yang dipakai dua kali cukup dihitung sekali.

### Soal 6 (15 poin, R2:R5)

Di R2, tampilkan daftar "Produk" yang pernah dibuat mesin di V2, tanpa dobel dan urut A ke Z, dalam satu rumus. Pakai SORT, UNIQUE, dan FILTER. Data produksi ada di baris 2 sampai 15. Cukup satu rumus di R2; hasilnya tumpah (spill) sendiri.

Hint:
1. Saring produk dengan syarat mesin, buang yang dobel, lalu urutkan.
2. Urutan bungkusnya dari dalam: `FILTER`, `UNIQUE`, `SORT`.

Tip: **Baca dari dalam ke luar: `FILTER`, `UNIQUE`, lalu `SORT`** — Saring baris yang cocok, buang yang dobel, lalu urutkan. Kalau hasilnya aneh, tulis bagian paling dalam dulu di sel kosong, cek, baru bungkus dengan fungsi berikutnya.

**Baris Finish:** Kalau sudah selesai, klik Finish. File tidak perlu disimpan dulu: Finish mengirim salinannya.

## Halaman pelajaran (menu Materi)

### UNIQUE: daftar tanpa dobel (`unique`)

`UNIQUE` membuat daftar nilai yang berbeda dari satu kolom atau beberapa kolom, langsung dari rumus. Daftarnya ikut berubah saat data berubah, tidak seperti Remove Duplicates yang harus diulang.

**Satu rumus, banyak sel (spill)**

- `UNIQUE` termasuk fungsi array dinamis: hasilnya tumpah (spill) ke sel-sel di bawah dan di kanan sel rumus. Cukup ketik rumus di satu sel; jangan disalin ke bawah.
- Area tumpahnya harus kosong. Kalau ada isi yang menghalangi, muncul `#SPILL!`; hapus isinya dan hasilnya langsung tampil.
- Sel hasil selain sel pertama tampil abu-abu di formula bar. Untuk mengubah atau menghapus, klik sel pertamanya.

**Urutan dan perbandingan**

- Hasil `UNIQUE` mengikuti urutan kemunculan pertama di data. Kalau perlu urut A ke Z, bungkus dengan `SORT` (lihat pelajaran menggabungkan fungsi).
- Perbandingannya tidak membedakan huruf besar dan kecil: `Baja` dan `BAJA` dianggap sama. Spasi berlebih tetap membuat teks berbeda, jadi rapikan dulu dengan `TRIM` kalau perlu.

**Beberapa kolom dan COUNTA**

- Kalau range-nya dua kolom atau lebih, `UNIQUE` membandingkan seluruh baris: satu nilai boleh muncul lagi asal pasangannya berbeda.
- Untuk tahu ada berapa nilai yang berbeda, bungkus dengan `COUNTA`: `COUNTA(UNIQUE(range))` memberi satu angka.
- Argumen ketiga `exactly_once` diisi `TRUE` untuk menampilkan nilai yang muncul tepat sekali saja.

**Sintaks:** `=UNIQUE(array, [by_col], [exactly_once])`

- `array`: Range yang mau diambil nilai uniknya: satu kolom atau beberapa kolom sekaligus.
- `by_col`: Opsional. Kosongkan untuk membandingkan baris (paling sering dipakai).
- `exactly_once`: Opsional. `TRUE` hanya menampilkan nilai yang muncul tepat sekali.

**Contoh:**

- **Daftar pemasok tanpa dobel** — tabel: Pemasok / Baja Utama / Kawat Jaya / Baja Utama / Logam Prima / Kawat Jaya
  - Rumus: `=UNIQUE(A2:A6)` → Tiga baris: `Baja Utama`, `Kawat Jaya`, `Logam Prima`.
  - `Baja Utama` dan `Kawat Jaya` muncul dua kali tapi diambil sekali, sesuai urutan kemunculan pertamanya.
- **Pasangan gudang dan rak yang berbeda** — tabel: Gudang | Rak / Gudang A | R-01 / Gudang A | R-02 / Gudang B | R-01 / Gudang A | R-01
  - Rumus: `=UNIQUE(A2:B5)` → Tiga baris dua kolom: `Gudang A R-01`, `Gudang A R-02`, `Gudang B R-01`.
  - Baris 5 sama persis dengan baris 2, jadi dibuang. `Gudang A` tetap muncul dua kali karena raknya berbeda.
- **Ada berapa pemasok berbeda** — tabel: Pemasok / Baja Utama / Kawat Jaya / Baja Utama / Logam Prima / Kawat Jaya
  - Rumus: `=COUNTA(UNIQUE(A2:A6))` → `3`.
  - `UNIQUE` memberi tiga nama, lalu `COUNTA` menghitung isinya. Hasilnya satu angka, tidak tumpah.

**Kesalahan umum:**

- Menyalin rumus `UNIQUE` ke bawah; cukup satu sel, sisanya tumpah sendiri.
- Ada isi di area tumpah sehingga muncul `#SPILL!`.
- Range dimulai dari baris judul, sehingga judul kolom ikut masuk daftar.
- Mengira hasilnya sudah urut A ke Z; urutannya mengikuti data.

**Shortcut:**

- Enter: Selesaikan rumus; hasilnya langsung tumpah, tanpa Ctrl+Shift+Enter.
- Delete: Di sel pertama hasil spill: menghapus seluruh hasil sekaligus.

### FILTER: saring data dengan rumus (`filter`)

`FILTER` menampilkan baris yang memenuhi syarat, langsung dari rumus. Syarat bisa satu atau beberapa, dan argumen ketiganya menentukan apa yang tampil kalau tidak ada yang cocok.

**Satu syarat**

- `FILTER(array, include)`: `array` range yang ditampilkan, `include` perbandingan satu kolom yang sama panjang, misalnya `B2:B6="Utara"` atau `C2:C6>20`.
- Lebih baik syaratnya merujuk sel, misalnya `B2:B6=K1`. Ganti isi `K1`, hasilnya langsung ikut berubah.
- Hasil `FILTER` mengikuti urutan baris data dan tumpah ke bawah sebanyak baris yang cocok.

**Dua syarat: * dan +**

- Setiap syarat menghasilkan `TRUE`/`FALSE` per baris. Dikalikan dengan `*`, hasilnya 1 hanya kalau semua syarat benar (dan). Dijumlah dengan `+`, hasilnya lebih dari 0 kalau salah satu benar (atau).
- Bungkus tiap syarat dengan kurung sendiri: `(B2:B6="Utara")*(C2:C6>20)`. Tanpa kurung, Excel menghitung perkaliannya dulu dan hasilnya salah.

**Kalau tidak ada yang cocok**

- Tanpa argumen ketiga, `FILTER` yang tidak menemukan baris menampilkan `#CALC!`.
- Isi argumen ketiga (`if_empty`) dengan teks dalam tanda kutip, misalnya `"Tidak ada"`, supaya yang tampil pesan yang jelas.

**Sintaks:** `=FILTER(array, include, [if_empty])`

- `array`: Range yang ditampilkan: satu kolom atau beberapa kolom.
- `include`: Syarat per baris, sama panjang dengan `array`. Gabungkan beberapa syarat dengan `*` (dan) atau `+` (atau).
- `if_empty`: Opsional. Yang tampil kalau tidak ada baris yang cocok.

**Contoh:**

- **Part di gudang Utara** — tabel: Kode Part | Gudang | Stok / P-101 | Utara | 40 / P-102 | Selatan | 15 / P-103 | Utara | 8 / P-104 | Timur | 22 / P-105 | Utara | 31
  - Rumus: `=FILTER(A2:A6,B2:B6="Utara")` → `P-101`, `P-103`, `P-105`.
  - Tiga baris yang gudangnya Utara, sesuai urutan data.
- **Gudang Utara dan stok lebih dari 20** — tabel: Kode Part | Gudang | Stok / P-101 | Utara | 40 / P-102 | Selatan | 15 / P-103 | Utara | 8 / P-104 | Timur | 22 / P-105 | Utara | 31
  - Rumus: `=FILTER(A2:A6,(B2:B6="Utara")*(C2:C6>20))` → `P-101` dan `P-105`.
  - `P-103` gudangnya Utara tapi stoknya 8, jadi `1*0 = 0` dan tidak ikut. `P-104` stoknya 22 tapi gudangnya Timur.
- **Gudang Selatan atau Timur** — tabel: Kode Part | Gudang | Stok / P-101 | Utara | 40 / P-102 | Selatan | 15 / P-103 | Utara | 8 / P-104 | Timur | 22 / P-105 | Utara | 31
  - Rumus: `=FILTER(A2:A6,(B2:B6="Selatan")+(B2:B6="Timur"))` → `P-102` dan `P-104`.
  - Dijumlah dengan `+`: baris lolos kalau salah satu syarat benar.
- **Tidak ada stok di bawah 5** — tabel: Kode Part | Gudang | Stok / P-101 | Utara | 40 / P-102 | Selatan | 15 / P-103 | Utara | 8 / P-104 | Timur | 22 / P-105 | Utara | 31
  - Rumus: `=FILTER(A2:A6,C2:C6<5,"Stok aman")` → `Stok aman` (satu sel).
  - Stok terkecil 8, jadi tidak ada yang cocok. Tanpa argumen ketiga hasilnya `#CALC!`.

**Kesalahan umum:**

- Range `array` dan `include` beda panjang, sehingga muncul `#VALUE!`.
- Menulis dua syarat dengan `AND` atau `OR`; di `FILTER` pakai `*` dan `+`.
- Lupa kurung di tiap syarat ketika memakai `*` atau `+`.
- Mengetik nilai syarat di rumus, padahal ada sel syaratnya: hasilnya tidak ikut berubah.

**Shortcut:**

- F9: Blok sebagian rumus di formula bar lalu tekan F9 untuk melihat hasil syaratnya; tekan Esc supaya rumus tidak berubah.

### SORT dan SORTBY: urutkan dengan rumus (`sort-sortby`)

`SORT` dan `SORTBY` membuat salinan data yang sudah terurut, tanpa mengubah data aslinya. `SORTBY` bisa mengurutkan menurut kolom yang tidak ditampilkan dan bertingkat.

**SORT**

- `SORT(array, sort_index, sort_order)`: `sort_index` nomor kolom di dalam `array` (bukan huruf kolom sheet), `sort_order` 1 untuk naik dan -1 untuk turun.
- Kalau `array` hanya satu kolom, `sort_index` boleh dikosongkan, tapi komanya tetap ditulis: `SORT(range,,-1)`.

**SORTBY dan urutan bertingkat**

- `SORTBY(array, by_array1, order1, by_array2, order2, …)` mengurutkan `array` menurut range lain yang sama panjang. Kolom patokannya tidak harus ikut ditampilkan.
- Pasangan patokan kedua hanya dipakai untuk baris yang patokan pertamanya sama, seperti Add Level di menu Sort.

**Digabung dengan FILTER**

- Hasil `FILTER` bisa langsung diurutkan: tulis `FILTER` di dalam `SORT`. Yang disaring dulu, baru diurutkan.
- Data asli tetap pada urutannya, jadi rumus lain yang merujuk data itu tidak terganggu.

**Sintaks:** `=SORTBY(array, by_array1, [sort_order1], [by_array2, sort_order2], …)`

- `array`: Range yang ditampilkan setelah diurutkan.
- `by_array1`: Range patokan pertama, sama panjang dengan `array`.
- `sort_order1`: 1 naik (A ke Z, kecil ke besar), -1 turun.
- `by_array2, sort_order2`: Opsional. Patokan berikutnya untuk baris yang patokan sebelumnya sama.

**Contoh:**

- **Surat jalan dari yang terberat** — tabel: No Surat Jalan | Tujuan | Berat (kg) / SJ-01 | Bandung | 320 / SJ-02 | Surabaya | 510 / SJ-03 | Bandung | 450 / SJ-04 | Medan | 280 / SJ-05 | Surabaya | 190
  - Rumus: `=SORT(A2:C6,3,-1)` → Lima baris tiga kolom, mulai `SJ-02` (510), `SJ-03` (450), `SJ-01` (320), `SJ-04` (280), `SJ-05` (190).
  - `3` berarti kolom ketiga di dalam `A2:C6` (berat), `-1` dari besar ke kecil.
- **Per tujuan, lalu yang terberat** — tabel: No Surat Jalan | Tujuan | Berat (kg) / SJ-01 | Bandung | 320 / SJ-02 | Surabaya | 510 / SJ-03 | Bandung | 450 / SJ-04 | Medan | 280 / SJ-05 | Surabaya | 190
  - Rumus: `=SORTBY(A2:A6,B2:B6,1,C2:C6,-1)` → `SJ-03`, `SJ-01`, `SJ-04`, `SJ-02`, `SJ-05`.
  - Bandung dulu (`SJ-03` 450 di atas `SJ-01` 320), lalu Medan, lalu Surabaya (`SJ-02` 510 di atas `SJ-05` 190). Kolom tujuan dan berat tidak ikut tampil.
- **Berat kiriman ke Surabaya, terberat dulu** — tabel: No Surat Jalan | Tujuan | Berat (kg) / SJ-01 | Bandung | 320 / SJ-02 | Surabaya | 510 / SJ-03 | Bandung | 450 / SJ-04 | Medan | 280 / SJ-05 | Surabaya | 190
  - Rumus: `=SORT(FILTER(C2:C6,B2:B6="Surabaya"),,-1)` → `510` dan `190`.
  - `FILTER` mengambil berat kiriman Surabaya (510, 190), lalu `SORT` mengurutkannya dari besar. `sort_index` kosong karena hasilnya satu kolom.

**Kesalahan umum:**

- Mengisi `sort_index` dengan huruf kolom atau nomor kolom sheet; yang benar nomor kolom di dalam `array`.
- Range patokan `SORTBY` beda panjang dengan `array`, sehingga muncul `#VALUE!`.
- Lupa koma ganda saat `sort_index` dikosongkan: `SORT(range,-1)` mengurutkan menurut kolom ke -1 dan error.
- Memakai Sort dari menu Data di tabel aslinya, padahal yang diminta hasil rumus.

**Shortcut:**

- Ctrl+Z: Batalkan kalau tidak sengaja mengurutkan data asli lewat menu Sort.

### LET: beri nama hasil antara (`let`)

`LET` memberi nama pada nilai atau hasil hitungan di dalam satu rumus. Rumus panjang jadi mudah dibaca, dan bagian yang dipakai berkali-kali cukup dihitung sekali.

**Pasangan nama dan nilai**

- `LET(nama1, nilai1, nama2, nilai2, …, hitungan)`. Setiap nama diikuti nilainya; argumen terakhir adalah hitungan yang memakai nama-nama itu.
- Nama yang sudah dibuat boleh dipakai di nilai pasangan berikutnya. Nama hanya berlaku di dalam rumus itu.
- Nama harus diawali huruf dan tidak boleh mirip alamat sel (`AB1`) atau nama fungsi. Nama pendek yang jelas, seperti `total` atau `sisa`, paling mudah dibaca.

**Rumus panjang dibanding versi LET**

- Tanpa `LET`: `=IF(SUMIFS(B2:B5,A2:A5,"Andalas")>5000000,SUMIFS(B2:B5,A2:A5,"Andalas")*0.98,SUMIFS(B2:B5,A2:A5,"Andalas"))`. `SUMIFS` yang sama ditulis tiga kali.
- Dengan `LET`, `SUMIFS`-nya diberi nama `t` sekali, lalu `t` dipakai tiga kali. Kalau syaratnya berubah, cukup diganti di satu tempat.

**Nama berisi array**

- Nilai sebuah nama boleh berupa range atau hitungan per baris, misalnya `C2:C5-B2:B5`. Nama itu lalu bisa dipakai di `FILTER`, `MAX`, atau `MIN`.

**Sintaks:** `=LET(name1, value1, [name2, value2, …], calculation)`

- `name1`: Nama pertama, diawali huruf, tidak mirip alamat sel.
- `value1`: Nilai untuk nama itu: sel, range, angka, atau rumus.
- `name2, value2`: Opsional. Pasangan berikutnya; boleh memakai nama sebelumnya.
- `calculation`: Argumen terakhir: hitungan yang memakai nama-nama di atas. Hasilnya hasil rumus.

**Contoh:**

- **Upah lembur dengan nama yang jelas** — tabel: Karyawan | Jam Lembur | Tarif per Jam / Rudi | 6 | 25000 / Sari | 4 | 30000
  - Rumus: `=LET(jam,B2,tarif,C2,jam*tarif*1.5)` → `225000`.
  - `jam` = 6 dan `tarif` = 25.000, jadi 6 × 25.000 × 1,5 = 225.000. Dibanding `=B2*C2*1.5`, versi ini lebih mudah dibaca.
- **Total pembelian dihitung sekali** — tabel: Pemasok | Nilai PO / Andalas | 2500000 / Bintang | 1800000 / Andalas | 3100000 / Cahaya | 900000
  - Rumus: `=LET(t,SUMIFS(B2:B5,A2:A5,"Andalas"),IF(t>5000000,t*0.98,t))` → `5488000`.
  - `t` = 2.500.000 + 3.100.000 = 5.600.000, lebih dari 5 juta, jadi didiskon 2%: 5.600.000 × 0,98 = 5.488.000.
- **PO yang barangnya kurang** — tabel: Kode PO | Dipesan | Datang / PO-11 | 100 | 100 / PO-12 | 80 | 65 / PO-13 | 50 | 52 / PO-14 | 120 | 90
  - Rumus: `=LET(sisa,C2:C5-B2:B5,FILTER(A2:A5,sisa<0))` → `PO-12` dan `PO-14`.
  - `sisa` berisi 0, -15, 2, -30. Yang kurang dari 0 hanya baris `PO-12` dan `PO-14`.

**Kesalahan umum:**

- Jumlah argumen genap, sehingga tidak ada hitungan terakhir dan Excel menolak rumusnya.
- Memberi nama yang mirip alamat sel, misalnya `AB1` atau `X2`.
- Memakai nama sebelum nama itu dibuat (urutan pasangan terbalik).
- Mengira nama `LET` bisa dipakai di sel lain; nama hanya berlaku di rumus itu.

**Shortcut:**

- Alt+Enter: Di formula bar: pindah baris supaya tiap pasangan nama dan nilai tampil di barisnya sendiri.

### Menggabungkan fungsi array dinamis (`gabung-array-dinamis`)

`FILTER`, `UNIQUE`, `SORT`, dan `SEQUENCE` bisa saling membungkus dalam satu rumus. Daftar yang disaring, tanpa dobel, dan terurut cukup ditulis di satu sel.

**Baca dari dalam ke luar**

- `SORT(UNIQUE(FILTER(...)))`: `FILTER` menyaring baris, `UNIQUE` membuang yang dobel dari hasil saringan, `SORT` mengurutkan daftar akhirnya.
- Cara menyusunnya: tulis `FILTER` dulu di sel kosong dan cek hasilnya. Lalu bungkus dengan `UNIQUE`, cek lagi, baru bungkus dengan `SORT`.
- Hitung isinya dengan `COUNTA` kalau yang dibutuhkan hanya jumlahnya: `COUNTA(UNIQUE(FILTER(...)))`.

**SEQUENCE: deret angka**

- `SEQUENCE(rows)` membuat angka 1 sampai `rows` ke bawah. Argumen lain (`columns`, `start`, `step`) opsional.
- Isi `rows` dengan `COUNTA` dari kolom data, maka nomor urutnya bertambah sendiri saat baris data ditambah.

**Hanya fungsi Excel 2021**

- Semua fungsi di level ini ada di Excel 2021. Fungsi yang lebih baru seperti penggabung array tidak dipakai, supaya file tetap jalan di laptop dan PC kantor.

**Sintaks:** `=SORT(UNIQUE(FILTER(array, include)))`

- `FILTER`: Paling dalam: ambil baris yang memenuhi syarat.
- `UNIQUE`: Buang nilai yang dobel dari hasil saringan.
- `SORT`: Paling luar: urutkan daftar akhirnya, A ke Z kalau tanpa argumen lain.

**Contoh:**

- **Kurir yang mengirim ke Bogor** — tabel: Kurir | Kota / Dimas | Bogor / Ayu | Depok / Dimas | Depok / Bayu | Bogor / Ayu | Bogor / Dimas | Bogor
  - Rumus: `=SORT(UNIQUE(FILTER(A2:A7,B2:B7="Bogor")))` → `Ayu`, `Bayu`, `Dimas`.
  - `FILTER` memberi Dimas, Bayu, Ayu, Dimas. `UNIQUE` membuang Dimas yang kedua. `SORT` mengurutkan A ke Z.
- **Ke berapa kota Dimas mengirim** — tabel: Kurir | Kota / Dimas | Bogor / Ayu | Depok / Dimas | Depok / Bayu | Bogor / Ayu | Bogor / Dimas | Bogor
  - Rumus: `=COUNTA(UNIQUE(FILTER(B2:B7,A2:A7="Dimas")))` → `2`.
  - Kota Dimas: Bogor, Depok, Bogor. Tanpa dobel tinggal Bogor dan Depok, jadi `COUNTA` memberi 2.
- **Nomor urut karyawan** — tabel: Nama Karyawan / Wati / Joko / Lina / Arif / Nur
  - Rumus: `=SEQUENCE(COUNTA(A2:A6))` → `1`, `2`, `3`, `4`, `5` ke bawah.
  - `COUNTA` memberi 5, jadi `SEQUENCE` membuat lima angka. Tambah satu nama di dalam range, nomornya ikut bertambah.

**Kesalahan umum:**

- Membungkus dengan urutan terbalik, misalnya `FILTER(SORT(...))` dengan syarat dari data asli yang tidak terurut.
- Menulis semua fungsi sekaligus lalu bingung mencari salahnya; susun dan cek satu per satu.
- Mengetik angka di `SEQUENCE`, sehingga nomornya tidak ikut bertambah.

**Shortcut:**

- Ctrl+Shift+U: Lebarkan formula bar supaya rumus yang panjang terlihat semua.
