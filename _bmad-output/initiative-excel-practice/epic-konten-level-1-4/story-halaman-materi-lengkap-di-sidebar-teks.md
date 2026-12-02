# Teks Materi lengkap (5.8): untuk disetujui

Semua teks pelajaran 20 topik, persis seperti di `src/content/levels/0N-*/lessons.ts`. Backtick = istilah Excel (tampil sebagai kode), `[[...]]` = tombol keyboard.

## Level 1 · Fondasi

### 1. Rumus dan alamat sel

URL: `/materi/01-fondasi/rumus-dan-alamat-sel`

**Ringkasan:** Rumus adalah perintah hitung yang kamu ketik di sel, selalu diawali `=`. Isinya bukan angka mati, tapi alamat sel seperti `B2`, jadi hasilnya ikut berubah waktu datanya diubah.

**Alamat sel itu apa?**

Lembar Excel itu kotak-kotak. Kolom diberi huruf (`A`, `B`, `C`, …) dan baris diberi angka (`1`, `2`, `3`, …). Pertemuan kolom dan baris disebut sel, dan namanya gabungan huruf kolom + angka baris. Sel di kolom `B` baris `2` namanya `B2`.

Kalau kamu klik satu sel, alamatnya muncul di `Name Box` (kotak kecil di kiri atas, di sebelah kiri `Formula Bar`). Biasakan lihat ke situ supaya tidak salah sel.

**Cara menulis rumus**

1) Klik sel tempat hasil mau muncul. 2) Ketik `=`. 3) Klik sel pertama (Excel menulis alamatnya sendiri), ketik operator, lalu klik sel berikutnya. 4) Tekan [[Enter]].

Operator dasar: `+` tambah, `-` kurang, `*` kali, `/` bagi. Tanda kali di Excel itu bintang `*`, bukan huruf x.

Sel yang berisi rumus menampilkan hasilnya. Rumus aslinya bisa dilihat di `Formula Bar` waktu sel itu diklik, atau tekan [[F2]] untuk masuk mode edit.

**Urutan hitung**

Excel mengikuti urutan matematika: kali dan bagi dulu, baru tambah dan kurang. Jadi `=10-4/2` hasilnya 8, bukan 3.

Kalau mau bagian tertentu dihitung duluan, bungkus dengan kurung: `=(10-4)/2` hasilnya 3. Kalau ragu, pakai kurung saja; kurung tidak pernah merugikan.

**Susunan rumus:** `=B2*C2`

- `=`: Tanda bahwa isi sel ini rumus. Tanpa `=`, Excel menganggapnya teks biasa.
- `B2`: Alamat sel pertama: kolom `B`, baris `2`. Excel mengambil angka yang ada di sel itu.
- `*`: Operator. Bisa diganti `+`, `-`, atau `/` sesuai hitungan yang kamu mau.
- `C2`: Alamat sel kedua. Kalau isi `C2` diubah, hasil rumus langsung ikut berubah.

**Contoh:**

1. *Output mesin dalam satu shift kerja*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Mesin | Jam Jalan | Output per Jam | Total Output |
   | 2 | Press-01 | 7 | 45 |  |
   | 3 | Press-02 | 8 | 40 |  |
   | 4 | Press-03 | 6 | 50 |  |

   Rumus: `=B2*C2`  
   Hasil: `D2` berisi 315.  
   Penjelasan: Rumus diketik di `D2`: jam jalan Press-01 (7) dikali output per jam (45). Untuk baris lain cukup salin rumusnya ke bawah (lihat topik Isi cepat): `D3` jadi 320 dan `D4` jadi 300.

2. *Berat bahan per karung setelah susut*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Bahan | Berat Awal (kg) | Susut (kg) | Jumlah Karung |
   | 2 | Biji Plastik PP | 120 | 6 | 3 |

   Rumus: `=(B2-C2)/D2`  
   Hasil: 38 kg per karung.  
   Penjelasan: Kurung membuat Excel mengurangi dulu (120 − 6 = 114), baru membagi 3. Tanpa kurung, `=B2-C2/D2` menghitung 6 / 3 = 2 dulu, lalu 120 − 2 = 118. Salah besar.

**Kesalahan yang sering terjadi:**

- Lupa mengetik `=` di depan, jadi yang muncul tulisan `B2*C2`, bukan hasil hitungan.
- Mengetik angkanya langsung (`=7*45`). Hasilnya benar sekarang, tapi tidak ikut berubah kalau data diganti.
- Memakai huruf `x` untuk kali. Excel hanya mengenal `*`.
- Lupa kurung, sehingga pembagian dihitung lebih dulu dari pengurangan.

**Pintasan:**

- [[Enter]]: Selesai mengetik rumus dan pindah ke sel bawahnya.
- [[F2]]: Edit rumus di sel aktif; alamat yang dipakai diberi warna di lembar.
- [[Esc]]: Batal mengetik, isi sel kembali seperti semula.

---

### 2. Referensi relatif, absolut, dan campuran

URL: `/materi/01-fondasi/referensi-relatif-absolut`

**Ringkasan:** Waktu rumus disalin, alamat sel di dalamnya ikut bergeser. Tanda `$` mengunci kolom, baris, atau keduanya supaya alamat itu tidak ikut bergeser.

**Relatif: ikut bergeser**

Alamat biasa seperti `B2` disebut relatif. Kalau rumus `=B2*C2` di `D2` disalin ke `D3`, Excel menggesernya jadi `=B3*C3`. Ini yang kita mau untuk hitungan per baris.

**Absolut: dikunci total**

Kadang ada satu sel yang dipakai semua baris, misalnya tarif atau kurs yang ditaruh di satu sel saja. Kalau ikut bergeser, baris berikutnya malah menunjuk sel kosong.

Solusinya tanda `$`: `$D$2` artinya kolom `D` dikunci dan baris `2` dikunci. Disalin ke mana pun, tetap `$D$2`.

Cara cepat: waktu mengetik rumus, taruh kursor di alamat itu lalu tekan [[F4]]. Tekan sekali `$D$2`, dua kali `D$2`, tiga kali `$D2`, empat kali kembali `D2`.

**Campuran: kunci salah satu**

`$A2` mengunci kolom saja (baris boleh bergeser). `B$1` mengunci baris saja (kolom boleh bergeser).

Ini dipakai untuk tabel dua arah: judul baris ada di kolom `A`, judul kolom ada di baris `1`, dan satu rumus disalin ke seluruh kotak.

**Susunan rumus:** `=B2*$D$2`

- `B2`: Relatif: waktu disalin ke bawah jadi `B3`, `B4`, dan seterusnya.
- `$D$2`: Absolut: kolom dan baris dikunci, selalu menunjuk sel `D2`.
- `$A2 / B$1`: Campuran: `$` hanya di depan bagian yang dikunci (kolom atau baris).

**Contoh:**

1. *Biaya lembur dengan satu tarif*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Operator | Jam Lembur | Biaya Lembur (ribu Rp) | Tarif per Jam (ribu Rp) |
   | 2 | Andi | 4 |  | 30 |
   | 3 | Budi | 6 |  |  |
   | 4 | Citra | 2 |  |  |

   Rumus: `=B2*$D$2`  
   Hasil: `C2` = 120, `C3` = 180, `C4` = 60.  
   Penjelasan: Ketik di `C2`, lalu salin ke bawah. `B2` bergeser jadi `B3` dan `B4`, sedangkan `$D$2` tetap menunjuk tarif. Tanpa `$`, `C3` akan menghitung `B3*D3`, dan `D3` kosong, jadi hasilnya 0.

2. *Tabel berat kiriman: berat per pcs × jumlah pcs*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Berat/pcs (kg) | 10 | 20 | 30 |
   | 2 | 0.5 |  |  |  |
   | 3 | 1 |  |  |  |
   | 4 | 2 |  |  |  |

   Rumus: `=$A2*B$1`  
   Hasil: `B2` = 5, `C3` = 20, `D4` = 60.  
   Penjelasan: Baris 1 berisi jumlah pcs (angka 10, 20, 30), kolom `A` berisi berat per pcs. Ketik rumus di `B2`, salin ke kanan lalu ke bawah sampai `D4`. `$A2` selalu ambil kolom `A` (berat), `B$1` selalu ambil baris 1 (jumlah pcs). Satu rumus mengisi sembilan sel.

**Kesalahan yang sering terjadi:**

- Lupa `$` pada sel tarif, sehingga baris kedua dan seterusnya bernilai 0 atau salah.
- Mengunci semuanya (`$B$2`) padahal harus bergeser, sehingga semua baris menampilkan hasil yang sama.
- Mengetik `$` di posisi yang salah untuk tabel dua arah. Ingat: `$` menempel di depan bagian yang mau dikunci.

**Pintasan:**

- [[F4]]: Ganti-ganti jenis kunci alamat yang sedang diketik: `$D$2` → `D$2` → `$D2` → `D2`.
- [[Fn+F4]]: Sama dengan [[F4]] di laptop yang tombol F-nya dipakai untuk volume atau layar.

---

### 3. Isi cepat: fill handle, Ctrl+D, Ctrl+Enter

URL: `/materi/01-fondasi/isi-cepat`

**Ringkasan:** Rumus cukup ditulis sekali, lalu disalin ke baris lain. Ada tiga cara cepat: tarik atau klik dua kali fill handle, [[Ctrl+D]], dan [[Ctrl+Enter]].

**Fill handle**

Klik sel yang berisi rumus. Di pojok kanan bawah sel ada kotak kecil, namanya fill handle. Kursor berubah jadi tanda plus hitam waktu diarahkan ke situ.

Tarik kotak itu ke bawah sampai baris terakhir, atau klik dua kali supaya Excel mengisi sendiri sampai baris terakhir data di sebelahnya.

**Ctrl+D: salin dari atas**

Blok sel yang berisi rumus beserta sel-sel kosong di bawahnya, lalu tekan [[Ctrl+D]]. Isi sel paling atas disalin ke semua sel yang diblok. [[Ctrl+R]] melakukan hal yang sama ke arah kanan.

**Ctrl+Enter: isi banyak sel sekaligus**

Blok dulu semua sel tujuan, ketik rumus untuk sel pertama (sel yang putih di dalam blok), lalu tekan [[Ctrl+Enter]], bukan [[Enter]]. Rumus masuk ke semua sel yang diblok, dengan alamat yang bergeser seperti kalau disalin.

