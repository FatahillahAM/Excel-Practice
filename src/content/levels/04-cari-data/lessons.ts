import type { Lesson } from "@/core/content/level-module";

/**
 * Level 4 "Cari data" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "vlookup",
    title: "VLOOKUP: cari kode, ambil data di sebelahnya",
    summary:
      "`VLOOKUP` mencari sebuah nilai di kolom paling kiri tabel, lalu mengambil isi kolom lain di baris yang sama. Cocok untuk mengambil nama, lokasi, atau harga dari sebuah kode.",
    sections: [
      {
        heading: "Cara kerjanya",
        paragraphs: [
          "Bayangkan buku telepon: kamu mencari nama di kolom pertama, lalu membaca nomornya di kolom sebelah. `VLOOKUP` melakukan hal yang sama, dari atas ke bawah (V = vertical).",
          "Syarat utamanya: kolom yang dicari harus kolom paling kiri dari tabel yang kamu blok.",
        ],
      },
      {
        heading: "Nomor kolom",
        paragraphs: [
          "Argumen ketiga adalah nomor kolom yang diambil, dihitung dari kolom paling kiri tabel yang diblok (bukan dari kolom `A` lembar). Kolom paling kiri = 1, sebelahnya = 2, dan seterusnya.",
        ],
      },
      {
        heading: "FALSE dan #N/A",
        paragraphs: [
          "Argumen keempat isi `FALSE` supaya Excel mencari yang sama persis. Kalau dikosongkan, Excel memakai pencocokan perkiraan dan bisa mengambil baris yang salah tanpa memberi tanda.",
          "Kalau nilai yang dicari tidak ada, hasilnya `#N/A`. Biasanya karena salah ketik, ada spasi berlebih, atau angka yang tersimpan sebagai teks.",
          "Kalau rumus mau disalin ke bawah, kunci tabelnya dengan `$` (misalnya `$A$2:$D$4`).",
        ],
      },
    ],
    syntax: {
      formula: "=VLOOKUP(lookup_value, table_array, col_index_num, FALSE)",
      args: [
        { name: "lookup_value", explain: "Nilai yang dicari, misalnya kode mesin atau sel yang berisi kode." },
        { name: "table_array", explain: "Tabel data. Kolom paling kirinya harus kolom kode." },
        { name: "col_index_num", explain: "Kolom ke berapa yang diambil, dihitung dari kiri tabel (kolom kode = 1)." },
        { name: "FALSE", explain: "Cocok persis. Hampir selalu isi `FALSE`." },
      ],
    },
    examples: [
      {
        title: "Lokasi mesin dari kodenya",
        table: {
          headers: ["Kode Mesin", "Nama Mesin", "Lokasi", "Tahun Beli"],
          rows: [
            ["M-101", "Mesin Injeksi", "Hall 1", 2018],
            ["M-102", "Mesin Blow", "Hall 2", 2020],
            ["M-103", "Mesin Potong", "Hall 1", 2016],
          ],
        },
        formula: "=VLOOKUP(\"M-102\",A2:D4,3,FALSE)",
        result: "Hall 2.",
        note: "Excel mencari M-102 di kolom `A`, ketemu di baris 3, lalu mengambil kolom ke-3 tabel (Lokasi). Ganti 3 dengan 4 untuk Tahun Beli (2020).",
      },
      {
        title: "Kode yang tidak ada",
        table: {
          headers: ["Kode Mesin", "Nama Mesin", "Lokasi", "Tahun Beli"],
          rows: [
            ["M-101", "Mesin Injeksi", "Hall 1", 2018],
            ["M-102", "Mesin Blow", "Hall 2", 2020],
            ["M-103", "Mesin Potong", "Hall 1", 2016],
          ],
        },
        formula: "=VLOOKUP(\"M-110\",A2:D4,2,FALSE)",
        result: "`#N/A`.",
        note: "M-110 tidak ada di kolom kode. `#N/A` artinya \"tidak ketemu\", bukan rumusnya rusak. Cek ejaan kode dan pastikan tidak ada spasi di depan atau belakang.",
      },
    ],
    mistakes: [
      "Kolom kode bukan kolom paling kiri tabel yang diblok, hasilnya `#N/A`.",
      "Menghitung nomor kolom dari kolom `A` lembar, padahal tabelnya mulai dari kolom lain.",
      "Lupa `FALSE`, sehingga Excel mengambil baris yang salah tanpa memberi error.",
      "Tabel tidak dikunci `$` waktu rumus disalin, sehingga range tabel ikut turun dan baris atas terlewat.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Kunci `table_array` sebelum rumus disalin." },
      { keys: "Ctrl+F", explain: "Cari kode di lembar untuk mengecek apakah memang ada." },
    ],
  },
  {
    id: "xlookup",
    title: "XLOOKUP: cari di mana saja, ambil dari mana saja",
    summary:
      "`XLOOKUP` adalah versi baru yang lebih fleksibel: kolom yang dicari dan kolom yang diambil ditulis terpisah, jadi bisa mencari ke kiri, tidak perlu menghitung nomor kolom, dan bisa memberi pengganti kalau tidak ketemu.",
    sections: [
      {
        heading: "Tiga argumen wajib",
        paragraphs: [
          "`XLOOKUP(lookup_value, lookup_array, return_array)`: apa yang dicari, di kolom mana mencarinya, dan dari kolom mana hasilnya diambil.",
          "Defaultnya sudah cocok persis, jadi tidak perlu `FALSE` seperti `VLOOKUP`. `lookup_array` dan `return_array` harus sama tinggi.",
        ],
      },
      {
        heading: "Bisa mencari ke kiri",
        paragraphs: [
          "Karena kolom hasil ditulis sendiri, kolom hasil boleh ada di kiri kolom yang dicari. Ini tidak bisa dilakukan `VLOOKUP`.",
        ],
      },
      {
        heading: "if_not_found",
        paragraphs: [
          "Argumen keempat berisi pengganti kalau tidak ketemu, misalnya `\"Belum terdaftar\"` atau `0`. Untuk kolom angka, pakai pengganti angka supaya kolomnya tetap bisa dijumlah.",
          "Kunci `lookup_array` dan `return_array` dengan `$` kalau rumus akan disalin.",
        ],
      },
    ],
    syntax: {
      formula: "=XLOOKUP(lookup_value, lookup_array, return_array, if_not_found)",
      args: [
        { name: "lookup_value", explain: "Nilai yang dicari." },
        { name: "lookup_array", explain: "Satu kolom tempat mencari nilai itu." },
        { name: "return_array", explain: "Satu kolom tempat hasil diambil; boleh di kiri atau kanan." },
        { name: "if_not_found", explain: "Opsional: pengganti kalau tidak ketemu. Tanpa ini hasilnya `#N/A`." },
      ],
    },
    examples: [
      {
        title: "Sertifikasi operator dari ID-nya",
        table: {
          headers: ["Nama Operator", "ID Operator", "Sertifikasi"],
          rows: [
            ["Rina", "OP-07", "Forklift"],
            ["Sigit", "OP-12", "Crane"],
            ["Tari", "OP-15", "Las"],
          ],
        },
        formula: "=XLOOKUP(\"OP-12\",B2:B4,C2:C4)",
        result: "Crane.",
        note: "Cari OP-12 di kolom `B`, ambil isi kolom `C` di baris yang sama.",
      },
      {
        title: "Mencari ke kiri: nama dari ID",
        table: {
          headers: ["Nama Operator", "ID Operator", "Sertifikasi"],
          rows: [
            ["Rina", "OP-07", "Forklift"],
            ["Sigit", "OP-12", "Crane"],
            ["Tari", "OP-15", "Las"],
          ],
        },
        formula: "=XLOOKUP(\"OP-15\",B2:B4,A2:A4)",
        result: "Tari.",
        note: "Kolom nama (`A`) ada di kiri kolom ID (`B`). Dengan `VLOOKUP` ini tidak bisa; dengan `XLOOKUP` cukup tulis `A2:A4` sebagai `return_array`.",
      },
      {
        title: "ID yang belum terdaftar",
        table: {
          headers: ["Nama Operator", "ID Operator", "Sertifikasi"],
          rows: [
            ["Rina", "OP-07", "Forklift"],
            ["Sigit", "OP-12", "Crane"],
            ["Tari", "OP-15", "Las"],
          ],
        },
        formula: "=XLOOKUP(\"OP-20\",B2:B4,A2:A4,\"Belum terdaftar\")",
        result: "Belum terdaftar.",
        note: "OP-20 tidak ada. Tanpa argumen keempat hasilnya `#N/A`; dengan argumen keempat muncul pesan yang lebih jelas.",
      },
    ],
    mistakes: [
      "`lookup_array` dan `return_array` beda tinggi (misalnya `B2:B4` dengan `A2:A9`), hasilnya `#VALUE!`.",
      "Memblok seluruh tabel sebagai `return_array` padahal yang dibutuhkan satu kolom.",
      "Pengganti teks (`\"-\"`) di kolom angka, sehingga kolom itu tidak bisa dijumlah dengan benar. Pakai `0`.",
      "Membuka file di Excel 2016 atau lebih lama: `XLOOKUP` belum ada dan muncul `#NAME?`.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Kunci `lookup_array` dan `return_array` sebelum rumus disalin." },
      { keys: "Ctrl+Shift+Down", explain: "Blok satu kolom dari sel aktif sampai data terakhir." },
    ],
  },
  {
    id: "match-dan-index",
    title: "MATCH dan INDEX+MATCH",
    summary:
      "`MATCH` memberi tahu posisi (baris ke berapa) sebuah nilai di dalam range. `INDEX` mengambil isi di posisi tertentu. Digabung, keduanya bisa mencari ke arah mana saja, termasuk ke kiri.",
    sections: [
      {
        heading: "MATCH: di urutan ke berapa?",
        paragraphs: [
          "`MATCH(lookup_value, lookup_array, 0)` menghasilkan angka posisi, bukan isinya. Kalau nilai ada di sel ketiga range, hasilnya 3. Angka `0` di akhir artinya cocok persis.",
        ],
      },
      {
        heading: "INDEX: ambil isi di posisi itu",
        paragraphs: [
          "`INDEX(array, row_num)` mengambil isi sel ke-`row_num` dari array. `INDEX(C2:C4,2)` mengambil sel kedua, yaitu `C3`.",
        ],
      },
      {
        heading: "Digabung",
        paragraphs: [
          "Taruh `MATCH` di tempat `row_num`: `INDEX(kolom_hasil, MATCH(nilai, kolom_cari, 0))`. `MATCH` menemukan posisinya, `INDEX` mengambil isinya dari kolom lain.",
          "Kolom hasil boleh di kiri atau kanan kolom cari, asalkan keduanya mulai dari baris yang sama dan sama tinggi.",
        ],
      },
    ],
    syntax: {
      formula: "=INDEX(array, MATCH(lookup_value, lookup_array, 0))",
      args: [
        { name: "array", explain: "Kolom tempat hasil diambil." },
        { name: "lookup_value", explain: "Nilai yang dicari." },
        { name: "lookup_array", explain: "Kolom tempat nilai itu dicari; harus sejajar dengan `array`." },
        { name: "0", explain: "Jenis pencocokan `MATCH`: `0` = cocok persis." },
      ],
    },
    examples: [
      {
        title: "Posisi alat ukur di daftar (MATCH)",
        table: {
          headers: ["Kode Alat", "Nama Alat", "Interval Kalibrasi (bulan)"],
          rows: [
            ["AL-01", "Jangka Sorong", 6],
            ["AL-02", "Mikrometer", 12],
            ["AL-03", "Timbangan Digital", 3],
          ],
        },
        formula: "=MATCH(\"AL-03\",A2:A4,0)",
        result: "3.",
        note: "AL-03 adalah isi ketiga dari range `A2:A4` (di baris lembar 4). `MATCH` menghitung posisi di dalam range, bukan nomor baris lembar.",
      },
      {
        title: "Ambil isi ke-2 (INDEX)",
        table: {
          headers: ["Kode Alat", "Nama Alat", "Interval Kalibrasi (bulan)"],
          rows: [
            ["AL-01", "Jangka Sorong", 6],
            ["AL-02", "Mikrometer", 12],
            ["AL-03", "Timbangan Digital", 3],
          ],
        },
        formula: "=INDEX(C2:C4,2)",
        result: "12.",
        note: "Sel kedua dari `C2:C4` adalah `C3`, interval kalibrasi Mikrometer.",
      },
      {
        title: "Nama alat dari kodenya (INDEX+MATCH)",
        table: {
          headers: ["Kode Alat", "Nama Alat", "Interval Kalibrasi (bulan)"],
          rows: [
            ["AL-01", "Jangka Sorong", 6],
            ["AL-02", "Mikrometer", 12],
            ["AL-03", "Timbangan Digital", 3],
          ],
        },
        formula: "=INDEX(B2:B4,MATCH(\"AL-03\",A2:A4,0))",
        result: "Timbangan Digital.",
        note: "`MATCH` menghasilkan 3, lalu `INDEX(B2:B4,3)` mengambil isi ketiga kolom Nama Alat.",
      },
    ],
    mistakes: [
      "Lupa `0` di `MATCH`, sehingga Excel memakai pencocokan perkiraan dan posisinya bisa salah.",
      "Kolom `INDEX` dan kolom `MATCH` mulai di baris berbeda (`B2:B4` dengan `A3:A5`), hasilnya bergeser satu baris.",
      "Mengira `MATCH` mengembalikan isi sel. `MATCH` hanya memberi angka posisi.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Kunci kedua range sebelum rumus disalin." },
      { keys: "F9", explain: "Saat mengedit rumus, blok bagian `MATCH(…)` lalu tekan [[F9]] untuk melihat angkanya; tekan [[Esc]] supaya rumus tidak berubah." },
    ],
  },
];
