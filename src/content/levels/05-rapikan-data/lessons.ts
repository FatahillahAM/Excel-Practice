import type { Lesson } from "@/core/content/level-module";

/**
 * Level 5 "Rapikan data" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "trim-clean",
    title: "TRIM, CLEAN, PROPER: rapikan spasi dan huruf",
    summary:
      "Data ketikan tangan atau hasil tempel sering membawa spasi berlebih, enter tersembunyi, dan huruf yang campur aduk. `TRIM` dan `CLEAN` membersihkan teksnya, `PROPER`, `UPPER`, dan `LOWER` merapikan hurufnya.",
    sections: [
      {
        heading: "Kenapa perlu dirapikan",
        paragraphs: [
          "Bagi Excel, `\"Budi\"` dan `\"Budi \"` (dengan spasi di belakang) adalah dua teks berbeda. Akibatnya `COUNTIF`, `VLOOKUP`, atau `XLOOKUP` bisa tidak menemukan data yang jelas-jelas ada.",
          "Spasi dan enter tidak kelihatan di sel, jadi rapikan dulu datanya sebelum dihitung atau dicari.",
        ],
      },
      {
        heading: "TRIM dan CLEAN",
        paragraphs: [
          "`TRIM` membuang spasi di depan dan di belakang teks, lalu memangkas spasi ganda di tengah menjadi satu spasi.",
          "`CLEAN` membuang karakter tak terlihat, terutama enter (pindah baris) yang ikut saat teks ditempel dari mesin, email, atau web. Biasanya dipakai berdua: `TRIM(CLEAN(...))`.",
        ],
      },
      {
        heading: "PROPER, UPPER, LOWER",
        paragraphs: [
          "`PROPER` membuat huruf pertama tiap kata besar dan sisanya kecil: cocok untuk nama orang. `UPPER` membuat semua huruf besar: cocok untuk kode. `LOWER` membuat semua huruf kecil: cocok untuk alamat email.",
          "Fungsi huruf bisa membungkus `TRIM`, jadi satu rumus merapikan spasi dan huruf sekaligus. Kerjakan dari dalam ke luar: spasi dulu, baru huruf.",
          "Setelah rapi, kalau mau mengganti data asli, salin kolom hasil lalu Paste Values ([[Ctrl+Shift+V]] atau Paste → Values) di atas data asli.",
        ],
      },
    ],
    syntax: {
      formula: "=PROPER(TRIM(CLEAN(text)))",
      args: [
        { name: "text", explain: "Sel teks yang mau dirapikan, misalnya nama dari data mentah." },
        { name: "CLEAN", explain: "Membuang enter dan karakter tak terlihat." },
        { name: "TRIM", explain: "Membuang spasi di ujung dan memangkas spasi ganda di tengah." },
        { name: "PROPER", explain: "Huruf awal tiap kata besar. Ganti dengan `UPPER` atau `LOWER` sesuai kebutuhan." },
      ],
    },
    examples: [
      {
        title: "Spasi berlebih di nama pemasok",
        table: { headers: ["Nama Pemasok"], rows: [["  PT   Baja   Utama "]] },
        formula: "=TRIM(A2)",
        result: "`PT Baja Utama`.",
        note: "Dua spasi di depan dan satu di belakang dibuang, tiga spasi di antara kata dipangkas jadi satu.",
      },
      {
        title: "Nama pelanggan yang hurufnya campur aduk",
        table: { headers: ["Nama Pelanggan"], rows: [[" toko SUMBER   rejeki"]] },
        formula: "=PROPER(TRIM(A2))",
        result: "`Toko Sumber Rejeki`.",
        note: "`TRIM` merapikan spasinya dulu, lalu `PROPER` membuat huruf awal tiap kata besar dan sisanya kecil.",
      },
      {
        title: "Alamat yang terpotong enter",
        table: { headers: ["Alamat Gudang"], rows: [["Jl. Industri 5 \nBlok C"]] },
        formula: "=TRIM(CLEAN(A2))",
        result: "`Jl. Industri 5 Blok C`.",
        note: "Ada enter setelah `Industri 5 ` sehingga sel tampil dua baris. `CLEAN` membuang enter-nya, `TRIM` memastikan tidak ada spasi ganda.",
      },
    ],
    mistakes: [
      "Mengira data sudah rapi karena spasinya tidak kelihatan; cek dengan `LEN` kalau curiga.",
      "Memakai `TRIM` saja untuk teks hasil tempel, padahal enter-nya hanya hilang dengan `CLEAN`.",
      "Menghapus kolom data asli padahal kolom hasil masih berupa rumus yang merujuknya; Paste Values dulu.",
      "Memakai `PROPER` untuk kode, sehingga `AB-12X` menjadi `Ab-12X`.",
    ],
    shortcuts: [
      { keys: "Ctrl+D", explain: "Salin rumus dari sel atas ke seluruh pilihan di bawahnya." },
      { keys: "Ctrl+Shift+V", explain: "Paste Values di Excel versi baru; kalau tidak ada, pakai Home → Paste → Values." },
    ],
  },
  {
    id: "potong-teks",
    title: "LEFT, MID, RIGHT, FIND, LEN: potong teks",
    summary:
      "Kode batch, nomor faktur, dan lokasi rak sering berisi beberapa informasi sekaligus. `LEFT`, `MID`, dan `RIGHT` mengambil potongannya; `FIND` dan `LEN` membantu menentukan posisi dan panjangnya.",
    sections: [
      {
        heading: "Ambil dari kiri, tengah, atau kanan",
        paragraphs: [
          "`LEFT(text, n)` mengambil n karakter pertama, `RIGHT(text, n)` mengambil n karakter terakhir, `MID(text, mulai, n)` mengambil n karakter mulai dari posisi tertentu.",
          "Hasil ketiganya selalu teks. Angka nol di depan (`0087`) tetap ada; kalau perlu dihitung sebagai angka, bungkus dengan `VALUE`.",
        ],
      },
      {
        heading: "FIND untuk panjang yang berubah",
        paragraphs: [
          "Kalau bagian yang diambil panjangnya beda-beda, jangan menulis angka tetap. Pakai `FIND` untuk mencari posisi pemisahnya (tanda `-`, `/`, atau spasi), lalu pakai posisi itu.",
          "Bagian sebelum pemisah: `LEFT(text, FIND(\"-\", text) - 1)`. Bagian sesudah pemisah mulai di posisi `FIND(...) + 1`.",
          "`FIND` membedakan huruf besar dan kecil. Kalau pemisahnya tidak ada, hasilnya `#VALUE!`.",
        ],
      },
      {
        heading: "LEN menghitung panjang",
        paragraphs: [
          "`LEN` menghitung semua karakter, termasuk spasi. Dipakai untuk menghitung sisa karakter: panjang total dikurangi bagian yang sudah diambil.",
        ],
      },
    ],
    syntax: {
      formula: "=MID(text, start_num, num_chars)",
      args: [
        { name: "text", explain: "Sel teks yang mau dipotong." },
        { name: "start_num", explain: "Posisi karakter pertama yang diambil (karakter pertama = 1). Sering dari `FIND(...) + 1`." },
        { name: "num_chars", explain: "Berapa karakter yang diambil. Untuk `LEFT` dan `RIGHT`, ini argumen kedua." },
      ],
    },
    examples: [
      {
        title: "Empat digit terakhir nomor faktur",
        table: { headers: ["Nomor Faktur"], rows: [["INV-2025-0087"]] },
        formula: "=RIGHT(A2,4)",
        result: "`0087` (teks).",
        note: "`RIGHT` mengambil 4 karakter dari ujung kanan. Nol di depan tetap ada karena hasilnya teks.",
      },
      {
        title: "Nama gudang sebelum tanda /",
        table: { headers: ["Lokasi Rak"], rows: [["GDG/RAK-04"], ["GUDANGB/RAK-11"]] },
        formula: "=LEFT(A2,FIND(\"/\",A2)-1)",
        result: "`GDG`.",
        note: "Tanda `/` ada di posisi 4, jadi `LEFT` mengambil 3 karakter. Disalin ke baris 3, `/` ada di posisi 8 dan hasilnya `GUDANGB`: rumus yang sama tetap benar.",
      },
      {
        title: "Nomor part di tengah kode",
        table: { headers: ["Kode Part"], rows: [["BRG-017-X"]] },
        formula: "=MID(A2,FIND(\"-\",A2)+1,3)",
        result: "`017`.",
        note: "Tanda `-` pertama di posisi 4, jadi `MID` mulai di posisi 5 dan mengambil 3 karakter.",
      },
      {
        title: "Spasi tersembunyi ketahuan dari panjangnya",
        table: { headers: ["Nomor Seri"], rows: [["SN 4471 "]] },
        formula: "=LEN(A2)",
        result: "8.",
        note: "Yang terlihat hanya 7 karakter (`SN 4471`), tapi ada satu spasi di belakang. `TRIM` dulu sebelum dipotong.",
      },
    ],
    mistakes: [
      "Menulis jumlah karakter tetap (misalnya `LEFT(A2,3)`) padahal panjang bagian depannya beda-beda.",
      "Lupa `-1` setelah `FIND`, sehingga tanda pemisahnya ikut terambil.",
      "Mengira hasil `MID` adalah angka, lalu heran kenapa tidak bisa dijumlah; hasilnya teks.",
      "Memotong teks yang masih punya spasi di depan, sehingga posisinya bergeser satu.",
    ],
    shortcuts: [
      { keys: "F2", explain: "Masuk ke mode edit sel untuk mengecek posisi karakter." },
      { keys: "Ctrl+E", explain: "Flash Fill: contohkan satu hasil, Excel menebak sisanya (hasilnya nilai, bukan rumus)." },
    ],
  },
  {
    id: "fungsi-tanggal",
    title: "DATE, TEXT, EDATE: hitung dengan tanggal",
    summary:
      "Tanggal di Excel sebenarnya angka hari (nomor seri), jadi bisa disusun, dipecah, ditambah, dan dikurangkan. `DATE` menyusun tanggal, `YEAR`/`MONTH`/`DAY` memecahnya, `TEXT` memformatnya jadi teks, `EDATE` menambah bulan.",
    sections: [
      {
        heading: "Tanggal adalah angka",
        paragraphs: [
          "1 Januari 1900 adalah angka 1, dan setiap hari bertambah satu. 14 Juli 2025 adalah 45852. Format tanggal hanya mengatur tampilannya.",
          "Karena itu, dua tanggal yang dikurangkan langsung memberi jumlah hari di antaranya. Kalau hasilnya tampil sebagai tanggal, ubah format selnya ke General.",
        ],
      },
      {
        heading: "Menyusun dan memecah",
        paragraphs: [
          "`DATE(tahun, bulan, tanggal)` menyusun tanggal dari tiga angka, misalnya dari kolom hasil ekspor mesin yang terpisah.",
          "`YEAR`, `MONTH`, dan `DAY` mengambil satu bagian tanggal sebagai angka biasa: berguna untuk mengelompokkan data per bulan atau per tahun.",
        ],
      },
      {
        heading: "TEXT dan EDATE",
        paragraphs: [
          "`TEXT(tanggal, \"dd-mm-yyyy\")` menulis tanggal sebagai teks dengan format pilihanmu. Hasilnya teks: bagus untuk label, tapi tidak bisa dihitung lagi.",
          "`EDATE(tanggal, bulan)` menambah sejumlah bulan. Lebih tepat daripada menambah 30 hari, karena panjang bulan berbeda-beda: 31 Agustus ditambah 6 bulan menjadi 28 Februari.",
          "Untuk selisih dalam bulan atau tahun penuh, Excel 2021 punya `DATEDIF(awal, akhir, \"m\")`; fungsi ini tidak muncul di daftar saran, jadi ketik lengkap.",
        ],
      },
    ],
    syntax: {
      formula: "=EDATE(start_date, months)",
      args: [
        { name: "start_date", explain: "Tanggal awal, misalnya hasil `DATE` atau sel berformat tanggal." },
        { name: "months", explain: "Jumlah bulan yang ditambahkan; angka negatif untuk mundur." },
      ],
    },
    examples: [
      {
        title: "Tiga kolom angka jadi satu tanggal",
        table: { headers: ["Thn", "Bln", "Hari"], rows: [[2025, 7, 14]] },
        formula: "=DATE(A2,B2,C2)",
        result: "14 Juli 2025 (nomor seri 45852).",
        note: "Urutan argumennya tahun, bulan, tanggal. Kalau yang tampil 45852, ubah ke format tanggal dengan [[Ctrl+Shift+3]] atau Short Date di Home > Number Format.",
      },
      {
        title: "Nomor bulan dari tanggal servis",
        table: { headers: ["Tanggal Servis"], rows: [["3 Feb 2025"]] },
        formula: "=MONTH(A2)",
        result: "2.",
        note: "Sel `A2` berisi tanggal (bukan teks) 3 Februari 2025. `MONTH` memberi angka 1–12; `YEAR(A2)` akan memberi 2025.",
      },
      {
        title: "Akhir kontrak enam bulan",
        table: { headers: ["Mulai Kontrak", "Durasi (Bulan)"], rows: [["31 Agu 2025", 6]] },
        formula: "=EDATE(A2,B2)",
        result: "28 Februari 2026.",
        note: "Sel `A2` berisi tanggal, bukan teks. Februari 2026 tidak punya tanggal 31, jadi `EDATE` memberi tanggal terakhirnya. Kalau dihitung `A2+6*30`, hasilnya 27 Februari: meleset sehari.",
      },
      {
        title: "Lama barang di gudang",
        table: { headers: ["Tanggal Masuk", "Tanggal Keluar"], rows: [["10 Mar 2025", "2 Apr 2025"]] },
        formula: "=B2-A2",
        result: "23 (hari).",
        note: "Kedua sel berisi tanggal, bukan teks. Sisa Maret dari tanggal 10 adalah 21 hari, ditambah 2 hari di April. Ubah format sel hasil ke General kalau tampil sebagai tanggal.",
      },
    ],
    mistakes: [
      "Mengetik tanggal sebagai teks (rata kiri di sel), sehingga tidak bisa dihitung.",
      "Menambah umur simpan dengan `*30`, padahal panjang bulan berbeda; pakai `EDATE`.",
      "Memakai hasil `TEXT` untuk dihitung lagi, padahal hasilnya teks.",
      "Urutan argumen `DATE` tertukar menjadi tanggal, bulan, tahun.",
    ],
    shortcuts: [
      { keys: "Ctrl+Shift+3", explain: "Format sel sebagai tanggal." },
      { keys: "Ctrl+;", explain: "Ketik tanggal hari ini sebagai nilai tetap." },
    ],
  },
  {
    id: "hapus-duplikat",
    title: "COUNTIF dan Remove Duplicates: urus data dobel",
    summary:
      "Data gabungan dari beberapa sumber sering punya baris yang tertempel dua kali. `COUNTIF` menandai mana yang dobel, Data → Remove Duplicates menghapusnya dan menyisakan kemunculan pertama.",
    sections: [
      {
        heading: "Tandai dulu dengan COUNTIF",
        paragraphs: [
          "`COUNTIF($A$2:$A$50, A2)` menghitung berapa kali isi `A2` muncul di seluruh kolom. Hasil 1 berarti unik, 2 atau lebih berarti dobel.",
          "Range dikunci dengan `$` supaya tidak bergeser saat disalin; kriterianya tidak dikunci supaya ikut turun. Bisa dibungkus `IF` untuk label: `IF(COUNTIF(...)>1, \"Dobel\", \"Unik\")`.",
        ],
      },
      {
        heading: "Remove Duplicates",
        paragraphs: [
          "Klik satu sel di data → Data → Remove Duplicates. Centang My data has headers, lalu centang kolom yang dibandingkan. Baris dianggap dobel kalau semua kolom yang dicentang isinya sama.",
          "Excel menyisakan baris yang muncul pertama dan menghapus sisanya, lalu memberi tahu berapa baris dihapus. Perbandingannya tidak membedakan huruf besar dan kecil.",
          "Remove Duplicates mengubah data secara permanen. Kerjakan di salinan, atau pastikan bisa dibatalkan dengan [[Ctrl+Z]].",
        ],
      },
      {
        heading: "Rapikan dulu, baru hapus",
        paragraphs: [
          "`\"AB-01\"` dan `\"AB-01 \"` tidak dianggap sama. Jalankan `TRIM` dulu (lalu Paste Values) sebelum Remove Duplicates, supaya duplikat yang beda spasi ikut terhapus.",
        ],
      },
    ],
    syntax: {
      formula: "=COUNTIF(range, criteria)",
      args: [
        { name: "range", explain: "Seluruh kolom yang dicek, dikunci dengan `$`." },
        { name: "criteria", explain: "Sel di baris yang sama, tanpa `$`." },
      ],
    },
    examples: [
      {
        title: "Berapa kali nomor faktur muncul",
        table: { headers: ["No Faktur", "Pemasok"], rows: [["F-101", "CV Andalan"], ["F-102", "PT Sinar"], ["F-101", "CV Andalan"]] },
        formula: "=COUNTIF($A$2:$A$4,A2)",
        result: "2.",
        note: "F-101 muncul di baris 2 dan 4. Disalin ke bawah, baris 3 memberi 1 (unik) dan baris 4 memberi 2.",
      },
      {
        title: "Label dobel atau unik",
        table: { headers: ["No Faktur", "Pemasok"], rows: [["F-101", "CV Andalan"], ["F-102", "PT Sinar"], ["F-101", "CV Andalan"]] },
        formula: "=IF(COUNTIF($A$2:$A$4,A3)>1,\"Dobel\",\"Unik\")",
        result: "`Unik`.",
        note: "F-102 di `A3` hanya muncul sekali. Untuk `A2` dan `A4`, hasilnya `Dobel`.",
      },
      {
        title: "Sisa baris setelah Remove Duplicates",
        table: { headers: ["No Faktur", "Pemasok"], rows: [["F-101", "CV Andalan"], ["F-102", "PT Sinar"]] },
        formula: "=COUNTA(A2:A3)",
        result: "2.",
        note: "Tabel di atas sudah lewat Remove Duplicates: baris F-101 yang kedua hilang, yang pertama tetap. Excel melapor 1 duplikat dihapus, 2 nilai unik tersisa.",
      },
    ],
    mistakes: [
      "Menjalankan Remove Duplicates di data asli lalu menyimpan, sehingga data asli hilang.",
      "Hanya mencentang satu kolom, sehingga baris yang kodenya sama tapi isinya beda ikut terhapus.",
      "Lupa merapikan spasi dulu, sehingga duplikat yang beda spasi tidak terhapus.",
      "Range `COUNTIF` tidak dikunci, sehingga baris bawah hanya menghitung sebagian data.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Kunci range `COUNTIF` dengan `$`." },
      { keys: "Ctrl+Z", explain: "Batalkan Remove Duplicates kalau hasilnya tidak sesuai." },
    ],
  },
  {
    id: "power-query-dasar",
    title: "Power Query dasar: rapikan data lewat menu",
    summary:
      "Power Query merapikan data tanpa rumus: setiap klik (Trim, `UPPERCASE`, Remove Duplicates) dicatat sebagai langkah. Data baru datang? Cukup Refresh, semua langkah diulang otomatis.",
    sections: [
      {
        heading: "Masuk ke Power Query",
        paragraphs: [
          "Klik satu sel di data → Data → From Table/Range. Excel menjadikan data itu Excel Table (centang My table has headers), lalu membuka Power Query Editor.",
          "Di Power Query Editor, data asli tidak berubah. Semua perubahan dicatat di panel Applied Steps di sebelah kanan.",
        ],
      },
      {
        heading: "Langkah merapikan",
        paragraphs: [
          "Klik kanan judul kolom → Transform → Trim (buang spasi di ujung), Clean (buang enter), `UPPERCASE`, lowercase, atau Capitalize Each Word.",
          "Trim di Power Query hanya membuang spasi di ujung teks. Spasi ganda di tengah tetap ada, berbeda dengan `TRIM` di sheet.",
          "Pilih semua kolom ([[Ctrl+A]]) → Home → Remove Rows → Remove Duplicates untuk membuang baris dobel. Power Query membandingkan huruf besar-kecil, jadi rapikan hurufnya dulu.",
        ],
      },
      {
        heading: "Memuat hasil dan Refresh",
        paragraphs: [
          "Home → Close & Load To… → Table → Existing worksheet → klik sel tujuan → OK. Hasilnya Excel Table baru yang terhubung ke query.",
          "Setiap langkah tersimpan sebagai rumus M, misalnya `Text.Trim` untuk Trim dan `Table.Distinct` untuk Remove Duplicates. Rumusnya terlihat di formula bar Power Query Editor (View → Formula Bar).",
          "Kalau data asli berubah, Data → Refresh All ([[Ctrl+Alt+F5]]) menjalankan ulang semua langkah.",
        ],
      },
    ],
    syntax: {
      formula: "= Table.TransformColumns(Source, {{\"Kolom\", Text.Trim, type text}})",
      args: [
        { name: "Source", explain: "Langkah sebelumnya di Applied Steps." },
        { name: "\"Kolom\"", explain: "Nama kolom yang diubah." },
        { name: "Text.Trim", explain: "Fungsi yang dijalankan: `Text.Trim`, `Text.Upper`, atau `Text.Proper`." },
      ],
    },
    examples: [
      {
        title: "Langkah Trim pada kode alat",
        table: { headers: ["Kode Alat", "Nama Alat"], rows: [[" ka-07", "kunci pas 12"], ["KA-09 ", "OBENG PLUS"]] },
        formula: "= Table.TransformColumns(Source,{{\"Kode Alat\", Text.Trim, type text}})",
        result: "`ka-07` dan `KA-09` tanpa spasi di ujung.",
        note: "Ini rumus yang ditulis Power Query saat kamu klik kanan Kode Alat → Transform → Trim. Langkah `UPPERCASE` berikutnya menulis `Text.Upper`.",
      },
      {
        title: "Huruf awal besar pada nama alat",
        table: { headers: ["Kode Alat", "Nama Alat"], rows: [["KA-07", "kunci pas 12"], ["KA-09", "OBENG PLUS"]] },
        formula: "= Table.TransformColumns(#\"Uppercased Text\",{{\"Nama Alat\", Text.Proper, type text}})",
        result: "`Kunci Pas 12` dan `Obeng Plus`.",
        note: "Capitalize Each Word menulis `Text.Proper`. Langkah sebelumnya (Uppercased Text) menjadi masukannya.",
      },
      {
        title: "Buang baris dobel",
        table: { headers: ["Kode Alat", "Nama Alat"], rows: [["KA-07", "Kunci Pas 12"], ["KA-09", "Obeng Plus"], ["KA-07", "Kunci Pas 12"]] },
        formula: "= Table.Distinct(#\"Capitalized Each Word\")",
        result: "Dua baris: KA-07 dan KA-09.",
        note: "Remove Duplicates menulis `Table.Distinct`. Baris KA-07 kedua sama persis setelah dirapikan, jadi dibuang; yang pertama tetap.",
      },
    ],
    mistakes: [
      "Mengira Trim di Power Query sama dengan `TRIM` di sheet; spasi ganda di tengah tidak dipangkas.",
      "Remove Duplicates sebelum merapikan huruf dan spasi, sehingga duplikat yang beda tulisan tidak terbuang.",
      "Memilih Close & Load biasa, sehingga hasilnya masuk ke sheet baru, bukan ke sel yang diminta.",
      "Mengedit isi tabel hasil secara manual; perubahan itu hilang saat Refresh.",
    ],
    shortcuts: [
      { keys: "Ctrl+A", explain: "Di Power Query Editor: pilih semua kolom sebelum Remove Duplicates." },
      { keys: "Ctrl+Alt+F5", explain: "Refresh All: jalankan ulang semua query." },
    ],
  },
];