**Susunan rumus:** `=B2*C2`

- `Sel pertama`: Tulis rumus untuk baris pertama data saja.
- `Salin`: Pakai fill handle, [[Ctrl+D]], atau [[Ctrl+Enter]]. Alamat relatif bergeser per baris.
- `Cek`: Klik sel paling bawah dan lihat `Formula Bar`: alamatnya harus menunjuk baris itu sendiri.

**Contoh:**

1. *Total berat muatan per truk (fill handle)*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Truk | Jumlah Palet | Berat per Palet (kg) | Total Berat (kg) |
   | 2 | TR-1 | 12 | 450 |  |
   | 3 | TR-2 | 10 | 500 |  |
   | 4 | TR-3 | 8 | 475 |  |

   Rumus: `=B2*C2`  
   Hasil: `D2` = 5400, `D3` = 5000, `D4` = 3800.  
   Penjelasan: Ketik rumus di `D2`, tekan [[Enter]], klik lagi `D2`, lalu klik dua kali fill handle. Excel mengisi `D3` dengan `=B3*C3` dan `D4` dengan `=B4*C4`.

2. *Isi akhir tangki (Ctrl+Enter)*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Tangki | Isi Awal (liter) | Tambah (liter) | Isi Akhir (liter) |
   | 2 | T-01 | 200 | 50 |  |
   | 3 | T-02 | 150 | 80 |  |
   | 4 | T-03 | 300 | 20 |  |

   Rumus: `=B2+C2`  
   Hasil: `D2` = 250, `D3` = 230, `D4` = 320.  
   Penjelasan: Blok `D2:D4`, ketik `=B2+C2` (untuk sel pertama), lalu tekan [[Ctrl+Enter]]. Ketiga sel terisi sekaligus dan masing-masing menunjuk barisnya sendiri.

**Kesalahan yang sering terjadi:**

- Klik dua kali fill handle tapi kolom di sebelahnya ada sel kosong, jadi pengisian berhenti di tengah.
- Menekan [[Enter]] biasa setelah memblok banyak sel, sehingga hanya sel pertama yang terisi.
- Menyalin rumus yang butuh sel terkunci tanpa `$`, sehingga baris bawah menunjuk sel yang salah.

**Pintasan:**

- [[Ctrl+D]]: Salin isi sel paling atas ke sel-sel yang diblok di bawahnya.
- [[Ctrl+R]]: Salin isi sel paling kiri ke sel-sel yang diblok di kanannya.
- [[Ctrl+Enter]]: Masukkan isi yang sedang diketik ke semua sel yang diblok.
- [[Ctrl+Shift+Down]]: Blok dari sel aktif sampai sel terisi terakhir di bawahnya.

---

### 4. SUM, AVERAGE, COUNTA, MAX, MIN, dan porsi persen

URL: `/materi/01-fondasi/fungsi-dasar`

**Ringkasan:** Fungsi adalah rumus siap pakai. Lima yang paling sering: `SUM` (jumlah), `AVERAGE` (rata-rata), `COUNTA` (banyak sel terisi), `MAX` (terbesar), dan `MIN` (terkecil).

**Bentuk fungsi**

Semua fungsi ditulis `=NAMA(isi)`. Isinya biasanya range, yaitu sekumpulan sel dari sel awal sampai sel akhir yang dipisah titik dua: `B2:B6` artinya `B2`, `B3`, `B4`, `B5`, `B6`.

Cara mengetik: `=SUM(` → blok range dengan mouse → `)` → [[Enter]]. Excel menulis alamat range-nya sendiri.

**Lima fungsi dasar**

`SUM` menjumlahkan semua angka. `AVERAGE` menjumlahkan lalu membagi dengan banyaknya angka. `MAX` dan `MIN` mencari angka terbesar dan terkecil.

`COUNTA` menghitung berapa sel yang tidak kosong, termasuk sel berisi teks. Cocok untuk menghitung jumlah baris data, misalnya jumlah nama mesin.

**AutoSum**

Klik sel kosong tepat di bawah kolom angka, lalu tekan [[Alt+=]]. Excel menulis `=SUM(…)` dan menebak range-nya. Periksa dulu range yang diblok, baru tekan [[Enter]]. Panah kecil di tombol AutoSum (tab `Home`) juga punya `Average`, `Max`, dan `Min`.

**Porsi dalam persen**

Porsi = bagian dibagi total. Totalnya dihitung dengan `SUM` dan dikunci pakai `$` supaya tidak bergeser waktu rumus disalin ke bawah.

Hasilnya pecahan seperti 0.4. Ubah tampilannya jadi persen dengan tombol `%` di tab `Home` atau [[Ctrl+Shift+%]]. Nilainya tetap 0.4; hanya tampilannya yang jadi 40%.

**Susunan rumus:** `=SUM(B2:B6)`

- `SUM`: Nama fungsi. Bisa diganti `AVERAGE`, `COUNTA`, `MAX`, atau `MIN` dengan isi yang sama.
- `B2:B6`: Range: dari `B2` sampai `B6`. Titik dua artinya "sampai".

**Contoh:**

1. *Downtime mesin seminggu*

   | | A | B |
   |---|---|---|
   | 1 | Hari Kerja | Downtime (menit) |
   | 2 | Senin | 35 |
   | 3 | Selasa | 20 |
   | 4 | Rabu | 0 |
   | 5 | Kamis | 45 |
   | 6 | Jumat | 25 |

   Rumus: `=SUM(B2:B6)`  
   Hasil: 125 menit.  
   Penjelasan: Dengan range yang sama: `=AVERAGE(B2:B6)` = 25, `=MAX(B2:B6)` = 45, `=MIN(B2:B6)` = 0, dan `=COUNTA(A2:A6)` = 5 hari kerja.

2. *Porsi konsumsi listrik per area*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Area | Listrik (kWh) | Porsi |
   | 2 | Area Cetak | 400 |  |
   | 3 | Area Rakit | 250 |  |
   | 4 | Area Kemas | 150 |  |
   | 5 | Gudang Jadi | 200 |  |

   Rumus: `=B2/SUM($B$2:$B$5)`  
   Hasil: `C2` = 0.4, tampil 40% setelah diformat persen.  
   Penjelasan: Total semua area 1000 kWh. Disalin ke bawah: `C3` = 25%, `C4` = 15%, `C5` = 20%. Totalnya dikunci `$B$2:$B$5` supaya semua baris membagi dengan total yang sama.

**Kesalahan yang sering terjadi:**

- Range ketebak salah oleh AutoSum (misalnya ikut menjumlahkan baris judul atau berhenti di sel kosong). Selalu cek sebelum [[Enter]].
- Memakai `COUNT` untuk menghitung nama. `COUNT` hanya menghitung angka; untuk teks pakai `COUNTA`.
- Total di rumus porsi tidak dikunci, sehingga baris bawah membagi dengan range yang ikut turun.
- Mengetik 40 lalu memberi format persen, hasilnya 4000%. Biarkan rumus menghasilkan 0.4 dan formatnya yang mengubah tampilan.

**Pintasan:**

- [[Alt+=]]: AutoSum: menulis `=SUM(…)` untuk angka di atas sel aktif.
- [[Ctrl+Shift+%]]: Format sel yang diblok jadi persen.
- [[F4]]: Kunci range total waktu mengetik rumus porsi.

---

### 5. Excel Table dan structured reference

URL: `/materi/01-fondasi/excel-table`

**Ringkasan:** Excel Table mengubah range biasa jadi tabel bernama. Tabelnya ikut melebar saat baris ditambah, punya Total Row, dan kolomnya bisa dipanggil dengan nama seperti `TabelServis[Biaya]`.

**Membuat Table**

Klik satu sel di dalam data, tekan [[Ctrl+T]], pastikan `My table has headers` dicentang, lalu OK. Data berubah jadi bergaris-garis dan muncul tombol filter di judul kolom.

Beri nama yang jelas di tab `Table Design` › `Table Name`, misalnya `TabelServis`. Nama tidak boleh pakai spasi.

**Structured reference**

Di rumus, kolom Table ditulis `NamaTable[Nama Kolom]`, bukan `C2:C5`. Tidak perlu diketik manual: ketik `=SUM(` lalu blok isi kolomnya dengan mouse, Excel menulisnya sendiri.

Kelebihannya, kalau baris baru ditambahkan di bawah Table, rumus otomatis ikut menghitung baris itu.

Di dalam Table, rumus per baris memakai `[@Kolom]`, artinya "kolom ini di baris yang sama". Begitu rumus diketik di satu sel, Excel mengisinya ke seluruh kolom (calculated column).

**Total Row**

Centang `Total Row` di tab `Table Design`. Baris total muncul di bawah Table; klik selnya dan pilih `Sum`, `Average`, `Count`, `Max`, atau `Min` dari daftar. Excel menulis rumus `SUBTOTAL` sendiri.

**Susunan rumus:** `=SUM(TabelServis[Biaya Servis])`

- `TabelServis`: Nama Table (atur di `Table Design` › `Table Name`).
- `[Biaya Servis]`: Nama kolom di dalam kurung siku: seluruh isi kolom itu, tanpa judulnya.
- `[@Kolom]`: Dipakai di dalam Table: isi kolom itu pada baris yang sama dengan rumusnya.

**Contoh:**

1. *Total biaya servis mesin*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Mesin | Teknisi | Biaya Servis |
   | 2 | Kompresor | Dewi | 850 |
   | 3 | Boiler | Eko | 1200 |
   | 4 | Genset | Dewi | 650 |
   | 5 | Chiller | Fajar | 900 |

   Rumus: `=SUM(TabelServis[Biaya Servis])`  
   Hasil: 3600 (ribu rupiah).  
   Penjelasan: Data `A1:C5` dijadikan Table bernama `TabelServis`. Kalau besok ada servis kelima di baris 6, totalnya langsung ikut bertambah tanpa mengubah rumus.

