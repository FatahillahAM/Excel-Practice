import type { Lesson } from "@/core/content/level-module";

/**
 * Level 1 "Fondasi" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions
 * (other columns, other names), so no lesson gives away an answer.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "rumus-dan-alamat-sel",
    title: "Rumus dan alamat sel",
    summary:
      "Rumus adalah perintah hitung yang kamu ketik di sel, selalu diawali `=`. Isinya bukan angka mati, tapi alamat sel seperti `B2`, jadi hasilnya ikut berubah waktu datanya diubah.",
    sections: [
      {
        heading: "Alamat sel itu apa?",
        paragraphs: [
          "Lembar Excel itu kotak-kotak. Kolom diberi huruf (`A`, `B`, `C`, …) dan baris diberi angka (`1`, `2`, `3`, …). Pertemuan kolom dan baris disebut sel, dan namanya gabungan huruf kolom + angka baris. Sel di kolom `B` baris `2` namanya `B2`.",
          "Kalau kamu klik satu sel, alamatnya muncul di `Name Box` (kotak kecil di kiri atas, di sebelah kiri `Formula Bar`). Biasakan lihat ke situ supaya tidak salah sel.",
        ],
      },
      {
        heading: "Cara menulis rumus",
        paragraphs: [
          "1) Klik sel tempat hasil mau muncul. 2) Ketik `=`. 3) Klik sel pertama (Excel menulis alamatnya sendiri), ketik operator, lalu klik sel berikutnya. 4) Tekan [[Enter]].",
          "Operator dasar: `+` tambah, `-` kurang, `*` kali, `/` bagi. Tanda kali di Excel itu bintang `*`, bukan huruf x.",
          "Sel yang berisi rumus menampilkan hasilnya. Rumus aslinya bisa dilihat di `Formula Bar` waktu sel itu diklik, atau tekan [[F2]] untuk masuk mode edit.",
        ],
      },
      {
        heading: "Urutan hitung",
        paragraphs: [
          "Excel mengikuti urutan matematika: kali dan bagi dulu, baru tambah dan kurang. Jadi `=10-4/2` hasilnya 8, bukan 3.",
          "Kalau mau bagian tertentu dihitung duluan, bungkus dengan kurung: `=(10-4)/2` hasilnya 3. Kalau ragu, pakai kurung saja; kurung tidak pernah merugikan.",
        ],
      },
    ],
    syntax: {
      formula: "=B2*C2",
      args: [
        { name: "=", explain: "Tanda bahwa isi sel ini rumus. Tanpa `=`, Excel menganggapnya teks biasa." },
        { name: "B2", explain: "Alamat sel pertama: kolom `B`, baris `2`. Excel mengambil angka yang ada di sel itu." },
        { name: "*", explain: "Operator. Bisa diganti `+`, `-`, atau `/` sesuai hitungan yang kamu mau." },
        { name: "C2", explain: "Alamat sel kedua. Kalau isi `C2` diubah, hasil rumus langsung ikut berubah." },
      ],
    },
    examples: [
      {
        title: "Output mesin dalam satu shift kerja",
        table: {
          headers: ["Mesin", "Jam Jalan", "Output per Jam", "Total Output"],
          rows: [
            ["Press-01", 7, 45, ""],
            ["Press-02", 8, 40, ""],
            ["Press-03", 6, 50, ""],
          ],
        },
        formula: "=B2*C2",
        result: "`D2` berisi 315.",
        note: "Rumus diketik di `D2`: jam jalan Press-01 (7) dikali output per jam (45). Untuk baris lain cukup salin rumusnya ke bawah (lihat topik Isi cepat): `D3` jadi 320 dan `D4` jadi 300.",
      },
      {
        title: "Berat bahan per karung setelah susut",
        table: {
          headers: ["Bahan", "Berat Awal (kg)", "Susut (kg)", "Jumlah Karung"],
          rows: [["Biji Plastik PP", 120, 6, 3]],
        },
        formula: "=(B2-C2)/D2",
        result: "38 kg per karung.",
        note: "Kurung membuat Excel mengurangi dulu (120 − 6 = 114), baru membagi 3. Tanpa kurung, `=B2-C2/D2` menghitung 6 / 3 = 2 dulu, lalu 120 − 2 = 118. Salah besar.",
      },
    ],
    mistakes: [
      "Lupa mengetik `=` di depan, jadi yang muncul tulisan `B2*C2`, bukan hasil hitungan.",
      "Mengetik angkanya langsung (`=7*45`). Hasilnya benar sekarang, tapi tidak ikut berubah kalau data diganti.",
      "Memakai huruf `x` untuk kali. Excel hanya mengenal `*`.",
      "Lupa kurung, sehingga pembagian dihitung lebih dulu dari pengurangan.",
    ],
    shortcuts: [
      { keys: "Enter", explain: "Selesai mengetik rumus dan pindah ke sel bawahnya." },
      { keys: "F2", explain: "Edit rumus di sel aktif; alamat yang dipakai diberi warna di lembar." },
      { keys: "Esc", explain: "Batal mengetik, isi sel kembali seperti semula." },
    ],
  },
  {
    id: "referensi-relatif-absolut",
    title: "Referensi relatif, absolut, dan campuran",
    summary:
      "Waktu rumus disalin, alamat sel di dalamnya ikut bergeser. Tanda `$` mengunci kolom, baris, atau keduanya supaya alamat itu tidak ikut bergeser.",
    sections: [
      {
        heading: "Relatif: ikut bergeser",
        paragraphs: [
          "Alamat biasa seperti `B2` disebut relatif. Kalau rumus `=B2*C2` di `D2` disalin ke `D3`, Excel menggesernya jadi `=B3*C3`. Ini yang kita mau untuk hitungan per baris.",
        ],
      },
      {
        heading: "Absolut: dikunci total",
        paragraphs: [
          "Kadang ada satu sel yang dipakai semua baris, misalnya tarif atau kurs yang ditaruh di satu sel saja. Kalau ikut bergeser, baris berikutnya malah menunjuk sel kosong.",
          "Solusinya tanda `$`: `$D$2` artinya kolom `D` dikunci dan baris `2` dikunci. Disalin ke mana pun, tetap `$D$2`.",
          "Cara cepat: waktu mengetik rumus, taruh kursor di alamat itu lalu tekan [[F4]]. Tekan sekali `$D$2`, dua kali `D$2`, tiga kali `$D2`, empat kali kembali `D2`.",
        ],
      },
      {
        heading: "Campuran: kunci salah satu",
        paragraphs: [
          "`$A2` mengunci kolom saja (baris boleh bergeser). `B$1` mengunci baris saja (kolom boleh bergeser).",
          "Ini dipakai untuk tabel dua arah: judul baris ada di kolom `A`, judul kolom ada di baris `1`, dan satu rumus disalin ke seluruh kotak.",
        ],
      },
    ],
    syntax: {
      formula: "=B2*$D$2",
      args: [
        { name: "B2", explain: "Relatif: waktu disalin ke bawah jadi `B3`, `B4`, dan seterusnya." },
        { name: "$D$2", explain: "Absolut: kolom dan baris dikunci, selalu menunjuk sel `D2`." },
        { name: "$A2 / B$1", explain: "Campuran: `$` hanya di depan bagian yang dikunci (kolom atau baris)." },
      ],
    },
    examples: [
      {
        title: "Biaya lembur dengan satu tarif",
        table: {
          headers: ["Operator", "Jam Lembur", "Biaya Lembur (ribu Rp)", "Tarif per Jam (ribu Rp)"],
          rows: [
            ["Andi", 4, "", 30],
            ["Budi", 6, "", ""],
            ["Citra", 2, "", ""],
          ],
        },
        formula: "=B2*$D$2",
        result: "`C2` = 120, `C3` = 180, `C4` = 60.",
        note: "Ketik di `C2`, lalu salin ke bawah. `B2` bergeser jadi `B3` dan `B4`, sedangkan `$D$2` tetap menunjuk tarif. Tanpa `$`, `C3` akan menghitung `B3*D3`, dan `D3` kosong, jadi hasilnya 0.",
      },
      {
        title: "Tabel berat kiriman: berat per pcs × jumlah pcs",
        table: {
          headers: ["Berat/pcs (kg)", 10, 20, 30],
          rows: [
            [0.5, "", "", ""],
            [1, "", "", ""],
            [2, "", "", ""],
          ],
        },
        formula: "=$A2*B$1",
        result: "`B2` = 5, `C3` = 20, `D4` = 60.",
        note: "Baris 1 berisi jumlah pcs (angka 10, 20, 30), kolom `A` berisi berat per pcs. Ketik rumus di `B2`, salin ke kanan lalu ke bawah sampai `D4`. `$A2` selalu ambil kolom `A` (berat), `B$1` selalu ambil baris 1 (jumlah pcs). Satu rumus mengisi sembilan sel.",
      },
    ],
    mistakes: [
      "Lupa `$` pada sel tarif, sehingga baris kedua dan seterusnya bernilai 0 atau salah.",
      "Mengunci semuanya (`$B$2`) padahal harus bergeser, sehingga semua baris menampilkan hasil yang sama.",
      "Mengetik `$` di posisi yang salah untuk tabel dua arah. Ingat: `$` menempel di depan bagian yang mau dikunci.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Ganti-ganti jenis kunci alamat yang sedang diketik: `$D$2` → `D$2` → `$D2` → `D2`." },
      { keys: "Fn+F4", explain: "Sama dengan [[F4]] di laptop yang tombol F-nya dipakai untuk volume atau layar." },
    ],
  },
  {
    id: "isi-cepat",
    title: "Isi cepat: fill handle, Ctrl+D, Ctrl+Enter",
    summary:
      "Rumus cukup ditulis sekali, lalu disalin ke baris lain. Ada tiga cara cepat: tarik atau klik dua kali fill handle, [[Ctrl+D]], dan [[Ctrl+Enter]].",
    sections: [
      {
        heading: "Fill handle",
        paragraphs: [
          "Klik sel yang berisi rumus. Di pojok kanan bawah sel ada kotak kecil, namanya fill handle. Kursor berubah jadi tanda plus hitam waktu diarahkan ke situ.",
          "Tarik kotak itu ke bawah sampai baris terakhir, atau klik dua kali supaya Excel mengisi sendiri sampai baris terakhir data di sebelahnya.",
        ],
      },
      {
        heading: "Ctrl+D: salin dari atas",
        paragraphs: [
          "Blok sel yang berisi rumus beserta sel-sel kosong di bawahnya, lalu tekan [[Ctrl+D]]. Isi sel paling atas disalin ke semua sel yang diblok. [[Ctrl+R]] melakukan hal yang sama ke arah kanan.",
        ],
      },
      {
        heading: "Ctrl+Enter: isi banyak sel sekaligus",
        paragraphs: [
          "Blok dulu semua sel tujuan, ketik rumus untuk sel pertama (sel yang putih di dalam blok), lalu tekan [[Ctrl+Enter]], bukan [[Enter]]. Rumus masuk ke semua sel yang diblok, dengan alamat yang bergeser seperti kalau disalin.",
        ],
      },
    ],
    syntax: {
      formula: "=B2*C2",
      args: [
        { name: "Sel pertama", explain: "Tulis rumus untuk baris pertama data saja." },
        { name: "Salin", explain: "Pakai fill handle, [[Ctrl+D]], atau [[Ctrl+Enter]]. Alamat relatif bergeser per baris." },
        { name: "Cek", explain: "Klik sel paling bawah dan lihat `Formula Bar`: alamatnya harus menunjuk baris itu sendiri." },
      ],
    },
    examples: [
      {
        title: "Total berat muatan per truk (fill handle)",
        table: {
          headers: ["Truk", "Jumlah Palet", "Berat per Palet (kg)", "Total Berat (kg)"],
          rows: [
            ["TR-1", 12, 450, ""],
            ["TR-2", 10, 500, ""],
            ["TR-3", 8, 475, ""],
          ],
        },
        formula: "=B2*C2",
        result: "`D2` = 5400, `D3` = 5000, `D4` = 3800.",
        note: "Ketik rumus di `D2`, tekan [[Enter]], klik lagi `D2`, lalu klik dua kali fill handle. Excel mengisi `D3` dengan `=B3*C3` dan `D4` dengan `=B4*C4`.",
      },
      {
        title: "Isi akhir tangki (Ctrl+Enter)",
        table: {
          headers: ["Tangki", "Isi Awal (liter)", "Tambah (liter)", "Isi Akhir (liter)"],
          rows: [
            ["T-01", 200, 50, ""],
            ["T-02", 150, 80, ""],
            ["T-03", 300, 20, ""],
          ],
        },
        formula: "=B2+C2",
        result: "`D2` = 250, `D3` = 230, `D4` = 320.",
        note: "Blok `D2:D4`, ketik `=B2+C2` (untuk sel pertama), lalu tekan [[Ctrl+Enter]]. Ketiga sel terisi sekaligus dan masing-masing menunjuk barisnya sendiri.",
      },
    ],
    mistakes: [
      "Klik dua kali fill handle tapi kolom di sebelahnya ada sel kosong, jadi pengisian berhenti di tengah.",
      "Menekan [[Enter]] biasa setelah memblok banyak sel, sehingga hanya sel pertama yang terisi.",
      "Menyalin rumus yang butuh sel terkunci tanpa `$`, sehingga baris bawah menunjuk sel yang salah.",
    ],
    shortcuts: [
      { keys: "Ctrl+D", explain: "Salin isi sel paling atas ke sel-sel yang diblok di bawahnya." },
      { keys: "Ctrl+R", explain: "Salin isi sel paling kiri ke sel-sel yang diblok di kanannya." },
      { keys: "Ctrl+Enter", explain: "Masukkan isi yang sedang diketik ke semua sel yang diblok." },
      { keys: "Ctrl+Shift+Down", explain: "Blok dari sel aktif sampai sel terisi terakhir di bawahnya." },
    ],
  },
  {
    id: "fungsi-dasar",
    title: "SUM, AVERAGE, COUNTA, MAX, MIN, dan porsi persen",
    summary:
      "Fungsi adalah rumus siap pakai. Lima yang paling sering: `SUM` (jumlah), `AVERAGE` (rata-rata), `COUNTA` (banyak sel terisi), `MAX` (terbesar), dan `MIN` (terkecil).",
    sections: [
      {
        heading: "Bentuk fungsi",
        paragraphs: [
          "Semua fungsi ditulis `=NAMA(isi)`. Isinya biasanya range, yaitu sekumpulan sel dari sel awal sampai sel akhir yang dipisah titik dua: `B2:B6` artinya `B2`, `B3`, `B4`, `B5`, `B6`.",
          "Cara mengetik: `=SUM(` → blok range dengan mouse → `)` → [[Enter]]. Excel menulis alamat range-nya sendiri.",
        ],
      },
      {
        heading: "Lima fungsi dasar",
        paragraphs: [
          "`SUM` menjumlahkan semua angka. `AVERAGE` menjumlahkan lalu membagi dengan banyaknya angka. `MAX` dan `MIN` mencari angka terbesar dan terkecil.",
          "`COUNTA` menghitung berapa sel yang tidak kosong, termasuk sel berisi teks. Cocok untuk menghitung jumlah baris data, misalnya jumlah nama mesin.",
        ],
      },
      {
        heading: "AutoSum",
        paragraphs: [
          "Klik sel kosong tepat di bawah kolom angka, lalu tekan [[Alt+=]]. Excel menulis `=SUM(…)` dan menebak range-nya. Periksa dulu range yang diblok, baru tekan [[Enter]]. Panah kecil di tombol AutoSum (tab `Home`) juga punya `Average`, `Max`, dan `Min`.",
        ],
      },
      {
        heading: "Porsi dalam persen",
        paragraphs: [
          "Porsi = bagian dibagi total. Totalnya dihitung dengan `SUM` dan dikunci pakai `$` supaya tidak bergeser waktu rumus disalin ke bawah.",
          "Hasilnya pecahan seperti 0.4. Ubah tampilannya jadi persen dengan tombol `%` di tab `Home` atau [[Ctrl+Shift+%]]. Nilainya tetap 0.4; hanya tampilannya yang jadi 40%.",
        ],
      },
    ],
    syntax: {
      formula: "=SUM(B2:B6)",
      args: [
        { name: "SUM", explain: "Nama fungsi. Bisa diganti `AVERAGE`, `COUNTA`, `MAX`, atau `MIN` dengan isi yang sama." },
        { name: "B2:B6", explain: "Range: dari `B2` sampai `B6`. Titik dua artinya \"sampai\"." },
      ],
    },
    examples: [
      {
        title: "Downtime mesin seminggu",
        table: {
          headers: ["Hari Kerja", "Downtime (menit)"],
          rows: [
            ["Senin", 35],
            ["Selasa", 20],
            ["Rabu", 0],
            ["Kamis", 45],
            ["Jumat", 25],
          ],
        },
        formula: "=SUM(B2:B6)",
        result: "125 menit.",
        note: "Dengan range yang sama: `=AVERAGE(B2:B6)` = 25, `=MAX(B2:B6)` = 45, `=MIN(B2:B6)` = 0, dan `=COUNTA(A2:A6)` = 5 hari kerja.",
      },
      {
        title: "Porsi konsumsi listrik per area",
        table: {
          headers: ["Area", "Listrik (kWh)", "Porsi"],
          rows: [
            ["Area Cetak", 400, ""],
            ["Area Rakit", 250, ""],
            ["Area Kemas", 150, ""],
            ["Gudang Jadi", 200, ""],
          ],
        },
        formula: "=B2/SUM($B$2:$B$5)",
        result: "`C2` = 0.4, tampil 40% setelah diformat persen.",
        note: "Total semua area 1000 kWh. Disalin ke bawah: `C3` = 25%, `C4` = 15%, `C5` = 20%. Totalnya dikunci `$B$2:$B$5` supaya semua baris membagi dengan total yang sama.",
      },
    ],
    mistakes: [
      "Range ketebak salah oleh AutoSum (misalnya ikut menjumlahkan baris judul atau berhenti di sel kosong). Selalu cek sebelum [[Enter]].",
      "Memakai `COUNT` untuk menghitung nama. `COUNT` hanya menghitung angka; untuk teks pakai `COUNTA`.",
      "Total di rumus porsi tidak dikunci, sehingga baris bawah membagi dengan range yang ikut turun.",
      "Mengetik 40 lalu memberi format persen, hasilnya 4000%. Biarkan rumus menghasilkan 0.4 dan formatnya yang mengubah tampilan.",
    ],
    shortcuts: [
      { keys: "Alt+=", explain: "AutoSum: menulis `=SUM(…)` untuk angka di atas sel aktif." },
      { keys: "Ctrl+Shift+%", explain: "Format sel yang diblok jadi persen." },
      { keys: "F4", explain: "Kunci range total waktu mengetik rumus porsi." },
    ],
  },
  {
    id: "excel-table",
    title: "Excel Table dan structured reference",
    summary:
      "Excel Table mengubah range biasa jadi tabel bernama. Tabelnya ikut melebar saat baris ditambah, punya Total Row, dan kolomnya bisa dipanggil dengan nama seperti `TabelServis[Biaya]`.",
    sections: [
      {
        heading: "Membuat Table",
        paragraphs: [
          "Klik satu sel di dalam data, tekan [[Ctrl+T]], pastikan `My table has headers` dicentang, lalu OK. Data berubah jadi bergaris-garis dan muncul tombol filter di judul kolom.",
          "Beri nama yang jelas di tab `Table Design` › `Table Name`, misalnya `TabelServis`. Nama tidak boleh pakai spasi.",
        ],
      },
      {
        heading: "Structured reference",
        paragraphs: [
          "Di rumus, kolom Table ditulis `NamaTable[Nama Kolom]`, bukan `C2:C5`. Tidak perlu diketik manual: ketik `=SUM(` lalu blok isi kolomnya dengan mouse, Excel menulisnya sendiri.",
          "Kelebihannya, kalau baris baru ditambahkan di bawah Table, rumus otomatis ikut menghitung baris itu.",
          "Di dalam Table, rumus per baris memakai `[@Kolom]`, artinya \"kolom ini di baris yang sama\". Begitu rumus diketik di satu sel, Excel mengisinya ke seluruh kolom (calculated column).",
        ],
      },
      {
        heading: "Total Row",
        paragraphs: [
          "Centang `Total Row` di tab `Table Design`. Baris total muncul di bawah Table; klik selnya dan pilih `Sum`, `Average`, `Count`, `Max`, atau `Min` dari daftar. Excel menulis rumus `SUBTOTAL` sendiri.",
        ],
      },
    ],
    syntax: {
      formula: "=SUM(TabelServis[Biaya Servis])",
      args: [
        { name: "TabelServis", explain: "Nama Table (atur di `Table Design` › `Table Name`)." },
        { name: "[Biaya Servis]", explain: "Nama kolom di dalam kurung siku: seluruh isi kolom itu, tanpa judulnya." },
        { name: "[@Kolom]", explain: "Dipakai di dalam Table: isi kolom itu pada baris yang sama dengan rumusnya." },
      ],
    },
    examples: [
      {
        title: "Total biaya servis mesin",
        table: {
          headers: ["Mesin", "Teknisi", "Biaya Servis"],
          rows: [
            ["Kompresor", "Dewi", 850],
            ["Boiler", "Eko", 1200],
            ["Genset", "Dewi", 650],
            ["Chiller", "Fajar", 900],
          ],
        },
        formula: "=SUM(TabelServis[Biaya Servis])",
        result: "3600 (ribu rupiah).",
        note: "Data `A1:C5` dijadikan Table bernama `TabelServis`. Kalau besok ada servis kelima di baris 6, totalnya langsung ikut bertambah tanpa mengubah rumus.",
      },
      {
        title: "Kolom hitung energi (calculated column)",
        table: {
          headers: ["Mesin", "Daya (kW)", "Jam Nyala", "Energi (kWh)"],
          rows: [
            ["Mixer", 15, 6, ""],
            ["Oven", 30, 8, ""],
            ["Konveyor", 5, 10, ""],
          ],
        },
        formula: "=[@[Daya (kW)]]*[@[Jam Nyala]]",
        result: "Energi: 90, 240, 50.",
        note: "Ketik `=` di sel pertama kolom Energi, klik sel Daya di baris yang sama, ketik `*`, klik sel Jam Nyala, [[Enter]]. Excel menulis rumus `[@…]` dan mengisinya ke semua baris. Nama kolom yang berisi spasi atau kurung dibungkus kurung siku lagi.",
      },
    ],
    mistakes: [
      "Lupa mencentang `My table has headers`, sehingga baris judul dianggap data dan Excel membuat judul Column1, Column2.",
      "Menulis nama Table yang salah atau berbeda besar-kecilnya huruf dengan nama kolom, sehingga muncul `#REF!` atau rumus ditolak.",
      "Menaruh total di baris persis di bawah Table, sehingga baris itu ikut masuk Table. Pakai `Total Row` saja.",
    ],
    shortcuts: [
      { keys: "Ctrl+T", explain: "Jadikan data sebagai Excel Table." },
      { keys: "Ctrl+Shift+T", explain: "Tampilkan atau sembunyikan `Total Row` Table." },
      { keys: "Ctrl+Space", explain: "Di dalam Table: blok isi satu kolom." },
    ],
  },
  {
    id: "sort-filter-spill",
    title: "SORT, SORTBY, FILTER, dan spill",
    summary:
      "`SORT`, `SORTBY`, dan `FILTER` membuat daftar baru yang sudah diurutkan atau disaring, tanpa mengubah data asli. Hasilnya \"tumpah\" (spill) ke banyak sel dari satu rumus.",
    sections: [
      {
        heading: "Spill: satu rumus, banyak sel",
        paragraphs: [
          "Rumus ini cukup diketik di satu sel saja. Hasilnya mengisi sel-sel di bawah dan kanannya sendiri, dengan garis biru tipis di sekelilingnya. Sel lain di area itu hanya bisa dibaca; untuk mengubah, edit sel pertamanya.",
          "Area spill harus kosong. Kalau ada isi yang menghalangi, muncul `#SPILL!`. Hapus isi yang menghalangi dan hasilnya langsung muncul.",
        ],
      },
      {
        heading: "SORT dan SORTBY",
        paragraphs: [
          "`SORT(array, sort_index, sort_order)`: `array` data yang mau diurutkan, `sort_index` nomor kolom di dalam array yang jadi patokan (1 = kolom pertama), `sort_order` 1 untuk naik (kecil ke besar, A ke Z) dan -1 untuk turun.",
          "`SORTBY(array, by_array, sort_order)` mengurutkan berdasarkan kolom lain yang tidak harus ikut ditampilkan. Misalnya menampilkan nama saja, tapi diurutkan berdasarkan jam kerjanya.",
        ],
      },
      {
        heading: "FILTER",
        paragraphs: [
          "`FILTER(array, include)` mengambil baris yang memenuhi syarat. `include` adalah perbandingan untuk satu kolom, misalnya `C2:C5>=4`. Tingginya harus sama dengan tinggi array.",
          "Kalau tidak ada baris yang cocok, muncul `#CALC!`. Tambahkan argumen ketiga sebagai pengganti, misalnya `\"Tidak ada\"`.",
        ],
      },
    ],
    syntax: {
      formula: "=SORT(array, sort_index, sort_order)",
      args: [
        { name: "array", explain: "Data yang diurutkan, tanpa baris judul, misalnya `A2:B5`." },
        { name: "sort_index", explain: "Kolom ke berapa di dalam array yang jadi patokan urutan." },
        { name: "sort_order", explain: "`1` naik (kecil ke besar), `-1` turun (besar ke kecil)." },
        { name: "FILTER(array, include)", explain: "`include` adalah syarat per baris, misalnya `C2:C5>=4`." },
      ],
    },
    examples: [
      {
        title: "Pemasok dari lead time tercepat",
        table: {
          headers: ["Pemasok", "Lead Time (hari)"],
          rows: [
            ["CV Maju", 7],
            ["PT Andal", 3],
            ["UD Sejahtera", 10],
            ["PT Prima", 5],
          ],
        },
        formula: "=SORT(A2:B5,2,1)",
        result: "Mulai `D2`: PT Andal 3, PT Prima 5, CV Maju 7, UD Sejahtera 10.",
        note: "Rumus diketik di `D2` saja. Patokannya kolom ke-2 (lead time), urut naik. Hasil spill 4 baris × 2 kolom, data asli tidak berubah.",
      },
      {
        title: "Operator dengan lembur 4 jam atau lebih",
        table: {
          headers: ["Operator", "Area", "Jam Lembur"],
          rows: [
            ["Gita", "Cetak", 6],
            ["Hadi", "Rakit", 2],
            ["Intan", "Cetak", 4],
            ["Joko", "Kemas", 8],
          ],
        },
        formula: "=FILTER(A2:C5,C2:C5>=4)",
        result: "Tiga baris: Gita, Intan, Joko (lengkap dengan area dan jamnya).",
        note: "Excel memeriksa `C2:C5>=4` baris per baris: 6 ya, 2 tidak, 4 ya, 8 ya. Hanya baris yang \"ya\" yang diambil. Kalau ada data baru yang memenuhi syarat, daftarnya ikut bertambah.",
      },
      {
        title: "Nama operator diurutkan dari lembur terbanyak",
        table: {
          headers: ["Operator", "Area", "Jam Lembur"],
          rows: [
            ["Gita", "Cetak", 6],
            ["Hadi", "Rakit", 2],
            ["Intan", "Cetak", 4],
            ["Joko", "Kemas", 8],
          ],
        },
        formula: "=SORTBY(A2:A5,C2:C5,-1)",
        result: "Joko, Gita, Intan, Hadi.",
        note: "Yang ditampilkan hanya kolom nama (`A2:A5`), tapi urutannya mengikuti jam lembur (`C2:C5`) dari besar ke kecil.",
      },
    ],
    mistakes: [
      "Ada isi di area spill, sehingga muncul `#SPILL!`.",
      "Ikut memblok baris judul di `array`, sehingga judulnya ikut diurutkan di tengah data.",
      "Range syarat `FILTER` beda tinggi dengan array (misalnya `A2:C5` dengan `C2:C9`), hasilnya `#VALUE!`.",
      "Salah `sort_index`: menulis nomor kolom lembar (`C` = 3) padahal yang dihitung kolom di dalam array.",
    ],
    shortcuts: [
      { keys: "Ctrl+Shift+L", explain: "Nyalakan atau matikan tombol filter biasa di judul kolom (cara manual, mengubah tampilan data asli)." },
      { keys: "Delete", explain: "Hapus isi yang menghalangi area spill." },
    ],
  },
];
