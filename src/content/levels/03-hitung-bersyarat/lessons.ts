import type { Lesson } from "@/core/content/level-module";

/**
 * Level 3 "Hitung bersyarat" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "countifs",
    title: "COUNTIFS: hitung dengan banyak syarat",
    summary:
      "`COUNTIFS` menghitung baris yang memenuhi semua syarat sekaligus. Setiap syarat ditulis berpasangan: range yang diperiksa, lalu kriterianya.",
    sections: [
      {
        heading: "Pasangan range dan kriteria",
        paragraphs: [
          "`COUNTIFS(criteria_range1, criteria1, criteria_range2, criteria2, …)`. Pasangan pertama: range dan syaratnya. Pasangan kedua: range lain dan syaratnya. Begitu seterusnya.",
          "Sebuah baris dihitung hanya kalau semua pasangan terpenuhi di baris yang sama. Jadi `COUNTIFS` bekerja seperti `AND`.",
        ],
      },
      {
        heading: "Semua range harus sama tinggi",
        paragraphs: [
          "Kalau range pertama `B2:B6`, range kedua juga harus 5 baris, misalnya `C2:C6`. Range yang beda tinggi menghasilkan `#VALUE!`.",
        ],
      },
      {
        heading: "Kriteria angka",
        paragraphs: [
          "Sama seperti `COUNTIF`: operator dan angka di dalam kutip (`\">=88\"`, `\"<10\"`). Untuk rentang angka, pakai range yang sama dua kali: `B2:B6,\">=80\",B2:B6,\"<=90\"`.",
        ],
      },
    ],
    syntax: {
      formula: "=COUNTIFS(criteria_range1, criteria1, criteria_range2, criteria2)",
      args: [
        { name: "criteria_range1", explain: "Range syarat pertama, misalnya kolom area." },
        { name: "criteria1", explain: "Syarat untuk range pertama: teks, angka, atau operator dalam kutip." },
        { name: "criteria_range2, criteria2", explain: "Pasangan kedua. Tambah pasangan lagi sesuai kebutuhan." },
      ],
    },
    examples: [
      {
        title: "Tiket perbaikan urgent di area Cetak",
        table: {
          headers: ["No Tiket", "Area", "Prioritas", "Status"],
          rows: [
            ["T-01", "Cetak", "Urgent", "Selesai"],
            ["T-02", "Rakit", "Biasa", "Proses"],
            ["T-03", "Cetak", "Urgent", "Proses"],
            ["T-04", "Cetak", "Biasa", "Selesai"],
            ["T-05", "Rakit", "Urgent", "Proses"],
          ],
        },
        formula: "=COUNTIFS(B2:B6,\"Cetak\",C2:C6,\"Urgent\")",
        result: "2.",
        note: "Yang areanya Cetak: T-01, T-03, T-04. Dari ketiganya, yang Urgent hanya T-01 dan T-03. T-05 Urgent tapi bukan Cetak, jadi tidak dihitung.",
      },
      {
        title: "Sampel lolos uji suhu dan kadar air",
        table: {
          headers: ["Sampel", "Suhu Uji (°C)", "Kadar Air (%)"],
          rows: [
            ["S1", 85, 12],
            ["S2", 92, 9],
            ["S3", 88, 8],
            ["S4", 95, 11],
            ["S5", 90, 7],
          ],
        },
        formula: "=COUNTIFS(B2:B6,\">=88\",C2:C6,\"<10\")",
        result: "3.",
        note: "S1 gagal suhu. S4 suhunya cukup tapi kadar airnya 11. Sisanya S2, S3, S5 memenuhi dua syarat.",
      },
    ],
    mistakes: [
      "Menulis kriteria dulu baru range. Urutannya selalu range, lalu kriteria.",
      "Range beda tinggi (`B2:B6` dengan `C2:C9`), hasilnya `#VALUE!`.",
      "Mengira `COUNTIFS` menghitung \"salah satu\" syarat. Ia menghitung baris yang memenuhi semua syarat.",
    ],
    shortcuts: [
      { keys: "Ctrl+A", explain: "Buka `Function Arguments` untuk mengisi pasangan range-kriteria satu per satu." },
      { keys: "F4", explain: "Kunci range sebelum rumus disalin." },
    ],
  },
  {
    id: "sumif-sumifs",
    title: "SUMIF dan SUMIFS",
    summary:
      "`SUMIF` menjumlahkan angka di baris yang memenuhi satu syarat. `SUMIFS` untuk banyak syarat. Perbedaan pentingnya: urutan argumennya tidak sama.",
    sections: [
      {
        heading: "SUMIF: syarat dulu, kolom jumlah di akhir",
        paragraphs: [
          "`SUMIF(range, criteria, sum_range)`: periksa `range` dengan `criteria`, lalu jumlahkan angka di `sum_range` pada baris yang cocok.",
        ],
      },
      {
        heading: "SUMIFS: kolom jumlah paling depan",
        paragraphs: [
          "`SUMIFS(sum_range, criteria_range1, criteria1, …)`: kolom yang dijumlah ditulis pertama, lalu pasangan range-kriteria sebanyak yang perlu.",
          "Tips: biasakan pakai `SUMIFS` saja, bahkan untuk satu syarat. Urutannya selalu sama, jadi tidak perlu mengingat dua pola.",
        ],
      },
      {
        heading: "Jangan tertukar",
        paragraphs: [
          "Kalau `sum_range` di `SUMIFS` ditaruh di akhir seperti `SUMIF`, Excel menganggap kolom teks sebagai kolom yang dijumlah dan hasilnya 0 atau error. Lihat tooltip waktu mengetik: argumen yang tebal adalah yang sedang kamu isi.",
        ],
      },
    ],
    syntax: {
      formula: "=SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2)",
      args: [
        { name: "sum_range", explain: "Kolom angka yang dijumlah. Di `SUMIF`, argumen ini justru paling akhir." },
        { name: "criteria_range1", explain: "Kolom yang diperiksa untuk syarat pertama." },
        { name: "criteria1", explain: "Syarat pertama." },
        { name: "criteria_range2, criteria2", explain: "Pasangan berikutnya (opsional)." },
      ],
    },
    examples: [
      {
        title: "Total biji plastik yang masuk (SUMIF)",
        table: {
          headers: ["Bahan Baku", "Pemasok", "Berat (kg)"],
          rows: [
            ["Biji Plastik", "PT Andal", 500],
            ["Pigmen", "CV Maju", 40],
            ["Biji Plastik", "CV Maju", 300],
            ["Biji Plastik", "PT Andal", 250],
            ["Pigmen", "PT Andal", 60],
          ],
        },
        formula: "=SUMIF(A2:A6,\"Biji Plastik\",C2:C6)",
        result: "1050 kg.",
        note: "Baris Biji Plastik: 500 + 300 + 250 = 1050. Kolom yang diperiksa `A2:A6`, kolom yang dijumlah `C2:C6` (paling akhir).",
      },
      {
        title: "Biji plastik dari PT Andal saja (SUMIFS)",
        table: {
          headers: ["Bahan Baku", "Pemasok", "Berat (kg)"],
          rows: [
            ["Biji Plastik", "PT Andal", 500],
            ["Pigmen", "CV Maju", 40],
            ["Biji Plastik", "CV Maju", 300],
            ["Biji Plastik", "PT Andal", 250],
            ["Pigmen", "PT Andal", 60],
          ],
        },
        formula: "=SUMIFS(C2:C6,A2:A6,\"Biji Plastik\",B2:B6,\"PT Andal\")",
        result: "750 kg.",
        note: "Hanya baris yang memenuhi dua syarat: 500 + 250. Perhatikan `C2:C6` sekarang di depan.",
      },
    ],
    mistakes: [
      "Menaruh `sum_range` di posisi yang salah karena tertukar pola `SUMIF` dan `SUMIFS`.",
      "`sum_range` dan range syarat beda tinggi.",
      "Angka di kolom jumlah tersimpan sebagai teks (rata kiri, ada segitiga hijau), sehingga tidak ikut dijumlah.",
    ],
    shortcuts: [
      { keys: "Ctrl+A", explain: "Buka `Function Arguments` supaya urutan argumen terlihat jelas." },
      { keys: "Alt+=", explain: "`SUM` biasa untuk mengecek total keseluruhan sebagai pembanding." },
    ],
  },
  {
    id: "averageif-averageifs",
    title: "AVERAGEIF, AVERAGEIFS, dan #DIV/0!",
    summary:
      "`AVERAGEIF` dan `AVERAGEIFS` menghitung rata-rata hanya dari baris yang memenuhi syarat. Kalau tidak ada satu pun baris yang cocok, hasilnya `#DIV/0!`.",
    sections: [
      {
        heading: "Pola sama dengan SUMIF/SUMIFS",
        paragraphs: [
          "`AVERAGEIF(range, criteria, average_range)`: kolom rata-rata di akhir. `AVERAGEIFS(average_range, criteria_range1, criteria1, …)`: kolom rata-rata di depan. Persis seperti `SUMIF` dan `SUMIFS`.",
        ],
      },
      {
        heading: "Kenapa muncul #DIV/0!?",
        paragraphs: [
          "Rata-rata = jumlah dibagi banyaknya data. Kalau tidak ada baris yang cocok, banyaknya 0, dan pembagian dengan 0 menghasilkan `#DIV/0!`. Rumusnya tidak salah; datanya memang tidak ada.",
          "Periksa dulu ejaan kriteria. Kalau memang tidak ada data, kamu bisa membungkusnya dengan `IFERROR` untuk menampilkan pengganti.",
        ],
      },
      {
        heading: "Desimal",
        paragraphs: [
          "Rata-rata sering punya banyak angka di belakang koma. Atur tampilannya dengan tombol `Decrease Decimal` di tab `Home`. Nilai aslinya tidak berubah, hanya tampilannya.",
        ],
      },
    ],
    syntax: {
      formula: "=AVERAGEIFS(average_range, criteria_range1, criteria1)",
      args: [
        { name: "average_range", explain: "Kolom angka yang dirata-rata." },
        { name: "criteria_range1", explain: "Kolom yang diperiksa." },
        { name: "criteria1", explain: "Syaratnya. Tambah pasangan lain untuk syarat berikutnya." },
      ],
    },
    examples: [
      {
        title: "Rata-rata durasi perbaikan listrik (AVERAGEIF)",
        table: {
          headers: ["Teknisi", "Jenis Perbaikan", "Durasi (menit)"],
          rows: [
            ["Dewi", "Listrik", 40],
            ["Eko", "Mekanik", 90],
            ["Dewi", "Mekanik", 60],
            ["Fajar", "Listrik", 50],
            ["Eko", "Listrik", 30],
          ],
        },
        formula: "=AVERAGEIF(B2:B6,\"Listrik\",C2:C6)",
        result: "40 menit.",
        note: "Baris Listrik: 40, 50, 30. Jumlahnya 120, dibagi 3 baris = 40.",
      },
      {
        title: "Eko di perbaikan mekanik (AVERAGEIFS)",
        table: {
          headers: ["Teknisi", "Jenis Perbaikan", "Durasi (menit)"],
          rows: [
            ["Dewi", "Listrik", 40],
            ["Eko", "Mekanik", 90],
            ["Dewi", "Mekanik", 60],
            ["Fajar", "Listrik", 50],
            ["Eko", "Listrik", 30],
          ],
        },
        formula: "=AVERAGEIFS(C2:C6,A2:A6,\"Eko\",B2:B6,\"Mekanik\")",
        result: "90 menit.",
        note: "Hanya satu baris yang memenuhi dua syarat (Eko + Mekanik), jadi rata-ratanya 90.",
      },
      {
        title: "Tidak ada yang cocok",
        table: {
          headers: ["Teknisi", "Jenis Perbaikan", "Durasi (menit)"],
          rows: [
            ["Dewi", "Listrik", 40],
            ["Eko", "Mekanik", 90],
            ["Dewi", "Mekanik", 60],
            ["Fajar", "Listrik", 50],
            ["Eko", "Listrik", 30],
          ],
        },
        formula: "=AVERAGEIFS(C2:C6,A2:A6,\"Fajar\",B2:B6,\"Mekanik\")",
        result: "`#DIV/0!`.",
        note: "Fajar tidak pernah mengerjakan perbaikan mekanik, jadi tidak ada angka untuk dirata-rata.",
      },
    ],
    mistakes: [
      "Menganggap `#DIV/0!` sebagai rumus rusak. Cek dulu: memang tidak ada data yang cocok, atau kriterianya salah ketik?",
      "Tertukar posisi `average_range` antara `AVERAGEIF` dan `AVERAGEIFS`.",
      "Membulatkan dengan mengetik ulang angkanya. Atur desimal lewat format saja.",
    ],
    shortcuts: [
      { keys: "Ctrl+1", explain: "Buka `Format Cells` untuk mengatur jumlah desimal." },
      { keys: "Ctrl+Shift+!", explain: "Format angka dengan dua desimal dan pemisah ribuan." },
    ],
  },
  {
    id: "maxifs-minifs",
    title: "MAXIFS dan MINIFS",
    summary:
      "`MAXIFS` mencari angka terbesar dan `MINIFS` angka terkecil, tapi hanya dari baris yang memenuhi syarat. Polanya sama dengan `SUMIFS`: kolom angka di depan.",
    sections: [
      {
        heading: "Bentuknya",
        paragraphs: [
          "`MAXIFS(max_range, criteria_range1, criteria1, …)` dan `MINIFS(min_range, criteria_range1, criteria1, …)`. Kolom angka yang dicari nilai terbesar/terkecilnya ditulis paling depan.",
          "Kedua fungsi ini ada di Excel 2021. Di Excel versi lama (2016 ke bawah) tidak ada, dan hasilnya `#NAME?`.",
        ],
      },
      {
        heading: "Kalau tidak ada yang cocok",
        paragraphs: [
          "Berbeda dengan rata-rata, `MAXIFS`/`MINIFS` menghasilkan 0 kalau tidak ada baris yang cocok, bukan error. Hati-hati: angka 0 itu bisa disangka data asli.",
        ],
      },
    ],
    syntax: {
      formula: "=MAXIFS(max_range, criteria_range1, criteria1)",
      args: [
        { name: "max_range", explain: "Kolom angka. Untuk `MINIFS` namanya `min_range`." },
        { name: "criteria_range1", explain: "Kolom yang diperiksa." },
        { name: "criteria1", explain: "Syaratnya. Pasangan lain boleh ditambah." },
      ],
    },
    examples: [
      {
        title: "Suhu tertinggi Chiller A",
        table: {
          headers: ["Ruang Pendingin", "Jam Cek", "Suhu (°C)"],
          rows: [
            ["Chiller A", "08.00", 4],
            ["Chiller B", "08.00", 6],
            ["Chiller A", "12.00", 7],
            ["Chiller B", "12.00", 3],
            ["Chiller A", "16.00", 5],
          ],
        },
        formula: "=MAXIFS(C2:C6,A2:A6,\"Chiller A\")",
        result: "7 °C.",
        note: "Suhu Chiller A: 4, 7, 5. Yang terbesar 7. Angka 6 milik Chiller B, jadi diabaikan.",
      },
      {
        title: "Suhu terendah Chiller B",
        table: {
          headers: ["Ruang Pendingin", "Jam Cek", "Suhu (°C)"],
          rows: [
            ["Chiller A", "08.00", 4],
            ["Chiller B", "08.00", 6],
            ["Chiller A", "12.00", 7],
            ["Chiller B", "12.00", 3],
            ["Chiller A", "16.00", 5],
          ],
        },
        formula: "=MINIFS(C2:C6,A2:A6,\"Chiller B\")",
        result: "3 °C.",
        note: "Suhu Chiller B: 6 dan 3. Yang terkecil 3. Kalau kriterianya \"Chiller C\" (tidak ada), hasilnya 0.",
      },
    ],
    mistakes: [
      "Menaruh kolom angka di akhir seperti `SUMIF`. Di `MAXIFS`/`MINIFS` selalu di depan.",
      "Membaca hasil 0 sebagai data asli, padahal artinya tidak ada baris yang cocok.",
      "Memakai `MAX` biasa lalu memilih manual. `MAX` tidak peduli syarat.",
    ],
    shortcuts: [
      { keys: "Ctrl+Shift+L", explain: "Filter manual untuk mengecek hasil: saring satu ruang, lalu lihat angkanya." },
      { keys: "F4", explain: "Kunci range sebelum rumus disalin." },
    ],
  },
  {
    id: "kriteria-dari-sel",
    title: "Kriteria dari sel dan mengunci rentang",
    summary:
      "Supaya satu rumus bisa disalin ke seluruh tabel rekap, kriterianya diambil dari sel (bukan diketik) dan range datanya dikunci dengan `$`.",
    sections: [
      {
        heading: "Kriteria dari sel",
        paragraphs: [
          "Daripada `\"PT Andal\"`, rujuk sel yang berisi nama itu, misalnya `C2`. Waktu rumus disalin ke bawah, `C2` bergeser jadi `C3`, `C4`, jadi tiap baris rekap memakai kriterianya sendiri.",
          "Untuk operator, operatornya tetap di dalam kutip lalu disambung dengan `&`: `\">=\"&D2`.",
        ],
      },
      {
        heading: "Mengunci range data",
        paragraphs: [
          "Range data (`$A$2:$A$6`, `$B$2:$B$6`) harus dikunci. Kalau tidak, waktu disalin ke bawah range ikut turun dan sebagian data terlewat.",
          "Untuk tabel rekap dua arah (kriteria di kolom kiri dan baris atas), pakai referensi campuran: `$C2` untuk kriteria di kolom, `D$1` untuk kriteria di baris.",
        ],
      },
      {
        heading: "Range terbatas atau kolom penuh",
        paragraphs: [
          "Range bisa ditulis terbatas (`$A$2:$A$6`) atau kolom penuh (`A:A`). Kolom penuh tidak perlu dikunci barisnya dan otomatis ikut data baru, tapi pastikan tidak ada angka lain di kolom itu (misalnya baris total) yang ikut terhitung.",
        ],
      },
    ],
    syntax: {
      formula: "=SUMIF($A$2:$A$6, C2, $B$2:$B$6)",
      args: [
        { name: "$A$2:$A$6", explain: "Range syarat, dikunci supaya tidak bergeser." },
        { name: "C2", explain: "Kriteria dari sel, tidak dikunci supaya ikut turun per baris rekap." },
        { name: "$B$2:$B$6", explain: "Range yang dijumlah, juga dikunci." },
        { name: "\">=\"&D2", explain: "Bentuk kriteria operator dari sel: operator di kutip, `&`, lalu sel." },
      ],
    },
    examples: [
      {
        title: "Rekap berat per pemasok, satu rumus untuk semua",
        table: {
          headers: ["Pemasok", "Berat (kg)", "Rekap Pemasok", "Total (kg)"],
          rows: [
            ["PT Andal", 500, "PT Andal", ""],
            ["CV Maju", 40, "CV Maju", ""],
            ["CV Maju", 300, "UD Jaya", ""],
            ["PT Andal", 250, "", ""],
            ["UD Jaya", 60, "", ""],
          ],
        },
        formula: "=SUMIF($A$2:$A$6,C2,$B$2:$B$6)",
        result: "`D2` = 750, `D3` = 340, `D4` = 60.",
        note: "Ketik di `D2`, salin ke `D3:D4`. Range data tetap karena dikunci, kriteria bergeser dari `C2` ke `C3` dan `C4`. Tidak ada nama pemasok yang diketik di rumus.",
      },
      {
        title: "Berapa kiriman di atas batas minimal?",
        table: {
          headers: ["Pemasok", "Berat (kg)", "Minimal (kg)", "Jumlah Kiriman"],
          rows: [
            ["PT Andal", 500, 100, ""],
            ["CV Maju", 40, "", ""],
            ["CV Maju", 300, "", ""],
            ["PT Andal", 250, "", ""],
            ["UD Jaya", 60, "", ""],
          ],
        },
        formula: "=COUNTIF($B$2:$B$6,\">=\"&C2)",
        result: "3.",
        note: "`C2` berisi 100, jadi kriterianya `\">=100\"`: 500, 300, dan 250. Ganti `C2` menjadi 300, hasilnya langsung 2.",
      },
    ],
    mistakes: [
      "Range data tidak dikunci, sehingga baris rekap di bawah menghitung range yang sudah turun.",
      "Kriteria ikut dikunci (`$C$2`), sehingga semua baris rekap menampilkan hasil yang sama.",
      "Menulis `\">=C2\"`, sehingga C2 dibaca sebagai teks. Yang benar `\">=\"&C2`.",
      "Memakai kolom penuh padahal di kolom yang sama ada baris total, sehingga total ikut terhitung dua kali.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Ganti jenis kunci alamat yang sedang diketik." },
      { keys: "Ctrl+D", explain: "Salin rumus rekap ke baris-baris di bawahnya." },
      { keys: "Ctrl+R", explain: "Salin rumus rekap ke kolom-kolom di kanannya." },
    ],
  },
];