2. *Kolom hitung energi (calculated column)*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Mesin | Daya (kW) | Jam Nyala | Energi (kWh) |
   | 2 | Mixer | 15 | 6 |  |
   | 3 | Oven | 30 | 8 |  |
   | 4 | Konveyor | 5 | 10 |  |

   Rumus: `=[@[Daya (kW)]]*[@[Jam Nyala]]`  
   Hasil: Energi: 90, 240, 50.  
   Penjelasan: Ketik `=` di sel pertama kolom Energi, klik sel Daya di baris yang sama, ketik `*`, klik sel Jam Nyala, [[Enter]]. Excel menulis rumus `[@…]` dan mengisinya ke semua baris. Nama kolom yang berisi spasi atau kurung dibungkus kurung siku lagi.

**Kesalahan yang sering terjadi:**

- Lupa mencentang `My table has headers`, sehingga baris judul dianggap data dan Excel membuat judul Column1, Column2.
- Menulis nama Table yang salah atau berbeda besar-kecilnya huruf dengan nama kolom, sehingga muncul `#REF!` atau rumus ditolak.
- Menaruh total di baris persis di bawah Table, sehingga baris itu ikut masuk Table. Pakai `Total Row` saja.

**Pintasan:**

- [[Ctrl+T]]: Jadikan data sebagai Excel Table.
- [[Ctrl+Shift+T]]: Tampilkan atau sembunyikan `Total Row` Table.
- [[Ctrl+Space]]: Di dalam Table: blok isi satu kolom.

---

### 6. SORT, SORTBY, FILTER, dan spill

URL: `/materi/01-fondasi/sort-filter-spill`

**Ringkasan:** `SORT`, `SORTBY`, dan `FILTER` membuat daftar baru yang sudah diurutkan atau disaring, tanpa mengubah data asli. Hasilnya "tumpah" (spill) ke banyak sel dari satu rumus.

**Spill: satu rumus, banyak sel**

Rumus ini cukup diketik di satu sel saja. Hasilnya mengisi sel-sel di bawah dan kanannya sendiri, dengan garis biru tipis di sekelilingnya. Sel lain di area itu hanya bisa dibaca; untuk mengubah, edit sel pertamanya.

Area spill harus kosong. Kalau ada isi yang menghalangi, muncul `#SPILL!`. Hapus isi yang menghalangi dan hasilnya langsung muncul.

**SORT dan SORTBY**

`SORT(array, sort_index, sort_order)`: `array` data yang mau diurutkan, `sort_index` nomor kolom di dalam array yang jadi patokan (1 = kolom pertama), `sort_order` 1 untuk naik (kecil ke besar, A ke Z) dan -1 untuk turun.

`SORTBY(array, by_array, sort_order)` mengurutkan berdasarkan kolom lain yang tidak harus ikut ditampilkan. Misalnya menampilkan nama saja, tapi diurutkan berdasarkan jam kerjanya.

**FILTER**

`FILTER(array, include)` mengambil baris yang memenuhi syarat. `include` adalah perbandingan untuk satu kolom, misalnya `C2:C5>=4`. Tingginya harus sama dengan tinggi array.

Kalau tidak ada baris yang cocok, muncul `#CALC!`. Tambahkan argumen ketiga sebagai pengganti, misalnya `"Tidak ada"`.

**Susunan rumus:** `=SORT(array, sort_index, sort_order)`

- `array`: Data yang diurutkan, tanpa baris judul, misalnya `A2:B5`.
- `sort_index`: Kolom ke berapa di dalam array yang jadi patokan urutan.
- `sort_order`: `1` naik (kecil ke besar), `-1` turun (besar ke kecil).
- `FILTER(array, include)`: `include` adalah syarat per baris, misalnya `C2:C5>=4`.

**Contoh:**

1. *Pemasok dari lead time tercepat*

   | | A | B |
   |---|---|---|
   | 1 | Pemasok | Lead Time (hari) |
   | 2 | CV Maju | 7 |
   | 3 | PT Andal | 3 |
   | 4 | UD Sejahtera | 10 |
   | 5 | PT Prima | 5 |

   Rumus: `=SORT(A2:B5,2,1)`  
   Hasil: Mulai `D2`: PT Andal 3, PT Prima 5, CV Maju 7, UD Sejahtera 10.  
   Penjelasan: Rumus diketik di `D2` saja. Patokannya kolom ke-2 (lead time), urut naik. Hasil spill 4 baris × 2 kolom, data asli tidak berubah.

2. *Operator dengan lembur 4 jam atau lebih*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Operator | Area | Jam Lembur |
   | 2 | Gita | Cetak | 6 |
   | 3 | Hadi | Rakit | 2 |
   | 4 | Intan | Cetak | 4 |
   | 5 | Joko | Kemas | 8 |

   Rumus: `=FILTER(A2:C5,C2:C5>=4)`  
   Hasil: Tiga baris: Gita, Intan, Joko (lengkap dengan area dan jamnya).  
   Penjelasan: Excel memeriksa `C2:C5>=4` baris per baris: 6 ya, 2 tidak, 4 ya, 8 ya. Hanya baris yang "ya" yang diambil. Kalau ada data baru yang memenuhi syarat, daftarnya ikut bertambah.

3. *Nama operator diurutkan dari lembur terbanyak*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Operator | Area | Jam Lembur |
   | 2 | Gita | Cetak | 6 |
   | 3 | Hadi | Rakit | 2 |
   | 4 | Intan | Cetak | 4 |
   | 5 | Joko | Kemas | 8 |

   Rumus: `=SORTBY(A2:A5,C2:C5,-1)`  
   Hasil: Joko, Gita, Intan, Hadi.  
   Penjelasan: Yang ditampilkan hanya kolom nama (`A2:A5`), tapi urutannya mengikuti jam lembur (`C2:C5`) dari besar ke kecil.

**Kesalahan yang sering terjadi:**

- Ada isi di area spill, sehingga muncul `#SPILL!`.
- Ikut memblok baris judul di `array`, sehingga judulnya ikut diurutkan di tengah data.
- Range syarat `FILTER` beda tinggi dengan array (misalnya `A2:C5` dengan `C2:C9`), hasilnya `#VALUE!`.
- Salah `sort_index`: menulis nomor kolom lembar (`C` = 3) padahal yang dihitung kolom di dalam array.

**Pintasan:**

- [[Ctrl+Shift+L]]: Nyalakan atau matikan tombol filter biasa di judul kolom (cara manual, mengubah tampilan data asli).
- [[Delete]]: Hapus isi yang menghalangi area spill.

---

## Level 2 · Logika

### 1. Operator perbandingan dan TRUE/FALSE

URL: `/materi/02-logika/operator-perbandingan`

**Ringkasan:** Operator perbandingan menanyakan sesuatu ke Excel, misalnya "apakah suhu lebih dari batas?". Jawabannya selalu `TRUE` (benar) atau `FALSE` (salah). Inilah bahan dasar semua rumus logika.

**Enam operator**

`=` sama dengan, `<>` tidak sama dengan, `>` lebih dari, `<` kurang dari, `>=` lebih dari atau sama dengan, `<=` kurang dari atau sama dengan.

Perhatikan `>=`: tanda `>` dulu, baru `=`. Di Excel tidak ada simbol ≥, jadi harus diketik dua karakter itu.

**Hasilnya TRUE atau FALSE**

Ketik `=B2>C2` di sebuah sel, hasilnya `TRUE` kalau isi `B2` lebih besar dari `C2`, dan `FALSE` kalau tidak. Hasil ini belum berupa kata yang enak dibaca, tapi nanti dipakai sebagai syarat di `IF`, `FILTER`, dan fungsi lain.

**Membandingkan teks**

Teks ditulis di dalam tanda kutip dua: `=B2="Surabaya"`. Besar-kecil huruf tidak dibedakan, jadi "surabaya" dianggap sama.

Tapi ejaan dan spasi harus sama persis. "Surabaya " (ada spasi di belakang) tidak sama dengan "Surabaya". Lebih aman lagi, taruh teks pembanding di satu sel lalu rujuk selnya.

**Susunan rumus:** `=B2>C2`

- `B2`: Nilai pertama yang dibandingkan (sel, angka, atau teks dalam kutip).
- `>`: Operator perbandingan: `=`, `<>`, `>`, `<`, `>=`, atau `<=`.
- `C2`: Nilai kedua. Hasil rumus: `TRUE` atau `FALSE`.

**Contoh:**

1. *Apakah suhu oven melewati batas?*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Oven | Suhu (°C) | Batas Maks (°C) | Lewat Batas? |
   | 2 | Oven-1 | 182 | 180 |  |
   | 3 | Oven-2 | 175 | 180 |  |
   | 4 | Oven-3 | 180 | 180 |  |

   Rumus: `=B2>C2`  
   Hasil: `D2` TRUE, `D3` FALSE, `D4` FALSE.  
   Penjelasan: Oven-3 tepat 180, dan 180 tidak lebih dari 180, jadi `FALSE`. Kalau batasnya mau ikut dihitung lewat, pakai `>=`.

2. *Palet tujuan Surabaya*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Palet | Tujuan | Ke Surabaya? |
   | 2 | P-01 | Surabaya |  |
   | 3 | P-02 | Medan |  |
   | 4 | P-03 | surabaya |  |

   Rumus: `=B2="Surabaya"`  
   Hasil: TRUE, FALSE, TRUE.  
   Penjelasan: `=` pertama berarti "ini rumus", `=` kedua berarti "sama dengan". P-03 tetap `TRUE` karena besar-kecil huruf tidak dibedakan. Kebalikannya, `=B2<>"Surabaya"`, menghasilkan FALSE, TRUE, FALSE.

**Kesalahan yang sering terjadi:**

- Mengetik `=>` atau `=<`. Yang benar `>=` dan `<=`.
- Lupa tanda kutip pada teks (`=B2=Surabaya`), hasilnya `#NAME?`.
- Menulis angka dalam kutip (`=B2>"180"`). Angka ditulis tanpa kutip, kalau tidak hasilnya bisa keliru.
- Ada spasi tersembunyi di data teks, sehingga perbandingan yang kelihatannya sama malah `FALSE`.

**Pintasan:**

- [[Ctrl+D]]: Salin rumus perbandingan ke baris-baris di bawahnya.
- [[F2]]: Lihat dan perbaiki rumus di sel aktif.

---

### 2. IF: syarat, hasil benar, hasil salah

URL: `/materi/02-logika/fungsi-if`

