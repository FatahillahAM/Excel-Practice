import type { Lesson } from "@/core/content/level-module";

/**
 * Level 6 "Rumus modern" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions. Every
 * result was worked out by hand from the example table.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "unique",
    title: "UNIQUE: daftar tanpa dobel",
    summary:
      "`UNIQUE` membuat daftar nilai yang berbeda dari satu kolom atau beberapa kolom, langsung dari rumus. Daftarnya ikut berubah saat data berubah, tidak seperti Remove Duplicates yang harus diulang.",
    sections: [
      {
        heading: "Satu rumus, banyak sel (spill)",
        paragraphs: [
          "`UNIQUE` termasuk fungsi array dinamis: hasilnya tumpah (spill) ke sel-sel di bawah dan di kanan sel rumus. Cukup ketik rumus di satu sel; jangan disalin ke bawah.",
          "Area tumpahnya harus kosong. Kalau ada isi yang menghalangi, muncul `#SPILL!`; hapus isinya dan hasilnya langsung tampil.",
          "Sel hasil selain sel pertama tampil abu-abu di formula bar. Untuk mengubah atau menghapus, klik sel pertamanya.",
        ],
      },
      {
        heading: "Urutan dan perbandingan",
        paragraphs: [
          "Hasil `UNIQUE` mengikuti urutan kemunculan pertama di data. Kalau perlu urut A ke Z, bungkus dengan `SORT` (lihat pelajaran menggabungkan fungsi).",
          "Perbandingannya tidak membedakan huruf besar dan kecil: `Baja` dan `BAJA` dianggap sama. Spasi berlebih tetap membuat teks berbeda, jadi rapikan dulu dengan `TRIM` kalau perlu.",
        ],
      },
      {
        heading: "Beberapa kolom dan COUNTA",
        paragraphs: [
          "Kalau range-nya dua kolom atau lebih, `UNIQUE` membandingkan seluruh baris: satu nilai boleh muncul lagi asal pasangannya berbeda.",
          "Untuk tahu ada berapa nilai yang berbeda, bungkus dengan `COUNTA`: `COUNTA(UNIQUE(range))` memberi satu angka.",
          "Argumen ketiga `exactly_once` diisi `TRUE` untuk menampilkan nilai yang muncul tepat sekali saja.",
        ],
      },
    ],
    syntax: {
      formula: "=UNIQUE(array, [by_col], [exactly_once])",
      args: [
        { name: "array", explain: "Range yang mau diambil nilai uniknya: satu kolom atau beberapa kolom sekaligus." },
        { name: "by_col", explain: "Opsional. Kosongkan untuk membandingkan baris (paling sering dipakai)." },
        { name: "exactly_once", explain: "Opsional. `TRUE` hanya menampilkan nilai yang muncul tepat sekali." },
      ],
    },
    examples: [
      {
        title: "Daftar pemasok tanpa dobel",
        table: { headers: ["Pemasok"], rows: [["Baja Utama"], ["Kawat Jaya"], ["Baja Utama"], ["Logam Prima"], ["Kawat Jaya"]] },
        formula: "=UNIQUE(A2:A6)",
        result: "Tiga baris: `Baja Utama`, `Kawat Jaya`, `Logam Prima`.",
        note: "`Baja Utama` dan `Kawat Jaya` muncul dua kali tapi diambil sekali, sesuai urutan kemunculan pertamanya.",
      },
      {
        title: "Pasangan gudang dan rak yang berbeda",
        table: { headers: ["Gudang", "Rak"], rows: [["Gudang A", "R-01"], ["Gudang A", "R-02"], ["Gudang B", "R-01"], ["Gudang A", "R-01"]] },
        formula: "=UNIQUE(A2:B5)",
        result: "Tiga baris dua kolom: `Gudang A R-01`, `Gudang A R-02`, `Gudang B R-01`.",
        note: "Baris 5 sama persis dengan baris 2, jadi dibuang. `Gudang A` tetap muncul dua kali karena raknya berbeda.",
      },
      {
        title: "Ada berapa pemasok berbeda",
        table: { headers: ["Pemasok"], rows: [["Baja Utama"], ["Kawat Jaya"], ["Baja Utama"], ["Logam Prima"], ["Kawat Jaya"]] },
        formula: "=COUNTA(UNIQUE(A2:A6))",
        result: "`3`.",
        note: "`UNIQUE` memberi tiga nama, lalu `COUNTA` menghitung isinya. Hasilnya satu angka, tidak tumpah.",
      },
    ],
    mistakes: [
      "Menyalin rumus `UNIQUE` ke bawah; cukup satu sel, sisanya tumpah sendiri.",
      "Ada isi di area tumpah sehingga muncul `#SPILL!`.",
      "Range dimulai dari baris judul, sehingga judul kolom ikut masuk daftar.",
      "Mengira hasilnya sudah urut A ke Z; urutannya mengikuti data.",
    ],
    shortcuts: [
      { keys: "Enter", explain: "Selesaikan rumus; hasilnya langsung tumpah, tanpa Ctrl+Shift+Enter." },
      { keys: "Delete", explain: "Di sel pertama hasil spill: menghapus seluruh hasil sekaligus." },
    ],
  },
  {
    id: "filter",
    title: "FILTER: saring data dengan rumus",
    summary:
      "`FILTER` menampilkan baris yang memenuhi syarat, langsung dari rumus. Syarat bisa satu atau beberapa, dan argumen ketiganya menentukan apa yang tampil kalau tidak ada yang cocok.",
    sections: [
      {
        heading: "Satu syarat",
        paragraphs: [
          "`FILTER(array, include)`: `array` range yang ditampilkan, `include` perbandingan satu kolom yang sama panjang, misalnya `B2:B6=\"Utara\"` atau `C2:C6>20`.",
          "Lebih baik syaratnya merujuk sel, misalnya `B2:B6=K1`. Ganti isi `K1`, hasilnya langsung ikut berubah.",
          "Hasil `FILTER` mengikuti urutan baris data dan tumpah ke bawah sebanyak baris yang cocok.",
        ],
      },
      {
        heading: "Dua syarat: * dan +",
        paragraphs: [
          "Setiap syarat menghasilkan `TRUE`/`FALSE` per baris. Dikalikan dengan `*`, hasilnya 1 hanya kalau semua syarat benar (dan). Dijumlah dengan `+`, hasilnya lebih dari 0 kalau salah satu benar (atau).",
          "Bungkus tiap syarat dengan kurung sendiri: `(B2:B6=\"Utara\")*(C2:C6>20)`. Tanpa kurung, Excel menghitung perkaliannya dulu dan hasilnya salah.",
        ],
      },
      {
        heading: "Kalau tidak ada yang cocok",
        paragraphs: [
          "Tanpa argumen ketiga, `FILTER` yang tidak menemukan baris menampilkan `#CALC!`.",
          "Isi argumen ketiga (`if_empty`) dengan teks dalam tanda kutip, misalnya `\"Tidak ada\"`, supaya yang tampil pesan yang jelas.",
        ],
      },
    ],
    syntax: {
      formula: "=FILTER(array, include, [if_empty])",
      args: [
        { name: "array", explain: "Range yang ditampilkan: satu kolom atau beberapa kolom." },
        { name: "include", explain: "Syarat per baris, sama panjang dengan `array`. Gabungkan beberapa syarat dengan `*` (dan) atau `+` (atau)." },
        { name: "if_empty", explain: "Opsional. Yang tampil kalau tidak ada baris yang cocok." },
      ],
    },
    examples: [
      {
        title: "Part di gudang Utara",
        table: {
          headers: ["Kode Part", "Gudang", "Stok"],
          rows: [["P-101", "Utara", 40], ["P-102", "Selatan", 15], ["P-103", "Utara", 8], ["P-104", "Timur", 22], ["P-105", "Utara", 31]],
        },
        formula: "=FILTER(A2:A6,B2:B6=\"Utara\")",
        result: "`P-101`, `P-103`, `P-105`.",
        note: "Tiga baris yang gudangnya Utara, sesuai urutan data.",
      },
      {
        title: "Gudang Utara dan stok lebih dari 20",
        table: {
          headers: ["Kode Part", "Gudang", "Stok"],
          rows: [["P-101", "Utara", 40], ["P-102", "Selatan", 15], ["P-103", "Utara", 8], ["P-104", "Timur", 22], ["P-105", "Utara", 31]],
        },
        formula: "=FILTER(A2:A6,(B2:B6=\"Utara\")*(C2:C6>20))",
        result: "`P-101` dan `P-105`.",
        note: "`P-103` gudangnya Utara tapi stoknya 8, jadi `1*0 = 0` dan tidak ikut. `P-104` stoknya 22 tapi gudangnya Timur.",
      },
      {
        title: "Gudang Selatan atau Timur",
        table: {
          headers: ["Kode Part", "Gudang", "Stok"],
          rows: [["P-101", "Utara", 40], ["P-102", "Selatan", 15], ["P-103", "Utara", 8], ["P-104", "Timur", 22], ["P-105", "Utara", 31]],
        },
        formula: "=FILTER(A2:A6,(B2:B6=\"Selatan\")+(B2:B6=\"Timur\"))",
        result: "`P-102` dan `P-104`.",
        note: "Dijumlah dengan `+`: baris lolos kalau salah satu syarat benar.",
      },
      {
        title: "Tidak ada stok di bawah 5",
        table: {
          headers: ["Kode Part", "Gudang", "Stok"],
          rows: [["P-101", "Utara", 40], ["P-102", "Selatan", 15], ["P-103", "Utara", 8], ["P-104", "Timur", 22], ["P-105", "Utara", 31]],
        },
        formula: "=FILTER(A2:A6,C2:C6<5,\"Stok aman\")",
        result: "`Stok aman` (satu sel).",
        note: "Stok terkecil 8, jadi tidak ada yang cocok. Tanpa argumen ketiga hasilnya `#CALC!`.",
      },
    ],
    mistakes: [
      "Range `array` dan `include` beda panjang, sehingga muncul `#VALUE!`.",
      "Menulis dua syarat dengan `AND` atau `OR`; di `FILTER` pakai `*` dan `+`.",
      "Lupa kurung di tiap syarat ketika memakai `*` atau `+`.",
      "Mengetik nilai syarat di rumus, padahal ada sel syaratnya: hasilnya tidak ikut berubah.",
    ],
    shortcuts: [{ keys: "F9", explain: "Blok sebagian rumus di formula bar lalu tekan F9 untuk melihat hasil syaratnya; tekan Esc supaya rumus tidak berubah." }],
  },
  {
    id: "sort-sortby",
    title: "SORT dan SORTBY: urutkan dengan rumus",
    summary:
      "`SORT` dan `SORTBY` membuat salinan data yang sudah terurut, tanpa mengubah data aslinya. `SORTBY` bisa mengurutkan menurut kolom yang tidak ditampilkan dan bertingkat.",
    sections: [
      {
        heading: "SORT",
        paragraphs: [
          "`SORT(array, sort_index, sort_order)`: `sort_index` nomor kolom di dalam `array` (bukan huruf kolom sheet), `sort_order` 1 untuk naik dan -1 untuk turun.",
          "Kalau `array` hanya satu kolom, `sort_index` boleh dikosongkan, tapi komanya tetap ditulis: `SORT(range,,-1)`.",
        ],
      },
      {
        heading: "SORTBY dan urutan bertingkat",
        paragraphs: [
          "`SORTBY(array, by_array1, order1, by_array2, order2, …)` mengurutkan `array` menurut range lain yang sama panjang. Kolom patokannya tidak harus ikut ditampilkan.",
          "Pasangan patokan kedua hanya dipakai untuk baris yang patokan pertamanya sama, seperti Add Level di menu Sort.",
        ],
      },
      {
        heading: "Digabung dengan FILTER",
        paragraphs: [
          "Hasil `FILTER` bisa langsung diurutkan: tulis `FILTER` di dalam `SORT`. Yang disaring dulu, baru diurutkan.",
          "Data asli tetap pada urutannya, jadi rumus lain yang merujuk data itu tidak terganggu.",
        ],
      },
    ],
    syntax: {
      formula: "=SORTBY(array, by_array1, [sort_order1], [by_array2, sort_order2], …)",
      args: [
        { name: "array", explain: "Range yang ditampilkan setelah diurutkan." },
        { name: "by_array1", explain: "Range patokan pertama, sama panjang dengan `array`." },
        { name: "sort_order1", explain: "1 naik (A ke Z, kecil ke besar), -1 turun." },
        { name: "by_array2, sort_order2", explain: "Opsional. Patokan berikutnya untuk baris yang patokan sebelumnya sama." },
      ],
    },
    examples: [
      {
        title: "Surat jalan dari yang terberat",
        table: {
          headers: ["No Surat Jalan", "Tujuan", "Berat (kg)"],
          rows: [["SJ-01", "Bandung", 320], ["SJ-02", "Surabaya", 510], ["SJ-03", "Bandung", 450], ["SJ-04", "Medan", 280], ["SJ-05", "Surabaya", 190]],
        },
        formula: "=SORT(A2:C6,3,-1)",
        result: "Lima baris tiga kolom, mulai `SJ-02` (510), `SJ-03` (450), `SJ-01` (320), `SJ-04` (280), `SJ-05` (190).",
        note: "`3` berarti kolom ketiga di dalam `A2:C6` (berat), `-1` dari besar ke kecil.",
      },
      {
        title: "Per tujuan, lalu yang terberat",
        table: {
          headers: ["No Surat Jalan", "Tujuan", "Berat (kg)"],
          rows: [["SJ-01", "Bandung", 320], ["SJ-02", "Surabaya", 510], ["SJ-03", "Bandung", 450], ["SJ-04", "Medan", 280], ["SJ-05", "Surabaya", 190]],
        },
        formula: "=SORTBY(A2:A6,B2:B6,1,C2:C6,-1)",
        result: "`SJ-03`, `SJ-01`, `SJ-04`, `SJ-02`, `SJ-05`.",
        note: "Bandung dulu (`SJ-03` 450 di atas `SJ-01` 320), lalu Medan, lalu Surabaya (`SJ-02` 510 di atas `SJ-05` 190). Kolom tujuan dan berat tidak ikut tampil.",
      },
      {
        title: "Berat kiriman ke Surabaya, terberat dulu",
        table: {
          headers: ["No Surat Jalan", "Tujuan", "Berat (kg)"],
          rows: [["SJ-01", "Bandung", 320], ["SJ-02", "Surabaya", 510], ["SJ-03", "Bandung", 450], ["SJ-04", "Medan", 280], ["SJ-05", "Surabaya", 190]],
        },
        formula: "=SORT(FILTER(C2:C6,B2:B6=\"Surabaya\"),,-1)",
        result: "`510` dan `190`.",
        note: "`FILTER` mengambil berat kiriman Surabaya (510, 190), lalu `SORT` mengurutkannya dari besar. `sort_index` kosong karena hasilnya satu kolom.",
      },
    ],
    mistakes: [
      "Mengisi `sort_index` dengan huruf kolom atau nomor kolom sheet; yang benar nomor kolom di dalam `array`.",
      "Range patokan `SORTBY` beda panjang dengan `array`, sehingga muncul `#VALUE!`.",
      "Lupa koma ganda saat `sort_index` dikosongkan: `SORT(range,-1)` mengurutkan menurut kolom ke -1 dan error.",
      "Memakai Sort dari menu Data di tabel aslinya, padahal yang diminta hasil rumus.",
    ],
    shortcuts: [{ keys: "Ctrl+Z", explain: "Batalkan kalau tidak sengaja mengurutkan data asli lewat menu Sort." }],
  },
  {
    id: "let",
    title: "LET: beri nama hasil antara",
    summary:
      "`LET` memberi nama pada nilai atau hasil hitungan di dalam satu rumus. Rumus panjang jadi mudah dibaca, dan bagian yang dipakai berkali-kali cukup dihitung sekali.",
    sections: [
      {
        heading: "Pasangan nama dan nilai",
        paragraphs: [
          "`LET(nama1, nilai1, nama2, nilai2, …, hitungan)`. Setiap nama diikuti nilainya; argumen terakhir adalah hitungan yang memakai nama-nama itu.",
          "Nama yang sudah dibuat boleh dipakai di nilai pasangan berikutnya. Nama hanya berlaku di dalam rumus itu.",
          "Nama harus diawali huruf dan tidak boleh mirip alamat sel (`AB1`) atau nama fungsi. Nama pendek yang jelas, seperti `total` atau `sisa`, paling mudah dibaca.",
        ],
      },
      {
        heading: "Rumus panjang dibanding versi LET",
        paragraphs: [
          "Tanpa `LET`: `=IF(SUMIFS(B2:B5,A2:A5,\"Andalas\")>5000000,SUMIFS(B2:B5,A2:A5,\"Andalas\")*0.98,SUMIFS(B2:B5,A2:A5,\"Andalas\"))`. `SUMIFS` yang sama ditulis tiga kali.",
          "Dengan `LET`, `SUMIFS`-nya diberi nama `t` sekali, lalu `t` dipakai tiga kali. Kalau syaratnya berubah, cukup diganti di satu tempat.",
        ],
      },
      {
        heading: "Nama berisi array",
        paragraphs: [
          "Nilai sebuah nama boleh berupa range atau hitungan per baris, misalnya `C2:C5-B2:B5`. Nama itu lalu bisa dipakai di `FILTER`, `MAX`, atau `MIN`.",
        ],
      },
    ],
    syntax: {
      formula: "=LET(name1, value1, [name2, value2, …], calculation)",
      args: [
        { name: "name1", explain: "Nama pertama, diawali huruf, tidak mirip alamat sel." },
        { name: "value1", explain: "Nilai untuk nama itu: sel, range, angka, atau rumus." },
        { name: "name2, value2", explain: "Opsional. Pasangan berikutnya; boleh memakai nama sebelumnya." },
        { name: "calculation", explain: "Argumen terakhir: hitungan yang memakai nama-nama di atas. Hasilnya hasil rumus." },
      ],
    },
    examples: [
      {
        title: "Upah lembur dengan nama yang jelas",
        table: { headers: ["Karyawan", "Jam Lembur", "Tarif per Jam"], rows: [["Rudi", 6, 25000], ["Sari", 4, 30000]] },
        formula: "=LET(jam,B2,tarif,C2,jam*tarif*1.5)",
        result: "`225000`.",
        note: "`jam` = 6 dan `tarif` = 25.000, jadi 6 × 25.000 × 1,5 = 225.000. Dibanding `=B2*C2*1.5`, versi ini lebih mudah dibaca.",
      },
      {
        title: "Total pembelian dihitung sekali",
        table: { headers: ["Pemasok", "Nilai PO"], rows: [["Andalas", 2500000], ["Bintang", 1800000], ["Andalas", 3100000], ["Cahaya", 900000]] },
        formula: "=LET(t,SUMIFS(B2:B5,A2:A5,\"Andalas\"),IF(t>5000000,t*0.98,t))",
        result: "`5488000`.",
        note: "`t` = 2.500.000 + 3.100.000 = 5.600.000, lebih dari 5 juta, jadi didiskon 2%: 5.600.000 × 0,98 = 5.488.000.",
      },
      {
        title: "PO yang barangnya kurang",
        table: { headers: ["Kode PO", "Dipesan", "Datang"], rows: [["PO-11", 100, 100], ["PO-12", 80, 65], ["PO-13", 50, 52], ["PO-14", 120, 90]] },
        formula: "=LET(sisa,C2:C5-B2:B5,FILTER(A2:A5,sisa<0))",
        result: "`PO-12` dan `PO-14`.",
        note: "`sisa` berisi 0, -15, 2, -30. Yang kurang dari 0 hanya baris `PO-12` dan `PO-14`.",
      },
    ],
    mistakes: [
      "Jumlah argumen genap, sehingga tidak ada hitungan terakhir dan Excel menolak rumusnya.",
      "Memberi nama yang mirip alamat sel, misalnya `AB1` atau `X2`.",
      "Memakai nama sebelum nama itu dibuat (urutan pasangan terbalik).",
      "Mengira nama `LET` bisa dipakai di sel lain; nama hanya berlaku di rumus itu.",
    ],
    shortcuts: [{ keys: "Alt+Enter", explain: "Di formula bar: pindah baris supaya tiap pasangan nama dan nilai tampil di barisnya sendiri." }],
  },
  {
    id: "gabung-array-dinamis",
    title: "Menggabungkan fungsi array dinamis",
    summary:
      "`FILTER`, `UNIQUE`, `SORT`, dan `SEQUENCE` bisa saling membungkus dalam satu rumus. Daftar yang disaring, tanpa dobel, dan terurut cukup ditulis di satu sel.",
    sections: [
      {
        heading: "Baca dari dalam ke luar",
        paragraphs: [
          "`SORT(UNIQUE(FILTER(...)))`: `FILTER` menyaring baris, `UNIQUE` membuang yang dobel dari hasil saringan, `SORT` mengurutkan daftar akhirnya.",
          "Cara menyusunnya: tulis `FILTER` dulu di sel kosong dan cek hasilnya. Lalu bungkus dengan `UNIQUE`, cek lagi, baru bungkus dengan `SORT`.",
          "Hitung isinya dengan `COUNTA` kalau yang dibutuhkan hanya jumlahnya: `COUNTA(UNIQUE(FILTER(...)))`.",
        ],
      },
      {
        heading: "SEQUENCE: deret angka",
        paragraphs: [
          "`SEQUENCE(rows)` membuat angka 1 sampai `rows` ke bawah. Argumen lain (`columns`, `start`, `step`) opsional.",
          "Isi `rows` dengan `COUNTA` dari kolom data, maka nomor urutnya bertambah sendiri saat baris data ditambah.",
        ],
      },
      {
        heading: "Hanya fungsi Excel 2021",
        paragraphs: [
          "Semua fungsi di level ini ada di Excel 2021. Fungsi yang lebih baru seperti penggabung array tidak dipakai, supaya file tetap jalan di laptop dan PC kantor.",
        ],
      },
    ],
    syntax: {
      formula: "=SORT(UNIQUE(FILTER(array, include)))",
      args: [
        { name: "FILTER", explain: "Paling dalam: ambil baris yang memenuhi syarat." },
        { name: "UNIQUE", explain: "Buang nilai yang dobel dari hasil saringan." },
        { name: "SORT", explain: "Paling luar: urutkan daftar akhirnya, A ke Z kalau tanpa argumen lain." },
      ],
    },
    examples: [
      {
        title: "Kurir yang mengirim ke Bogor",
        table: { headers: ["Kurir", "Kota"], rows: [["Dimas", "Bogor"], ["Ayu", "Depok"], ["Dimas", "Depok"], ["Bayu", "Bogor"], ["Ayu", "Bogor"], ["Dimas", "Bogor"]] },
        formula: "=SORT(UNIQUE(FILTER(A2:A7,B2:B7=\"Bogor\")))",
        result: "`Ayu`, `Bayu`, `Dimas`.",
        note: "`FILTER` memberi Dimas, Bayu, Ayu, Dimas. `UNIQUE` membuang Dimas yang kedua. `SORT` mengurutkan A ke Z.",
      },
      {
        title: "Ke berapa kota Dimas mengirim",
        table: { headers: ["Kurir", "Kota"], rows: [["Dimas", "Bogor"], ["Ayu", "Depok"], ["Dimas", "Depok"], ["Bayu", "Bogor"], ["Ayu", "Bogor"], ["Dimas", "Bogor"]] },
        formula: "=COUNTA(UNIQUE(FILTER(B2:B7,A2:A7=\"Dimas\")))",
        result: "`2`.",
        note: "Kota Dimas: Bogor, Depok, Bogor. Tanpa dobel tinggal Bogor dan Depok, jadi `COUNTA` memberi 2.",
      },
      {
        title: "Nomor urut karyawan",
        table: { headers: ["Nama Karyawan"], rows: [["Wati"], ["Joko"], ["Lina"], ["Arif"], ["Nur"]] },
        formula: "=SEQUENCE(COUNTA(A2:A6))",
        result: "`1`, `2`, `3`, `4`, `5` ke bawah.",
        note: "`COUNTA` memberi 5, jadi `SEQUENCE` membuat lima angka. Tambah satu nama di dalam range, nomornya ikut bertambah.",
      },
    ],
    mistakes: [
      "Membungkus dengan urutan terbalik, misalnya `FILTER(SORT(...))` dengan syarat dari data asli yang tidak terurut.",
      "Menulis semua fungsi sekaligus lalu bingung mencari salahnya; susun dan cek satu per satu.",
      "Mengetik angka di `SEQUENCE`, sehingga nomornya tidak ikut bertambah.",
    ],
    shortcuts: [{ keys: "Ctrl+Shift+U", explain: "Lebarkan formula bar supaya rumus yang panjang terlihat semua." }],
  },
];