**Ringkasan:** `IF` memilih satu dari dua hasil berdasarkan syarat: kalau syaratnya `TRUE` keluar hasil pertama, kalau `FALSE` keluar hasil kedua. Hasilnya bisa teks, angka, hasil hitungan, atau sel kosong.

**Tiga bagian IF**

`IF(logical_test, value_if_true, value_if_false)`. Baca seperti kalimat: "Kalau `logical_test` benar, tampilkan `value_if_true`; kalau tidak, tampilkan `value_if_false`."

Ketiga bagian dipisah koma. Kalau Excel di komputermu memakai titik koma (`;`), ikuti yang muncul di tooltip waktu kamu mengetik `=IF(`.

**Hasil teks, angka, atau hitungan**

Hasil teks ditulis dalam kutip: `"OK"`. Hasil angka tanpa kutip: `0`. Hasil juga boleh berupa rumus, misalnya `B2-C2`, jadi `IF` bisa menghitung hanya kalau syaratnya terpenuhi.

Kalau ingin sel terlihat kosong, pakai dua tanda kutip tanpa isi: `""`. Sel itu tidak benar-benar kosong (berisi teks kosong), tapi tampilannya bersih.

**Batas di satu sel**

Daripada mengetik angka batas di dalam rumus, taruh batas di satu sel lalu rujuk dengan `$`, misalnya `B2<=$F$1`. Kalau batas berubah, cukup ganti satu sel.

**Susunan rumus:** `=IF(logical_test, value_if_true, value_if_false)`

- `logical_test`: Syarat yang menghasilkan `TRUE`/`FALSE`, misalnya `B2<=505`.
- `value_if_true`: Hasil kalau syarat benar: teks dalam kutip, angka, atau hitungan.
- `value_if_false`: Hasil kalau syarat salah. `""` membuat sel tampak kosong.

**Contoh:**

1. *Cek berat kemasan*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Kemasan | Berat (gram) | Hasil Timbang |
   | 2 | K-01 | 498 |  |
   | 3 | K-02 | 505 |  |
   | 4 | K-03 | 512 |  |

   Rumus: `=IF(B2<=505,"OK","Lebih")`  
   Hasil: OK, OK, Lebih.  
   Penjelasan: Syaratnya "berat paling banyak 505 gram". K-02 tepat 505 tetap OK karena memakai `<=`.

2. *Kelebihan muatan truk*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Truk | Muatan (kg) | Batas (kg) | Kelebihan (kg) |
   | 2 | TR-1 | 5200 | 5000 |  |
   | 3 | TR-2 | 4800 | 5000 |  |
   | 4 | TR-3 | 5600 | 5000 |  |

   Rumus: `=IF(B2>C2,B2-C2,"")`  
   Hasil: 200, (kosong), 600.  
   Penjelasan: Kalau muatan melebihi batas, `IF` menghitung selisihnya. Kalau tidak, sel dibiarkan tampak kosong dengan `""`, bukan angka 0 atau tulisan "tidak".

**Kesalahan yang sering terjadi:**

- Lupa kutip pada hasil teks (`=IF(B2<=505,OK,Lebih)`), hasilnya `#NAME?`.
- Memberi kutip pada hasil hitungan (`"B2-C2"`), sehingga yang muncul tulisan B2-C2, bukan angkanya.
- Kurang satu kurung tutup atau koma di tempat yang salah. Perhatikan tooltip yang menebalkan argumen aktif.
- Batas diketik di rumus, lalu lupa diubah di semua baris waktu batasnya berganti.

**Pintasan:**

- [[Ctrl+A]]: Setelah mengetik `=IF(`, buka kotak `Function Arguments` untuk mengisi tiap bagian satu per satu.
- [[F4]]: Kunci sel batas (`$F$1`) waktu mengetik syarat.

---

### 3. IFS dan IF bertingkat

URL: `/materi/02-logika/ifs-dan-if-bertingkat`

**Ringkasan:** Kalau hasilnya lebih dari dua kategori, pakai `IF` di dalam `IF` (bertingkat) atau `IFS` yang berisi daftar pasangan syarat-hasil. Excel memeriksa dari syarat pertama dan berhenti di syarat pertama yang benar.

**IF bertingkat**

Bagian `value_if_false` dari `IF` diisi `IF` lagi: `=IF(syarat1,hasil1,IF(syarat2,hasil2,hasil3))`. Artinya: cek syarat1; kalau tidak terpenuhi, cek syarat2; kalau tetap tidak, keluarkan hasil3.

Setiap `IF` membuka satu kurung, jadi di akhir ada beberapa kurung tutup sekaligus.

**IFS**

`IFS` menulis hal yang sama dengan lebih rapi: `=IFS(syarat1,hasil1,syarat2,hasil2,TRUE,hasil3)`. Pasangan terakhir memakai `TRUE` sebagai syarat yang selalu benar, jadi berfungsi sebagai "selain itu".

Tanpa pasangan `TRUE` di akhir, baris yang tidak memenuhi syarat mana pun menghasilkan `#N/A`.

**Urutan syarat itu penting**

Karena Excel berhenti di syarat pertama yang benar, tulis syarat paling ketat dulu. Untuk batas "≥7" dan "≥4.5", cek `>=7` dulu. Kalau `>=4.5` ditulis duluan, nilai 8.9 sudah berhenti di situ dan tidak pernah sampai ke `>=7`.

**Susunan rumus:** `=IFS(logical_test1, value_if_true1, logical_test2, value_if_true2, TRUE, value_else)`

- `logical_test1`: Syarat pertama (paling ketat).
- `value_if_true1`: Hasil kalau syarat pertama benar.
- `logical_test2, value_if_true2`: Pasangan berikutnya; boleh ditambah sesuai jumlah kategori.
- `TRUE, value_else`: Penutup: hasil untuk semua yang tidak memenuhi syarat sebelumnya.

**Contoh:**

1. *Kondisi getaran pompa (IFS)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Pompa | Getaran (mm/s) | Kondisi |
   | 2 | Pompa-1 | 2.1 |  |
   | 3 | Pompa-2 | 5.4 |  |
   | 4 | Pompa-3 | 8.9 |  |

   Rumus: `=IFS(B2>=7,"Bahaya",B2>=4.5,"Waspada",TRUE,"Aman")`  
   Hasil: Aman, Waspada, Bahaya.  
   Penjelasan: Pompa-3 (8.9) berhenti di syarat pertama. Pompa-2 (5.4) gagal syarat pertama, lolos syarat kedua. Pompa-1 (2.1) gagal keduanya, jadi jatuh ke `TRUE` → Aman.

2. *Kelembapan gudang (IF bertingkat)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Ruang | Kelembapan (%) | Keterangan |
   | 2 | Gudang A | 55 |  |
   | 3 | Gudang B | 72 |  |
   | 4 | Gudang C | 64 |  |

   Rumus: `=IF(B2>70,"Terlalu Lembap",IF(B2>=60,"Pantau","Baik"))`  
   Hasil: Baik, Terlalu Lembap, Pantau.  
   Penjelasan: `IF` luar memeriksa `>70`. Kalau tidak, `IF` dalam memeriksa `>=60`. Sisanya Baik. Perhatikan dua kurung tutup di akhir, satu untuk tiap `IF`.

**Kesalahan yang sering terjadi:**

- Menulis syarat longgar duluan, sehingga kategori atas tidak pernah muncul.
- Lupa pasangan `TRUE` di akhir `IFS`, sehingga muncul `#N/A`.
- Kurung tutup kurang atau kelebihan di `IF` bertingkat.
- Batas kategori bolong, misalnya `>70` dan `<60` sehingga angka 60–70 tidak masuk mana pun.

**Pintasan:**

- [[Alt+Enter]]: Pindah baris di dalam rumus panjang supaya pasangan syarat-hasil mudah dibaca.
- [[Ctrl+Shift+U]]: Perlebar atau perkecil `Formula Bar` untuk melihat rumus panjang.

---

### 4. AND dan OR di dalam IF

URL: `/materi/02-logika/and-or-di-if`

**Ringkasan:** `AND` bernilai `TRUE` hanya kalau semua syarat benar. `OR` bernilai `TRUE` kalau minimal satu syarat benar. Keduanya ditaruh di bagian syarat `IF`.

**AND: semua harus benar**

`AND(syarat1, syarat2, …)`. Bayangkan pintu dengan dua kunci: harus dua-duanya terbuka. Satu saja `FALSE`, hasilnya `FALSE`.

**OR: cukup salah satu**

`OR(syarat1, syarat2, …)`. Bayangkan dua pintu: lewat salah satu sudah cukup. Hasilnya `FALSE` hanya kalau semua syarat salah.

**Dipakai di IF**

`AND`/`OR` sendirian hanya menghasilkan `TRUE`/`FALSE`. Supaya keluar kata yang jelas, taruh di bagian pertama `IF`: `=IF(AND(…),"hasil benar","hasil salah")`.

Syarat teks dan angka boleh dicampur di satu `AND`/`OR`, misalnya `AND(B2="Cetak",C2>=4)`.

**Susunan rumus:** `=IF(AND(logical1, logical2), value_if_true, value_if_false)`

- `AND(logical1, logical2)`: `TRUE` kalau semua syarat benar. Ganti dengan `OR` kalau cukup salah satu.
- `value_if_true`: Hasil kalau gabungan syaratnya `TRUE`.
- `value_if_false`: Hasil kalau gabungan syaratnya `FALSE`.

**Contoh:**

1. *Forklift perlu servis besar (AND)*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Forklift | Jam Pakai | Umur (tahun) | Jenis Servis |
   | 2 | FL-1 | 1200 | 3 |  |
   | 3 | FL-2 | 2600 | 4 |  |
   | 4 | FL-3 | 2100 | 7 |  |

   Rumus: `=IF(AND(B2>=2000,C2>=5),"Servis Besar","Rutin")`  
   Hasil: Rutin, Rutin, Servis Besar.  
   Penjelasan: FL-2 jam pakainya tinggi tapi umurnya baru 4 tahun, jadi satu syarat gagal → Rutin. Hanya FL-3 yang memenuhi dua-duanya.

2. *Forklift perlu diperiksa (OR)*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Forklift | Jam Pakai | Umur (tahun) | Pemeriksaan |
   | 2 | FL-1 | 1200 | 3 |  |
   | 3 | FL-2 | 2600 | 4 |  |
   | 4 | FL-3 | 2100 | 7 |  |

   Rumus: `=IF(OR(B2>=2500,C2>=6),"Periksa","Aman")`  
   Hasil: Aman, Periksa, Periksa.  
   Penjelasan: FL-2 lolos lewat jam pakai (2600), FL-3 lewat umur (7). FL-1 gagal keduanya → Aman. Data sama, hasil beda dengan `AND`.

**Kesalahan yang sering terjadi:**

- Menulis syarat gabungan seperti bahasa sehari-hari (`B2>=2000 AND C2>=5`). Excel butuh bentuk fungsi `AND(…, …)`.
- Menulis `AND(B2>=2000,<=3000)`. Setiap syarat harus lengkap: `AND(B2>=2000,B2<=3000)`.
- Tertukar `AND` dengan `OR`. Tanyakan: harus semua, atau cukup salah satu?

**Pintasan:**

- [[Ctrl+A]]: Buka `Function Arguments` setelah mengetik nama fungsi, berguna untuk rumus bersarang.
- [[Ctrl+Enter]]: Isi rumus ke semua sel yang diblok sekaligus.

---

### 5. IFERROR: ganti error dengan nilai pilihanmu

URL: `/materi/02-logika/iferror`

**Ringkasan:** `IFERROR` menjalankan sebuah rumus. Kalau hasilnya error (`#DIV/0!`, `#N/A`, `#VALUE!`, dan lainnya), yang tampil adalah pengganti yang kamu tentukan. Kalau tidak error, hasil rumusnya tampil seperti biasa.

**Kenapa rumus bisa error?**

Error bukan berarti Excel rusak. `#DIV/0!` muncul kalau sebuah angka dibagi 0 atau dibagi sel kosong. `#N/A` muncul kalau data yang dicari tidak ada. `#VALUE!` muncul kalau teks ikut dihitung sebagai angka.

Satu sel error bisa menular: `SUM` dari kolom yang berisi satu `#DIV/0!` ikut menjadi `#DIV/0!`.

**Dua bagian IFERROR**

`IFERROR(value, value_if_error)`: `value` adalah rumus aslimu, `value_if_error` adalah penggantinya. Cara menulis: ketik rumus seperti biasa dulu, cek hasilnya, lalu bungkus dengan `=IFERROR(` di depan dan `,pengganti)` di belakang.

Pengganti boleh angka (`0`), teks dalam kutip (`"-"`), atau `""` supaya sel tampak kosong. Untuk kolom yang nanti dijumlah atau dirata-rata, pakai pengganti angka supaya kolomnya tetap bisa dihitung.

**Taruh paling luar**

Kalau rumusnya gabungan, misalnya `IF` yang di dalamnya ada pembagian, `IFERROR` membungkus seluruh rumus: `=IFERROR(IF(…),0)`. Dengan begitu error dari bagian mana pun tertangkap.

Hati-hati: `IFERROR` menyembunyikan semua jenis error, termasuk error karena salah ketik rumus. Pastikan rumus aslinya sudah benar sebelum dibungkus.

**Susunan rumus:** `=IFERROR(value, value_if_error)`

- `value`: Rumus asli yang mungkin error, misalnya `B2/C2`.
- `value_if_error`: Pengganti kalau `value` error: angka, teks dalam kutip, atau `""`.

**Contoh:**

1. *Kecepatan mesin per jam, ada mesin yang belum jalan*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Mesin | Botol Terisi | Jam Jalan | Botol per Jam |
   | 2 | Filler-1 | 4800 | 8 |  |
   | 3 | Filler-2 | 0 | 0 |  |
   | 4 | Filler-3 | 3500 | 7 |  |

   Rumus: `=IFERROR(B2/C2,0)`  
   Hasil: 600, 0, 500.  
   Penjelasan: Filler-2 belum jalan (jam jalan 0), jadi `B3/C3` adalah pembagian dengan 0 dan menghasilkan `#DIV/0!`. `IFERROR` menggantinya dengan 0, sehingga kolom ini tetap bisa dijumlah.

2. *Rasio reject dengan IF di dalamnya*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Mesin | Reject | Diperiksa | Status Reject |
   | 2 | Filler-1 | 12 | 400 |  |
   | 3 | Filler-2 | 0 | 0 |  |
   | 4 | Filler-3 | 30 | 500 |  |

   Rumus: `=IFERROR(IF(B2/C2>0.05,"Tinggi","Wajar"),"Belum ada data")`  
   Hasil: Wajar, Belum ada data, Tinggi.  
   Penjelasan: Filler-1: 12/400 = 0.03, tidak lebih dari 0.05 → Wajar. Filler-3: 30/500 = 0.06 → Tinggi. Filler-2 dibagi 0, jadi `IF` error, dan karena `IFERROR` ada paling luar, muncul Belum ada data.

**Kesalahan yang sering terjadi:**

- Membungkus rumus yang salah ketik, sehingga kesalahannya tersembunyi dan hasilnya selalu pengganti.
- Memakai pengganti teks (`"-"`) di kolom angka, lalu kolom itu dijumlah atau dirata-rata dan hasilnya keliru.
- Menaruh `IFERROR` hanya di sebagian rumus, sehingga error dari bagian lain tetap muncul.
- Lupa koma sebelum pengganti, atau kurung tutupnya kurang satu.

**Pintasan:**

- [[F2]]: Masuk ke rumus untuk membungkusnya dengan `IFERROR`; [[Home]] membawa kursor ke awal rumus.
- [[Ctrl+D]]: Salin rumus `IFERROR` ke baris-baris di bawahnya.

---

### 6. COUNTIF: hitung yang memenuhi syarat

URL: `/materi/02-logika/countif`

**Ringkasan:** `COUNTIF` menghitung berapa sel di sebuah range yang memenuhi satu syarat, misalnya berapa pengiriman memakai ekspedisi tertentu atau berapa yang terlambat lebih dari sekian hari.

**Dua argumen**

`COUNTIF(range, criteria)`: `range` sel yang diperiksa, `criteria` syaratnya. Hasilnya angka: banyaknya sel yang cocok.

**Kriteria teks**

Teks ditulis dalam kutip: `"Kargo Cepat"`. Besar-kecil huruf tidak dibedakan. Bisa juga merujuk sel yang berisi teks itu, tanpa kutip: `COUNTIF(B2:B6,F2)`.

**Kriteria angka dengan operator**

Untuk "lebih dari 1", operator dan angkanya ditulis bersama di dalam kutip: `">1"`.

Kalau batasnya ada di sel, operator tetap di dalam kutip, lalu disambung ke sel dengan `&`: `">"&D2`. Tanda `&` artinya menyambung teks, jadi Excel membaca `">"` + isi `D2` = `">1"`.

**Susunan rumus:** `=COUNTIF(range, criteria)`

- `range`: Sel yang diperiksa, misalnya `B2:B6`.
- `criteria`: Syarat: teks `"Kargo Cepat"`, angka `0`, operator `">1"`, atau dari sel `">"&D2`.

**Contoh:**

1. *Berapa pengiriman lewat Kargo Cepat?*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Pengiriman | Ekspedisi | Terlambat (hari) |
   | 2 | DO-01 | Kargo Cepat | 0 |
   | 3 | DO-02 | Truk Sendiri | 2 |
   | 4 | DO-03 | Kargo Cepat | 1 |
   | 5 | DO-04 | Kargo Cepat | 0 |
   | 6 | DO-05 | Truk Sendiri | 3 |

   Rumus: `=COUNTIF(B2:B6,"Kargo Cepat")`  
   Hasil: 3.  
   Penjelasan: Excel memeriksa `B2` sampai `B6` dan menghitung yang isinya Kargo Cepat: DO-01, DO-03, DO-04.

2. *Berapa yang terlambat lebih dari batas?*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Pengiriman | Ekspedisi | Terlambat (hari) | Batas (hari) |
   | 2 | DO-01 | Kargo Cepat | 0 | 1 |
   | 3 | DO-02 | Truk Sendiri | 2 |  |
   | 4 | DO-03 | Kargo Cepat | 1 |  |
   | 5 | DO-04 | Kargo Cepat | 0 |  |
   | 6 | DO-05 | Truk Sendiri | 3 |  |

   Rumus: `=COUNTIF(C2:C6,">"&D2)`  
   Hasil: 2.  
   Penjelasan: `D2` berisi 1, jadi kriterianya menjadi `">1"`. Yang lebih dari 1: DO-02 (2) dan DO-05 (3). DO-03 tepat 1 tidak dihitung. Ganti `D2` jadi 0, hasilnya otomatis jadi 3.

**Kesalahan yang sering terjadi:**

- Menulis `">D2"`. Di dalam kutip, D2 dianggap teks biasa, bukan alamat sel. Yang benar `">"&D2`.
- Menulis `>1` tanpa kutip, rumus ditolak Excel.
- Range menyertakan baris judul. Biasanya tidak mengubah hasil, tapi biasakan mulai dari baris data.
- Ada spasi berlebih di data teks, sehingga sel yang kelihatan cocok tidak terhitung.

**Pintasan:**

- [[Ctrl+Shift+Down]]: Blok range dari sel aktif sampai data terakhir.
- [[F4]]: Kunci range kalau rumus `COUNTIF` akan disalin ke sel lain.

---

## Level 3 · Hitung bersyarat

### 1. COUNTIFS: hitung dengan banyak syarat

URL: `/materi/03-hitung-bersyarat/countifs`

**Ringkasan:** `COUNTIFS` menghitung baris yang memenuhi semua syarat sekaligus. Setiap syarat ditulis berpasangan: range yang diperiksa, lalu kriterianya.

**Pasangan range dan kriteria**

`COUNTIFS(criteria_range1, criteria1, criteria_range2, criteria2, …)`. Pasangan pertama: range dan syaratnya. Pasangan kedua: range lain dan syaratnya. Begitu seterusnya.

Sebuah baris dihitung hanya kalau semua pasangan terpenuhi di baris yang sama. Jadi `COUNTIFS` bekerja seperti `AND`.

**Semua range harus sama tinggi**

Kalau range pertama `B2:B6`, range kedua juga harus 5 baris, misalnya `C2:C6`. Range yang beda tinggi menghasilkan `#VALUE!`.

**Kriteria angka**

Sama seperti `COUNTIF`: operator dan angka di dalam kutip (`">=88"`, `"<10"`). Untuk rentang angka, pakai range yang sama dua kali: `B2:B6,">=80",B2:B6,"<=90"`.

**Susunan rumus:** `=COUNTIFS(criteria_range1, criteria1, criteria_range2, criteria2)`

- `criteria_range1`: Range syarat pertama, misalnya kolom area.
- `criteria1`: Syarat untuk range pertama: teks, angka, atau operator dalam kutip.
- `criteria_range2, criteria2`: Pasangan kedua. Tambah pasangan lagi sesuai kebutuhan.

**Contoh:**

1. *Tiket perbaikan urgent di area Cetak*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | No Tiket | Area | Prioritas | Status |
   | 2 | T-01 | Cetak | Urgent | Selesai |
   | 3 | T-02 | Rakit | Biasa | Proses |
   | 4 | T-03 | Cetak | Urgent | Proses |
   | 5 | T-04 | Cetak | Biasa | Selesai |
   | 6 | T-05 | Rakit | Urgent | Proses |

   Rumus: `=COUNTIFS(B2:B6,"Cetak",C2:C6,"Urgent")`  
   Hasil: 2.  
   Penjelasan: Yang areanya Cetak: T-01, T-03, T-04. Dari ketiganya, yang Urgent hanya T-01 dan T-03. T-05 Urgent tapi bukan Cetak, jadi tidak dihitung.

2. *Sampel lolos uji suhu dan kadar air*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Sampel | Suhu Uji (°C) | Kadar Air (%) |
   | 2 | S1 | 85 | 12 |
   | 3 | S2 | 92 | 9 |
   | 4 | S3 | 88 | 8 |
   | 5 | S4 | 95 | 11 |
   | 6 | S5 | 90 | 7 |

   Rumus: `=COUNTIFS(B2:B6,">=88",C2:C6,"<10")`  
   Hasil: 3.  
   Penjelasan: S1 gagal suhu. S4 suhunya cukup tapi kadar airnya 11. Sisanya S2, S3, S5 memenuhi dua syarat.

**Kesalahan yang sering terjadi:**

- Menulis kriteria dulu baru range. Urutannya selalu range, lalu kriteria.
- Range beda tinggi (`B2:B6` dengan `C2:C9`), hasilnya `#VALUE!`.
- Mengira `COUNTIFS` menghitung "salah satu" syarat. Ia menghitung baris yang memenuhi semua syarat.

**Pintasan:**

- [[Ctrl+A]]: Buka `Function Arguments` untuk mengisi pasangan range-kriteria satu per satu.
- [[F4]]: Kunci range sebelum rumus disalin.

---

### 2. SUMIF dan SUMIFS

URL: `/materi/03-hitung-bersyarat/sumif-sumifs`

**Ringkasan:** `SUMIF` menjumlahkan angka di baris yang memenuhi satu syarat. `SUMIFS` untuk banyak syarat. Perbedaan pentingnya: urutan argumennya tidak sama.

**SUMIF: syarat dulu, kolom jumlah di akhir**

`SUMIF(range, criteria, sum_range)`: periksa `range` dengan `criteria`, lalu jumlahkan angka di `sum_range` pada baris yang cocok.

**SUMIFS: kolom jumlah paling depan**

`SUMIFS(sum_range, criteria_range1, criteria1, …)`: kolom yang dijumlah ditulis pertama, lalu pasangan range-kriteria sebanyak yang perlu.

Tips: biasakan pakai `SUMIFS` saja, bahkan untuk satu syarat. Urutannya selalu sama, jadi tidak perlu mengingat dua pola.

**Jangan tertukar**

Kalau `sum_range` di `SUMIFS` ditaruh di akhir seperti `SUMIF`, Excel menganggap kolom teks sebagai kolom yang dijumlah dan hasilnya 0 atau error. Lihat tooltip waktu mengetik: argumen yang tebal adalah yang sedang kamu isi.

**Susunan rumus:** `=SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2)`

- `sum_range`: Kolom angka yang dijumlah. Di `SUMIF`, argumen ini justru paling akhir.
- `criteria_range1`: Kolom yang diperiksa untuk syarat pertama.
- `criteria1`: Syarat pertama.
- `criteria_range2, criteria2`: Pasangan berikutnya (opsional).

**Contoh:**

1. *Total biji plastik yang masuk (SUMIF)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Bahan Baku | Pemasok | Berat (kg) |
   | 2 | Biji Plastik | PT Andal | 500 |
   | 3 | Pigmen | CV Maju | 40 |
   | 4 | Biji Plastik | CV Maju | 300 |
   | 5 | Biji Plastik | PT Andal | 250 |
   | 6 | Pigmen | PT Andal | 60 |

   Rumus: `=SUMIF(A2:A6,"Biji Plastik",C2:C6)`  
   Hasil: 1050 kg.  
   Penjelasan: Baris Biji Plastik: 500 + 300 + 250 = 1050. Kolom yang diperiksa `A2:A6`, kolom yang dijumlah `C2:C6` (paling akhir).

2. *Biji plastik dari PT Andal saja (SUMIFS)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Bahan Baku | Pemasok | Berat (kg) |
   | 2 | Biji Plastik | PT Andal | 500 |
   | 3 | Pigmen | CV Maju | 40 |
   | 4 | Biji Plastik | CV Maju | 300 |
   | 5 | Biji Plastik | PT Andal | 250 |
   | 6 | Pigmen | PT Andal | 60 |

   Rumus: `=SUMIFS(C2:C6,A2:A6,"Biji Plastik",B2:B6,"PT Andal")`  
   Hasil: 750 kg.  
   Penjelasan: Hanya baris yang memenuhi dua syarat: 500 + 250. Perhatikan `C2:C6` sekarang di depan.

**Kesalahan yang sering terjadi:**

- Menaruh `sum_range` di posisi yang salah karena tertukar pola `SUMIF` dan `SUMIFS`.
- `sum_range` dan range syarat beda tinggi.
- Angka di kolom jumlah tersimpan sebagai teks (rata kiri, ada segitiga hijau), sehingga tidak ikut dijumlah.

**Pintasan:**

- [[Ctrl+A]]: Buka `Function Arguments` supaya urutan argumen terlihat jelas.
- [[Alt+=]]: `SUM` biasa untuk mengecek total keseluruhan sebagai pembanding.

---

### 3. AVERAGEIF, AVERAGEIFS, dan #DIV/0!

URL: `/materi/03-hitung-bersyarat/averageif-averageifs`

**Ringkasan:** `AVERAGEIF` dan `AVERAGEIFS` menghitung rata-rata hanya dari baris yang memenuhi syarat. Kalau tidak ada satu pun baris yang cocok, hasilnya `#DIV/0!`.

**Pola sama dengan SUMIF/SUMIFS**

`AVERAGEIF(range, criteria, average_range)`: kolom rata-rata di akhir. `AVERAGEIFS(average_range, criteria_range1, criteria1, …)`: kolom rata-rata di depan. Persis seperti `SUMIF` dan `SUMIFS`.

**Kenapa muncul #DIV/0!?**

Rata-rata = jumlah dibagi banyaknya data. Kalau tidak ada baris yang cocok, banyaknya 0, dan pembagian dengan 0 menghasilkan `#DIV/0!`. Rumusnya tidak salah; datanya memang tidak ada.

Periksa dulu ejaan kriteria. Kalau memang tidak ada data, kamu bisa membungkusnya dengan `IFERROR` untuk menampilkan pengganti.

**Desimal**

Rata-rata sering punya banyak angka di belakang koma. Atur tampilannya dengan tombol `Decrease Decimal` di tab `Home`. Nilai aslinya tidak berubah, hanya tampilannya.

**Susunan rumus:** `=AVERAGEIFS(average_range, criteria_range1, criteria1)`

- `average_range`: Kolom angka yang dirata-rata.
- `criteria_range1`: Kolom yang diperiksa.
- `criteria1`: Syaratnya. Tambah pasangan lain untuk syarat berikutnya.

**Contoh:**

1. *Rata-rata durasi perbaikan listrik (AVERAGEIF)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Teknisi | Jenis Perbaikan | Durasi (menit) |
   | 2 | Dewi | Listrik | 40 |
   | 3 | Eko | Mekanik | 90 |
   | 4 | Dewi | Mekanik | 60 |
   | 5 | Fajar | Listrik | 50 |
   | 6 | Eko | Listrik | 30 |

   Rumus: `=AVERAGEIF(B2:B6,"Listrik",C2:C6)`  
   Hasil: 40 menit.  
   Penjelasan: Baris Listrik: 40, 50, 30. Jumlahnya 120, dibagi 3 baris = 40.

2. *Eko di perbaikan mekanik (AVERAGEIFS)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Teknisi | Jenis Perbaikan | Durasi (menit) |
   | 2 | Dewi | Listrik | 40 |
   | 3 | Eko | Mekanik | 90 |
   | 4 | Dewi | Mekanik | 60 |
   | 5 | Fajar | Listrik | 50 |
   | 6 | Eko | Listrik | 30 |

   Rumus: `=AVERAGEIFS(C2:C6,A2:A6,"Eko",B2:B6,"Mekanik")`  
   Hasil: 90 menit.  
   Penjelasan: Hanya satu baris yang memenuhi dua syarat (Eko + Mekanik), jadi rata-ratanya 90.

3. *Tidak ada yang cocok*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Teknisi | Jenis Perbaikan | Durasi (menit) |
   | 2 | Dewi | Listrik | 40 |
   | 3 | Eko | Mekanik | 90 |
   | 4 | Dewi | Mekanik | 60 |
   | 5 | Fajar | Listrik | 50 |
   | 6 | Eko | Listrik | 30 |

   Rumus: `=AVERAGEIFS(C2:C6,A2:A6,"Fajar",B2:B6,"Mekanik")`  
   Hasil: `#DIV/0!`.  
   Penjelasan: Fajar tidak pernah mengerjakan perbaikan mekanik, jadi tidak ada angka untuk dirata-rata.

**Kesalahan yang sering terjadi:**

- Menganggap `#DIV/0!` sebagai rumus rusak. Cek dulu: memang tidak ada data yang cocok, atau kriterianya salah ketik?
- Tertukar posisi `average_range` antara `AVERAGEIF` dan `AVERAGEIFS`.
- Membulatkan dengan mengetik ulang angkanya. Atur desimal lewat format saja.

**Pintasan:**

- [[Ctrl+1]]: Buka `Format Cells` untuk mengatur jumlah desimal.
- [[Ctrl+Shift+!]]: Format angka dengan dua desimal dan pemisah ribuan.

---

### 4. MAXIFS dan MINIFS

URL: `/materi/03-hitung-bersyarat/maxifs-minifs`

**Ringkasan:** `MAXIFS` mencari angka terbesar dan `MINIFS` angka terkecil, tapi hanya dari baris yang memenuhi syarat. Polanya sama dengan `SUMIFS`: kolom angka di depan.

**Bentuknya**

`MAXIFS(max_range, criteria_range1, criteria1, …)` dan `MINIFS(min_range, criteria_range1, criteria1, …)`. Kolom angka yang dicari nilai terbesar/terkecilnya ditulis paling depan.

Kedua fungsi ini ada di Excel 2021. Di Excel versi lama (2016 ke bawah) tidak ada, dan hasilnya `#NAME?`.

**Kalau tidak ada yang cocok**

Berbeda dengan rata-rata, `MAXIFS`/`MINIFS` menghasilkan 0 kalau tidak ada baris yang cocok, bukan error. Hati-hati: angka 0 itu bisa disangka data asli.

**Susunan rumus:** `=MAXIFS(max_range, criteria_range1, criteria1)`

- `max_range`: Kolom angka. Untuk `MINIFS` namanya `min_range`.
- `criteria_range1`: Kolom yang diperiksa.
- `criteria1`: Syaratnya. Pasangan lain boleh ditambah.

**Contoh:**

1. *Suhu tertinggi Chiller A*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Ruang Pendingin | Jam Cek | Suhu (°C) |
   | 2 | Chiller A | 08.00 | 4 |
   | 3 | Chiller B | 08.00 | 6 |
   | 4 | Chiller A | 12.00 | 7 |
   | 5 | Chiller B | 12.00 | 3 |
   | 6 | Chiller A | 16.00 | 5 |

   Rumus: `=MAXIFS(C2:C6,A2:A6,"Chiller A")`  
   Hasil: 7 °C.  
   Penjelasan: Suhu Chiller A: 4, 7, 5. Yang terbesar 7. Angka 6 milik Chiller B, jadi diabaikan.

2. *Suhu terendah Chiller B*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Ruang Pendingin | Jam Cek | Suhu (°C) |
   | 2 | Chiller A | 08.00 | 4 |
   | 3 | Chiller B | 08.00 | 6 |
   | 4 | Chiller A | 12.00 | 7 |
   | 5 | Chiller B | 12.00 | 3 |
   | 6 | Chiller A | 16.00 | 5 |

   Rumus: `=MINIFS(C2:C6,A2:A6,"Chiller B")`  
   Hasil: 3 °C.  
   Penjelasan: Suhu Chiller B: 6 dan 3. Yang terkecil 3. Kalau kriterianya "Chiller C" (tidak ada), hasilnya 0.

**Kesalahan yang sering terjadi:**

- Menaruh kolom angka di akhir seperti `SUMIF`. Di `MAXIFS`/`MINIFS` selalu di depan.
- Membaca hasil 0 sebagai data asli, padahal artinya tidak ada baris yang cocok.
- Memakai `MAX` biasa lalu memilih manual. `MAX` tidak peduli syarat.

**Pintasan:**

- [[Ctrl+Shift+L]]: Filter manual untuk mengecek hasil: saring satu ruang, lalu lihat angkanya.
- [[F4]]: Kunci range sebelum rumus disalin.

---

### 5. Kriteria dari sel dan mengunci rentang

URL: `/materi/03-hitung-bersyarat/kriteria-dari-sel`

**Ringkasan:** Supaya satu rumus bisa disalin ke seluruh tabel rekap, kriterianya diambil dari sel (bukan diketik) dan range datanya dikunci dengan `$`.

**Kriteria dari sel**

Daripada `"PT Andal"`, rujuk sel yang berisi nama itu, misalnya `C2`. Waktu rumus disalin ke bawah, `C2` bergeser jadi `C3`, `C4`, jadi tiap baris rekap memakai kriterianya sendiri.

Untuk operator, operatornya tetap di dalam kutip lalu disambung dengan `&`: `">="&D2`.

**Mengunci range data**

Range data (`$A$2:$A$6`, `$B$2:$B$6`) harus dikunci. Kalau tidak, waktu disalin ke bawah range ikut turun dan sebagian data terlewat.

Untuk tabel rekap dua arah (kriteria di kolom kiri dan baris atas), pakai referensi campuran: `$C2` untuk kriteria di kolom, `D$1` untuk kriteria di baris.

**Range terbatas atau kolom penuh**

Range bisa ditulis terbatas (`$A$2:$A$6`) atau kolom penuh (`A:A`). Kolom penuh tidak perlu dikunci barisnya dan otomatis ikut data baru, tapi pastikan tidak ada angka lain di kolom itu (misalnya baris total) yang ikut terhitung.

**Susunan rumus:** `=SUMIF($A$2:$A$6, C2, $B$2:$B$6)`

- `$A$2:$A$6`: Range syarat, dikunci supaya tidak bergeser.
- `C2`: Kriteria dari sel, tidak dikunci supaya ikut turun per baris rekap.
- `$B$2:$B$6`: Range yang dijumlah, juga dikunci.
- `">="&D2`: Bentuk kriteria operator dari sel: operator di kutip, `&`, lalu sel.

**Contoh:**

1. *Rekap berat per pemasok, satu rumus untuk semua*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Pemasok | Berat (kg) | Rekap Pemasok | Total (kg) |
   | 2 | PT Andal | 500 | PT Andal |  |
   | 3 | CV Maju | 40 | CV Maju |  |
   | 4 | CV Maju | 300 | UD Jaya |  |
   | 5 | PT Andal | 250 |  |  |
   | 6 | UD Jaya | 60 |  |  |

   Rumus: `=SUMIF($A$2:$A$6,C2,$B$2:$B$6)`  
   Hasil: `D2` = 750, `D3` = 340, `D4` = 60.  
   Penjelasan: Ketik di `D2`, salin ke `D3:D4`. Range data tetap karena dikunci, kriteria bergeser dari `C2` ke `C3` dan `C4`. Tidak ada nama pemasok yang diketik di rumus.

2. *Berapa kiriman di atas batas minimal?*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Pemasok | Berat (kg) | Minimal (kg) | Jumlah Kiriman |
   | 2 | PT Andal | 500 | 100 |  |
   | 3 | CV Maju | 40 |  |  |
   | 4 | CV Maju | 300 |  |  |
   | 5 | PT Andal | 250 |  |  |
   | 6 | UD Jaya | 60 |  |  |

   Rumus: `=COUNTIF($B$2:$B$6,">="&C2)`  
   Hasil: 3.  
   Penjelasan: `C2` berisi 100, jadi kriterianya `">=100"`: 500, 300, dan 250. Ganti `C2` menjadi 300, hasilnya langsung 2.

**Kesalahan yang sering terjadi:**

- Range data tidak dikunci, sehingga baris rekap di bawah menghitung range yang sudah turun.
- Kriteria ikut dikunci (`$C$2`), sehingga semua baris rekap menampilkan hasil yang sama.
- Menulis `">=C2"`, sehingga C2 dibaca sebagai teks. Yang benar `">="&C2`.
- Memakai kolom penuh padahal di kolom yang sama ada baris total, sehingga total ikut terhitung dua kali.

**Pintasan:**

- [[F4]]: Ganti jenis kunci alamat yang sedang diketik.
- [[Ctrl+D]]: Salin rumus rekap ke baris-baris di bawahnya.
- [[Ctrl+R]]: Salin rumus rekap ke kolom-kolom di kanannya.

---

## Level 4 · Cari data

### 1. VLOOKUP: cari kode, ambil data di sebelahnya

URL: `/materi/04-cari-data/vlookup`

**Ringkasan:** `VLOOKUP` mencari sebuah nilai di kolom paling kiri tabel, lalu mengambil isi kolom lain di baris yang sama. Cocok untuk mengambil nama, lokasi, atau harga dari sebuah kode.

**Cara kerjanya**

Bayangkan buku telepon: kamu mencari nama di kolom pertama, lalu membaca nomornya di kolom sebelah. `VLOOKUP` melakukan hal yang sama, dari atas ke bawah (V = vertical).

Syarat utamanya: kolom yang dicari harus kolom paling kiri dari tabel yang kamu blok.

**Nomor kolom**

Argumen ketiga adalah nomor kolom yang diambil, dihitung dari kolom paling kiri tabel yang diblok (bukan dari kolom `A` lembar). Kolom paling kiri = 1, sebelahnya = 2, dan seterusnya.

**FALSE dan #N/A**

Argumen keempat isi `FALSE` supaya Excel mencari yang sama persis. Kalau dikosongkan, Excel memakai pencocokan perkiraan dan bisa mengambil baris yang salah tanpa memberi tanda.

Kalau nilai yang dicari tidak ada, hasilnya `#N/A`. Biasanya karena salah ketik, ada spasi berlebih, atau angka yang tersimpan sebagai teks.

Kalau rumus mau disalin ke bawah, kunci tabelnya dengan `$` (misalnya `$A$2:$D$4`).

**Susunan rumus:** `=VLOOKUP(lookup_value, table_array, col_index_num, FALSE)`

- `lookup_value`: Nilai yang dicari, misalnya kode mesin atau sel yang berisi kode.
- `table_array`: Tabel data. Kolom paling kirinya harus kolom kode.
- `col_index_num`: Kolom ke berapa yang diambil, dihitung dari kiri tabel (kolom kode = 1).
- `FALSE`: Cocok persis. Hampir selalu isi `FALSE`.

**Contoh:**

1. *Lokasi mesin dari kodenya*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Kode Mesin | Nama Mesin | Lokasi | Tahun Beli |
   | 2 | M-101 | Mesin Injeksi | Hall 1 | 2018 |
   | 3 | M-102 | Mesin Blow | Hall 2 | 2020 |
   | 4 | M-103 | Mesin Potong | Hall 1 | 2016 |

   Rumus: `=VLOOKUP("M-102",A2:D4,3,FALSE)`  
   Hasil: Hall 2.  
   Penjelasan: Excel mencari M-102 di kolom `A`, ketemu di baris 3, lalu mengambil kolom ke-3 tabel (Lokasi). Ganti 3 dengan 4 untuk Tahun Beli (2020).

2. *Kode yang tidak ada*

   | | A | B | C | D |
   |---|---|---|---|---|
   | 1 | Kode Mesin | Nama Mesin | Lokasi | Tahun Beli |
   | 2 | M-101 | Mesin Injeksi | Hall 1 | 2018 |
   | 3 | M-102 | Mesin Blow | Hall 2 | 2020 |
   | 4 | M-103 | Mesin Potong | Hall 1 | 2016 |

   Rumus: `=VLOOKUP("M-110",A2:D4,2,FALSE)`  
   Hasil: `#N/A`.  
   Penjelasan: M-110 tidak ada di kolom kode. `#N/A` artinya "tidak ketemu", bukan rumusnya rusak. Cek ejaan kode dan pastikan tidak ada spasi di depan atau belakang.

**Kesalahan yang sering terjadi:**

- Kolom kode bukan kolom paling kiri tabel yang diblok, hasilnya `#N/A`.
- Menghitung nomor kolom dari kolom `A` lembar, padahal tabelnya mulai dari kolom lain.
- Lupa `FALSE`, sehingga Excel mengambil baris yang salah tanpa memberi error.
- Tabel tidak dikunci `$` waktu rumus disalin, sehingga range tabel ikut turun dan baris atas terlewat.

**Pintasan:**

- [[F4]]: Kunci `table_array` sebelum rumus disalin.
- [[Ctrl+F]]: Cari kode di lembar untuk mengecek apakah memang ada.

---

### 2. XLOOKUP: cari di mana saja, ambil dari mana saja

URL: `/materi/04-cari-data/xlookup`

**Ringkasan:** `XLOOKUP` adalah versi baru yang lebih fleksibel: kolom yang dicari dan kolom yang diambil ditulis terpisah, jadi bisa mencari ke kiri, tidak perlu menghitung nomor kolom, dan bisa memberi pengganti kalau tidak ketemu.

**Tiga argumen wajib**

`XLOOKUP(lookup_value, lookup_array, return_array)`: apa yang dicari, di kolom mana mencarinya, dan dari kolom mana hasilnya diambil.

Defaultnya sudah cocok persis, jadi tidak perlu `FALSE` seperti `VLOOKUP`. `lookup_array` dan `return_array` harus sama tinggi.

**Bisa mencari ke kiri**

Karena kolom hasil ditulis sendiri, kolom hasil boleh ada di kiri kolom yang dicari. Ini tidak bisa dilakukan `VLOOKUP`.

**if_not_found**

Argumen keempat berisi pengganti kalau tidak ketemu, misalnya `"Belum terdaftar"` atau `0`. Untuk kolom angka, pakai pengganti angka supaya kolomnya tetap bisa dijumlah.

Kunci `lookup_array` dan `return_array` dengan `$` kalau rumus akan disalin.

**Susunan rumus:** `=XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)`

- `lookup_value`: Nilai yang dicari.
- `lookup_array`: Satu kolom tempat mencari nilai itu.
- `return_array`: Satu kolom tempat hasil diambil; boleh di kiri atau kanan.
- `if_not_found`: Opsional: pengganti kalau tidak ketemu. Tanpa ini hasilnya `#N/A`.

**Contoh:**

1. *Sertifikasi operator dari ID-nya*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Nama Operator | ID Operator | Sertifikasi |
   | 2 | Rina | OP-07 | Forklift |
   | 3 | Sigit | OP-12 | Crane |
   | 4 | Tari | OP-15 | Las |

   Rumus: `=XLOOKUP("OP-12",B2:B4,C2:C4)`  
   Hasil: Crane.  
   Penjelasan: Cari OP-12 di kolom `B`, ambil isi kolom `C` di baris yang sama.

2. *Mencari ke kiri: nama dari ID*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Nama Operator | ID Operator | Sertifikasi |
   | 2 | Rina | OP-07 | Forklift |
   | 3 | Sigit | OP-12 | Crane |
   | 4 | Tari | OP-15 | Las |

   Rumus: `=XLOOKUP("OP-15",B2:B4,A2:A4)`  
   Hasil: Tari.  
   Penjelasan: Kolom nama (`A`) ada di kiri kolom ID (`B`). Dengan `VLOOKUP` ini tidak bisa; dengan `XLOOKUP` cukup tulis `A2:A4` sebagai `return_array`.

3. *ID yang belum terdaftar*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Nama Operator | ID Operator | Sertifikasi |
   | 2 | Rina | OP-07 | Forklift |
   | 3 | Sigit | OP-12 | Crane |
   | 4 | Tari | OP-15 | Las |

   Rumus: `=XLOOKUP("OP-20",B2:B4,A2:A4,"Belum terdaftar")`  
   Hasil: Belum terdaftar.  
   Penjelasan: OP-20 tidak ada. Tanpa argumen keempat hasilnya `#N/A`; dengan argumen keempat muncul pesan yang lebih jelas.

**Kesalahan yang sering terjadi:**

- `lookup_array` dan `return_array` beda tinggi (misalnya `B2:B4` dengan `A2:A9`), hasilnya `#VALUE!`.
- Memblok seluruh tabel sebagai `return_array` padahal yang dibutuhkan satu kolom.
- Pengganti teks (`"-"`) di kolom angka, sehingga kolom itu tidak bisa dijumlah dengan benar. Pakai `0`.
- Membuka file di Excel 2016 atau lebih lama: `XLOOKUP` belum ada dan muncul `#NAME?`.

**Pintasan:**

- [[F4]]: Kunci `lookup_array` dan `return_array` sebelum rumus disalin.
- [[Ctrl+Shift+Down]]: Blok satu kolom dari sel aktif sampai data terakhir.

---

### 3. MATCH dan INDEX+MATCH

URL: `/materi/04-cari-data/match-dan-index`

**Ringkasan:** `MATCH` memberi tahu posisi (baris ke berapa) sebuah nilai di dalam range. `INDEX` mengambil isi di posisi tertentu. Digabung, keduanya bisa mencari ke arah mana saja, termasuk ke kiri.

**MATCH: di urutan ke berapa?**

`MATCH(lookup_value, lookup_array, 0)` menghasilkan angka posisi, bukan isinya. Kalau nilai ada di sel ketiga range, hasilnya 3. Angka `0` di akhir artinya cocok persis.

**INDEX: ambil isi di posisi itu**

`INDEX(array, row_num)` mengambil isi sel ke-`row_num` dari array. `INDEX(C2:C4,2)` mengambil sel kedua, yaitu `C3`.

**Digabung**

Taruh `MATCH` di tempat `row_num`: `INDEX(kolom_hasil, MATCH(nilai, kolom_cari, 0))`. `MATCH` menemukan posisinya, `INDEX` mengambil isinya dari kolom lain.

Kolom hasil boleh di kiri atau kanan kolom cari, asalkan keduanya mulai dari baris yang sama dan sama tinggi.

**Susunan rumus:** `=INDEX(array, MATCH(lookup_value, lookup_array, 0))`

- `array`: Kolom tempat hasil diambil.
- `lookup_value`: Nilai yang dicari.
- `lookup_array`: Kolom tempat nilai itu dicari; harus sejajar dengan `array`.
- `0`: Jenis pencocokan `MATCH`: `0` = cocok persis.

**Contoh:**

1. *Posisi alat ukur di daftar (MATCH)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Kode Alat | Nama Alat | Interval Kalibrasi (bulan) |
   | 2 | AL-01 | Jangka Sorong | 6 |
   | 3 | AL-02 | Mikrometer | 12 |
   | 4 | AL-03 | Timbangan Digital | 3 |

   Rumus: `=MATCH("AL-03",A2:A4,0)`  
   Hasil: 3.  
   Penjelasan: AL-03 adalah isi ketiga dari range `A2:A4` (di baris lembar 4). `MATCH` menghitung posisi di dalam range, bukan nomor baris lembar.

2. *Ambil isi ke-2 (INDEX)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Kode Alat | Nama Alat | Interval Kalibrasi (bulan) |
   | 2 | AL-01 | Jangka Sorong | 6 |
   | 3 | AL-02 | Mikrometer | 12 |
   | 4 | AL-03 | Timbangan Digital | 3 |

   Rumus: `=INDEX(C2:C4,2)`  
   Hasil: 12.  
   Penjelasan: Sel kedua dari `C2:C4` adalah `C3`, interval kalibrasi Mikrometer.

3. *Nama alat dari kodenya (INDEX+MATCH)*

   | | A | B | C |
   |---|---|---|---|
   | 1 | Kode Alat | Nama Alat | Interval Kalibrasi (bulan) |
   | 2 | AL-01 | Jangka Sorong | 6 |
   | 3 | AL-02 | Mikrometer | 12 |
   | 4 | AL-03 | Timbangan Digital | 3 |

   Rumus: `=INDEX(B2:B4,MATCH("AL-03",A2:A4,0))`  
   Hasil: Timbangan Digital.  
   Penjelasan: `MATCH` menghasilkan 3, lalu `INDEX(B2:B4,3)` mengambil isi ketiga kolom Nama Alat.

**Kesalahan yang sering terjadi:**

- Lupa `0` di `MATCH`, sehingga Excel memakai pencocokan perkiraan dan posisinya bisa salah.
- Kolom `INDEX` dan kolom `MATCH` mulai di baris berbeda (`B2:B4` dengan `A3:A5`), hasilnya bergeser satu baris.
- Mengira `MATCH` mengembalikan isi sel. `MATCH` hanya memberi angka posisi.

**Pintasan:**

- [[F4]]: Kunci kedua range sebelum rumus disalin.
- [[F9]]: Saat mengedit rumus, blok bagian `MATCH(…)` lalu tekan [[F9]] untuk melihat angkanya; tekan [[Esc]] supaya rumus tidak berubah.

---
