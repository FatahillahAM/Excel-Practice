import type { Lesson } from "@/core/content/level-module";

/**
 * Level 2 "Logika" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions.
 */
export const LESSONS: readonly Lesson[] = [
  {
    id: "operator-perbandingan",
    title: "Operator perbandingan dan TRUE/FALSE",
    summary:
      "Operator perbandingan menanyakan sesuatu ke Excel, misalnya \"apakah suhu lebih dari batas?\". Jawabannya selalu `TRUE` (benar) atau `FALSE` (salah). Inilah bahan dasar semua rumus logika.",
    sections: [
      {
        heading: "Enam operator",
        paragraphs: [
          "`=` sama dengan, `<>` tidak sama dengan, `>` lebih dari, `<` kurang dari, `>=` lebih dari atau sama dengan, `<=` kurang dari atau sama dengan.",
          "Perhatikan `>=`: tanda `>` dulu, baru `=`. Di Excel tidak ada simbol ≥, jadi harus diketik dua karakter itu.",
        ],
      },
      {
        heading: "Hasilnya TRUE atau FALSE",
        paragraphs: [
          "Ketik `=B2>C2` di sebuah sel, hasilnya `TRUE` kalau isi `B2` lebih besar dari `C2`, dan `FALSE` kalau tidak. Hasil ini belum berupa kata yang enak dibaca, tapi nanti dipakai sebagai syarat di `IF`, `FILTER`, dan fungsi lain.",
        ],
      },
      {
        heading: "Membandingkan teks",
        paragraphs: [
          "Teks ditulis di dalam tanda kutip dua: `=B2=\"Surabaya\"`. Besar-kecil huruf tidak dibedakan, jadi \"surabaya\" dianggap sama.",
          "Tapi ejaan dan spasi harus sama persis. \"Surabaya \" (ada spasi di belakang) tidak sama dengan \"Surabaya\". Lebih aman lagi, taruh teks pembanding di satu sel lalu rujuk selnya.",
        ],
      },
    ],
    syntax: {
      formula: "=B2>C2",
      args: [
        { name: "B2", explain: "Nilai pertama yang dibandingkan (sel, angka, atau teks dalam kutip)." },
        { name: ">", explain: "Operator perbandingan: `=`, `<>`, `>`, `<`, `>=`, atau `<=`." },
        { name: "C2", explain: "Nilai kedua. Hasil rumus: `TRUE` atau `FALSE`." },
      ],
    },
    examples: [
      {
        title: "Apakah suhu oven melewati batas?",
        table: {
          headers: ["Oven", "Suhu (°C)", "Batas Maks (°C)", "Lewat Batas?"],
          rows: [
            ["Oven-1", 182, 180, ""],
            ["Oven-2", 175, 180, ""],
            ["Oven-3", 180, 180, ""],
          ],
        },
        formula: "=B2>C2",
        result: "`D2` TRUE, `D3` FALSE, `D4` FALSE.",
        note: "Oven-3 tepat 180, dan 180 tidak lebih dari 180, jadi `FALSE`. Kalau batasnya mau ikut dihitung lewat, pakai `>=`.",
      },
      {
        title: "Palet tujuan Surabaya",
        table: {
          headers: ["Palet", "Tujuan", "Ke Surabaya?"],
          rows: [
            ["P-01", "Surabaya", ""],
            ["P-02", "Medan", ""],
            ["P-03", "surabaya", ""],
          ],
        },
        formula: "=B2=\"Surabaya\"",
        result: "TRUE, FALSE, TRUE.",
        note: "`=` pertama berarti \"ini rumus\", `=` kedua berarti \"sama dengan\". P-03 tetap `TRUE` karena besar-kecil huruf tidak dibedakan. Kebalikannya, `=B2<>\"Surabaya\"`, menghasilkan FALSE, TRUE, FALSE.",
      },
    ],
    mistakes: [
      "Mengetik `=>` atau `=<`. Yang benar `>=` dan `<=`.",
      "Lupa tanda kutip pada teks (`=B2=Surabaya`), hasilnya `#NAME?`.",
      "Menulis angka dalam kutip (`=B2>\"180\"`). Angka ditulis tanpa kutip, kalau tidak hasilnya bisa keliru.",
      "Ada spasi tersembunyi di data teks, sehingga perbandingan yang kelihatannya sama malah `FALSE`.",
    ],
    shortcuts: [
      { keys: "Ctrl+D", explain: "Salin rumus perbandingan ke baris-baris di bawahnya." },
      { keys: "F2", explain: "Lihat dan perbaiki rumus di sel aktif." },
    ],
  },
  {
    id: "fungsi-if",
    title: "IF: syarat, hasil benar, hasil salah",
    summary:
      "`IF` memilih satu dari dua hasil berdasarkan syarat: kalau syaratnya `TRUE` keluar hasil pertama, kalau `FALSE` keluar hasil kedua. Hasilnya bisa teks, angka, hasil hitungan, atau sel kosong.",
    sections: [
      {
        heading: "Tiga bagian IF",
        paragraphs: [
          "`IF(logical_test, value_if_true, value_if_false)`. Baca seperti kalimat: \"Kalau `logical_test` benar, tampilkan `value_if_true`; kalau tidak, tampilkan `value_if_false`.\"",
          "Ketiga bagian dipisah koma. Kalau Excel di komputermu memakai titik koma (`;`), ikuti yang muncul di tooltip waktu kamu mengetik `=IF(`.",
        ],
      },
      {
        heading: "Hasil teks, angka, atau hitungan",
        paragraphs: [
          "Hasil teks ditulis dalam kutip: `\"OK\"`. Hasil angka tanpa kutip: `0`. Hasil juga boleh berupa rumus, misalnya `B2-C2`, jadi `IF` bisa menghitung hanya kalau syaratnya terpenuhi.",
          "Kalau ingin sel terlihat kosong, pakai dua tanda kutip tanpa isi: `\"\"`. Sel itu tidak benar-benar kosong (berisi teks kosong), tapi tampilannya bersih.",
        ],
      },
      {
        heading: "Batas di satu sel",
        paragraphs: [
          "Daripada mengetik angka batas di dalam rumus, taruh batas di satu sel lalu rujuk dengan `$`, misalnya `B2<=$F$1`. Kalau batas berubah, cukup ganti satu sel.",
        ],
      },
    ],
    syntax: {
      formula: "=IF(logical_test, value_if_true, value_if_false)",
      args: [
        { name: "logical_test", explain: "Syarat yang menghasilkan `TRUE`/`FALSE`, misalnya `B2<=505`." },
        { name: "value_if_true", explain: "Hasil kalau syarat benar: teks dalam kutip, angka, atau hitungan." },
        { name: "value_if_false", explain: "Hasil kalau syarat salah. `\"\"` membuat sel tampak kosong." },
      ],
    },
    examples: [
      {
        title: "Cek berat kemasan",
        table: {
          headers: ["Kemasan", "Berat (gram)", "Hasil Timbang"],
          rows: [
            ["K-01", 498, ""],
            ["K-02", 505, ""],
            ["K-03", 512, ""],
          ],
        },
        formula: "=IF(B2<=505,\"OK\",\"Lebih\")",
        result: "OK, OK, Lebih.",
        note: "Syaratnya \"berat paling banyak 505 gram\". K-02 tepat 505 tetap OK karena memakai `<=`.",
      },
      {
        title: "Kelebihan muatan truk",
        table: {
          headers: ["Truk", "Muatan (kg)", "Batas (kg)", "Kelebihan (kg)"],
          rows: [
            ["TR-1", 5200, 5000, ""],
            ["TR-2", 4800, 5000, ""],
            ["TR-3", 5600, 5000, ""],
          ],
        },
        formula: "=IF(B2>C2,B2-C2,\"\")",
        result: "200, (kosong), 600.",
        note: "Kalau muatan melebihi batas, `IF` menghitung selisihnya. Kalau tidak, sel dibiarkan tampak kosong dengan `\"\"`, bukan angka 0 atau tulisan \"tidak\".",
      },
    ],
    mistakes: [
      "Lupa kutip pada hasil teks (`=IF(B2<=505,OK,Lebih)`), hasilnya `#NAME?`.",
      "Memberi kutip pada hasil hitungan (`\"B2-C2\"`), sehingga yang muncul tulisan B2-C2, bukan angkanya.",
      "Kurang satu kurung tutup atau koma di tempat yang salah. Perhatikan tooltip yang menebalkan argumen aktif.",
      "Batas diketik di rumus, lalu lupa diubah di semua baris waktu batasnya berganti.",
    ],
    shortcuts: [
      { keys: "Ctrl+A", explain: "Setelah mengetik `=IF(`, buka kotak `Function Arguments` untuk mengisi tiap bagian satu per satu." },
      { keys: "F4", explain: "Kunci sel batas (`$F$1`) waktu mengetik syarat." },
    ],
  },
  {
    id: "ifs-dan-if-bertingkat",
    title: "IFS dan IF bertingkat",
    summary:
      "Kalau hasilnya lebih dari dua kategori, pakai `IF` di dalam `IF` (bertingkat) atau `IFS` yang berisi daftar pasangan syarat-hasil. Excel memeriksa dari syarat pertama dan berhenti di syarat pertama yang benar.",
    sections: [
      {
        heading: "IF bertingkat",
        paragraphs: [
          "Bagian `value_if_false` dari `IF` diisi `IF` lagi: `=IF(syarat1,hasil1,IF(syarat2,hasil2,hasil3))`. Artinya: cek syarat1; kalau tidak terpenuhi, cek syarat2; kalau tetap tidak, keluarkan hasil3.",
          "Setiap `IF` membuka satu kurung, jadi di akhir ada beberapa kurung tutup sekaligus.",
        ],
      },
      {
        heading: "IFS",
        paragraphs: [
          "`IFS` menulis hal yang sama dengan lebih rapi: `=IFS(syarat1,hasil1,syarat2,hasil2,TRUE,hasil3)`. Pasangan terakhir memakai `TRUE` sebagai syarat yang selalu benar, jadi berfungsi sebagai \"selain itu\".",
          "Tanpa pasangan `TRUE` di akhir, baris yang tidak memenuhi syarat mana pun menghasilkan `#N/A`.",
        ],
      },
      {
        heading: "Urutan syarat itu penting",
        paragraphs: [
          "Karena Excel berhenti di syarat pertama yang benar, tulis syarat paling ketat dulu. Untuk batas \"≥7\" dan \"≥4.5\", cek `>=7` dulu. Kalau `>=4.5` ditulis duluan, nilai 8.9 sudah berhenti di situ dan tidak pernah sampai ke `>=7`.",
        ],
      },
    ],
    syntax: {
      formula: "=IFS(logical_test1, value_if_true1, logical_test2, value_if_true2, TRUE, value_else)",
      args: [
        { name: "logical_test1", explain: "Syarat pertama (paling ketat)." },
        { name: "value_if_true1", explain: "Hasil kalau syarat pertama benar." },
        { name: "logical_test2, value_if_true2", explain: "Pasangan berikutnya; boleh ditambah sesuai jumlah kategori." },
        { name: "TRUE, value_else", explain: "Penutup: hasil untuk semua yang tidak memenuhi syarat sebelumnya." },
      ],
    },
    examples: [
      {
        title: "Kondisi getaran pompa (IFS)",
        table: {
          headers: ["Pompa", "Getaran (mm/s)", "Kondisi"],
          rows: [
            ["Pompa-1", 2.1, ""],
            ["Pompa-2", 5.4, ""],
            ["Pompa-3", 8.9, ""],
          ],
        },
        formula: "=IFS(B2>=7,\"Bahaya\",B2>=4.5,\"Waspada\",TRUE,\"Aman\")",
        result: "Aman, Waspada, Bahaya.",
        note: "Pompa-3 (8.9) berhenti di syarat pertama. Pompa-2 (5.4) gagal syarat pertama, lolos syarat kedua. Pompa-1 (2.1) gagal keduanya, jadi jatuh ke `TRUE` → Aman.",
      },
      {
        title: "Kelembapan gudang (IF bertingkat)",
        table: {
          headers: ["Ruang", "Kelembapan (%)", "Keterangan"],
          rows: [
            ["Gudang A", 55, ""],
            ["Gudang B", 72, ""],
            ["Gudang C", 64, ""],
          ],
        },
        formula: "=IF(B2>70,\"Terlalu Lembap\",IF(B2>=60,\"Pantau\",\"Baik\"))",
        result: "Baik, Terlalu Lembap, Pantau.",
        note: "`IF` luar memeriksa `>70`. Kalau tidak, `IF` dalam memeriksa `>=60`. Sisanya Baik. Perhatikan dua kurung tutup di akhir, satu untuk tiap `IF`.",
      },
    ],
    mistakes: [
      "Menulis syarat longgar duluan, sehingga kategori atas tidak pernah muncul.",
      "Lupa pasangan `TRUE` di akhir `IFS`, sehingga muncul `#N/A`.",
      "Kurung tutup kurang atau kelebihan di `IF` bertingkat.",
      "Batas kategori bolong, misalnya `>70` dan `<60` sehingga angka 60–70 tidak masuk mana pun.",
    ],
    shortcuts: [
      { keys: "Alt+Enter", explain: "Pindah baris di dalam rumus panjang supaya pasangan syarat-hasil mudah dibaca." },
      { keys: "Ctrl+Shift+U", explain: "Perlebar atau perkecil `Formula Bar` untuk melihat rumus panjang." },
    ],
  },
  {
    id: "and-or-di-if",
    title: "AND dan OR di dalam IF",
    summary:
      "`AND` bernilai `TRUE` hanya kalau semua syarat benar. `OR` bernilai `TRUE` kalau minimal satu syarat benar. Keduanya ditaruh di bagian syarat `IF`.",
    sections: [
      {
        heading: "AND: semua harus benar",
        paragraphs: [
          "`AND(syarat1, syarat2, …)`. Bayangkan pintu dengan dua kunci: harus dua-duanya terbuka. Satu saja `FALSE`, hasilnya `FALSE`.",
        ],
      },
      {
        heading: "OR: cukup salah satu",
        paragraphs: [
          "`OR(syarat1, syarat2, …)`. Bayangkan dua pintu: lewat salah satu sudah cukup. Hasilnya `FALSE` hanya kalau semua syarat salah.",
        ],
      },
      {
        heading: "Dipakai di IF",
        paragraphs: [
          "`AND`/`OR` sendirian hanya menghasilkan `TRUE`/`FALSE`. Supaya keluar kata yang jelas, taruh di bagian pertama `IF`: `=IF(AND(…),\"hasil benar\",\"hasil salah\")`.",
          "Syarat teks dan angka boleh dicampur di satu `AND`/`OR`, misalnya `AND(B2=\"Cetak\",C2>=4)`.",
        ],
      },
    ],
    syntax: {
      formula: "=IF(AND(logical1, logical2), value_if_true, value_if_false)",
      args: [
        { name: "AND(logical1, logical2)", explain: "`TRUE` kalau semua syarat benar. Ganti dengan `OR` kalau cukup salah satu." },
        { name: "value_if_true", explain: "Hasil kalau gabungan syaratnya `TRUE`." },
        { name: "value_if_false", explain: "Hasil kalau gabungan syaratnya `FALSE`." },
      ],
    },
    examples: [
      {
        title: "Forklift perlu servis besar (AND)",
        table: {
          headers: ["Forklift", "Jam Pakai", "Umur (tahun)", "Jenis Servis"],
          rows: [
            ["FL-1", 1200, 3, ""],
            ["FL-2", 2600, 4, ""],
            ["FL-3", 2100, 7, ""],
          ],
        },
        formula: "=IF(AND(B2>=2000,C2>=5),\"Servis Besar\",\"Rutin\")",
        result: "Rutin, Rutin, Servis Besar.",
        note: "FL-2 jam pakainya tinggi tapi umurnya baru 4 tahun, jadi satu syarat gagal → Rutin. Hanya FL-3 yang memenuhi dua-duanya.",
      },
      {
        title: "Forklift perlu diperiksa (OR)",
        table: {
          headers: ["Forklift", "Jam Pakai", "Umur (tahun)", "Pemeriksaan"],
          rows: [
            ["FL-1", 1200, 3, ""],
            ["FL-2", 2600, 4, ""],
            ["FL-3", 2100, 7, ""],
          ],
        },
        formula: "=IF(OR(B2>=2500,C2>=6),\"Periksa\",\"Aman\")",
        result: "Aman, Periksa, Periksa.",
        note: "FL-2 lolos lewat jam pakai (2600), FL-3 lewat umur (7). FL-1 gagal keduanya → Aman. Data sama, hasil beda dengan `AND`.",
      },
    ],
    mistakes: [
      "Menulis syarat gabungan seperti bahasa sehari-hari (`B2>=2000 AND C2>=5`). Excel butuh bentuk fungsi `AND(…, …)`.",
      "Menulis `AND(B2>=2000,<=3000)`. Setiap syarat harus lengkap: `AND(B2>=2000,B2<=3000)`.",
      "Tertukar `AND` dengan `OR`. Tanyakan: harus semua, atau cukup salah satu?",
    ],
    shortcuts: [
      { keys: "Ctrl+A", explain: "Buka `Function Arguments` setelah mengetik nama fungsi, berguna untuk rumus bersarang." },
      { keys: "Ctrl+Enter", explain: "Isi rumus ke semua sel yang diblok sekaligus." },
    ],
  },
  {
    id: "iferror",
    title: "IFERROR: ganti error dengan nilai pilihanmu",
    summary:
      "`IFERROR` menjalankan sebuah rumus. Kalau hasilnya error (`#DIV/0!`, `#N/A`, `#VALUE!`, dan lainnya), yang tampil adalah pengganti yang kamu tentukan. Kalau tidak error, hasil rumusnya tampil seperti biasa.",
    sections: [
      {
        heading: "Kenapa rumus bisa error?",
        paragraphs: [
          "Error bukan berarti Excel rusak. `#DIV/0!` muncul kalau sebuah angka dibagi 0 atau dibagi sel kosong. `#N/A` muncul kalau data yang dicari tidak ada. `#VALUE!` muncul kalau teks ikut dihitung sebagai angka.",
          "Satu sel error bisa menular: `SUM` dari kolom yang berisi satu `#DIV/0!` ikut menjadi `#DIV/0!`.",
        ],
      },
      {
        heading: "Dua bagian IFERROR",
        paragraphs: [
          "`IFERROR(value, value_if_error)`: `value` adalah rumus aslimu, `value_if_error` adalah penggantinya. Cara menulis: ketik rumus seperti biasa dulu, cek hasilnya, lalu bungkus dengan `=IFERROR(` di depan dan `,pengganti)` di belakang.",
          "Pengganti boleh angka (`0`), teks dalam kutip (`\"-\"`), atau `\"\"` supaya sel tampak kosong. Untuk kolom yang nanti dijumlah atau dirata-rata, pakai pengganti angka supaya kolomnya tetap bisa dihitung.",
        ],
      },
      {
        heading: "Taruh paling luar",
        paragraphs: [
          "Kalau rumusnya gabungan, misalnya `IF` yang di dalamnya ada pembagian, `IFERROR` membungkus seluruh rumus: `=IFERROR(IF(…),0)`. Dengan begitu error dari bagian mana pun tertangkap.",
          "Hati-hati: `IFERROR` menyembunyikan semua jenis error, termasuk error karena salah ketik rumus. Pastikan rumus aslinya sudah benar sebelum dibungkus.",
        ],
      },
    ],
    syntax: {
      formula: "=IFERROR(value, value_if_error)",
      args: [
        { name: "value", explain: "Rumus asli yang mungkin error, misalnya `B2/C2`." },
        { name: "value_if_error", explain: "Pengganti kalau `value` error: angka, teks dalam kutip, atau `\"\"`." },
      ],
    },
    examples: [
      {
        title: "Kecepatan mesin per jam, ada mesin yang belum jalan",
        table: {
          headers: ["Mesin", "Botol Terisi", "Jam Jalan", "Botol per Jam"],
          rows: [
            ["Filler-1", 4800, 8, ""],
            ["Filler-2", 0, 0, ""],
            ["Filler-3", 3500, 7, ""],
          ],
        },
        formula: "=IFERROR(B2/C2,0)",
        result: "600, 0, 500.",
        note: "Filler-2 belum jalan (jam jalan 0), jadi `B3/C3` adalah pembagian dengan 0 dan menghasilkan `#DIV/0!`. `IFERROR` menggantinya dengan 0, sehingga kolom ini tetap bisa dijumlah.",
      },
      {
        title: "Rasio reject dengan IF di dalamnya",
        table: {
          headers: ["Mesin", "Reject", "Diperiksa", "Status Reject"],
          rows: [
            ["Filler-1", 12, 400, ""],
            ["Filler-2", 0, 0, ""],
            ["Filler-3", 30, 500, ""],
          ],
        },
        formula: "=IFERROR(IF(B2/C2>0.05,\"Tinggi\",\"Wajar\"),\"Belum ada data\")",
        result: "Wajar, Belum ada data, Tinggi.",
        note: "Filler-1: 12/400 = 0.03, tidak lebih dari 0.05 → Wajar. Filler-3: 30/500 = 0.06 → Tinggi. Filler-2 dibagi 0, jadi `IF` error, dan karena `IFERROR` ada paling luar, muncul Belum ada data.",
      },
    ],
    mistakes: [
      "Membungkus rumus yang salah ketik, sehingga kesalahannya tersembunyi dan hasilnya selalu pengganti.",
      "Memakai pengganti teks (`\"-\"`) di kolom angka, lalu kolom itu dijumlah atau dirata-rata dan hasilnya keliru.",
      "Menaruh `IFERROR` hanya di sebagian rumus, sehingga error dari bagian lain tetap muncul.",
      "Lupa koma sebelum pengganti, atau kurung tutupnya kurang satu.",
    ],
    shortcuts: [
      { keys: "F2", explain: "Masuk ke rumus untuk membungkusnya dengan `IFERROR`; [[Home]] membawa kursor ke awal rumus." },
      { keys: "Ctrl+D", explain: "Salin rumus `IFERROR` ke baris-baris di bawahnya." },
    ],
  },
  {
    id: "countif",
    title: "COUNTIF: hitung yang memenuhi syarat",
    summary:
      "`COUNTIF` menghitung berapa sel di sebuah range yang memenuhi satu syarat, misalnya berapa pengiriman memakai ekspedisi tertentu atau berapa yang terlambat lebih dari sekian hari.",
    sections: [
      {
        heading: "Dua argumen",
        paragraphs: [
          "`COUNTIF(range, criteria)`: `range` sel yang diperiksa, `criteria` syaratnya. Hasilnya angka: banyaknya sel yang cocok.",
        ],
      },
      {
        heading: "Kriteria teks",
        paragraphs: [
          "Teks ditulis dalam kutip: `\"Kargo Cepat\"`. Besar-kecil huruf tidak dibedakan. Bisa juga merujuk sel yang berisi teks itu, tanpa kutip: `COUNTIF(B2:B6,F2)`.",
        ],
      },
      {
        heading: "Kriteria angka dengan operator",
        paragraphs: [
          "Untuk \"lebih dari 1\", operator dan angkanya ditulis bersama di dalam kutip: `\">1\"`.",
          "Kalau batasnya ada di sel, operator tetap di dalam kutip, lalu disambung ke sel dengan `&`: `\">\"&D2`. Tanda `&` artinya menyambung teks, jadi Excel membaca `\">\"` + isi `D2` = `\">1\"`.",
        ],
      },
    ],
    syntax: {
      formula: "=COUNTIF(range, criteria)",
      args: [
        { name: "range", explain: "Sel yang diperiksa, misalnya `B2:B6`." },
        { name: "criteria", explain: "Syarat: teks `\"Kargo Cepat\"`, angka `0`, operator `\">1\"`, atau dari sel `\">\"&D2`." },
      ],
    },
    examples: [
      {
        title: "Berapa pengiriman lewat Kargo Cepat?",
        table: {
          headers: ["Pengiriman", "Ekspedisi", "Terlambat (hari)"],
          rows: [
            ["DO-01", "Kargo Cepat", 0],
            ["DO-02", "Truk Sendiri", 2],
            ["DO-03", "Kargo Cepat", 1],
            ["DO-04", "Kargo Cepat", 0],
            ["DO-05", "Truk Sendiri", 3],
          ],
        },
        formula: "=COUNTIF(B2:B6,\"Kargo Cepat\")",
        result: "3.",
        note: "Excel memeriksa `B2` sampai `B6` dan menghitung yang isinya Kargo Cepat: DO-01, DO-03, DO-04.",
      },
      {
        title: "Berapa yang terlambat lebih dari batas?",
        table: {
          headers: ["Pengiriman", "Ekspedisi", "Terlambat (hari)", "Batas (hari)"],
          rows: [
            ["DO-01", "Kargo Cepat", 0, 1],
            ["DO-02", "Truk Sendiri", 2, ""],
            ["DO-03", "Kargo Cepat", 1, ""],
            ["DO-04", "Kargo Cepat", 0, ""],
            ["DO-05", "Truk Sendiri", 3, ""],
          ],
        },
        formula: "=COUNTIF(C2:C6,\">\"&D2)",
        result: "2.",
        note: "`D2` berisi 1, jadi kriterianya menjadi `\">1\"`. Yang lebih dari 1: DO-02 (2) dan DO-05 (3). DO-03 tepat 1 tidak dihitung. Ganti `D2` jadi 0, hasilnya otomatis jadi 3.",
      },
    ],
    mistakes: [
      "Menulis `\">D2\"`. Di dalam kutip, D2 dianggap teks biasa, bukan alamat sel. Yang benar `\">\"&D2`.",
      "Menulis `>1` tanpa kutip, rumus ditolak Excel.",
      "Range menyertakan baris judul. Biasanya tidak mengubah hasil, tapi biasakan mulai dari baris data.",
      "Ada spasi berlebih di data teks, sehingga sel yang kelihatan cocok tidak terhitung.",
    ],
    shortcuts: [
      { keys: "Ctrl+Shift+Down", explain: "Blok range dari sel aktif sampai data terakhir." },
      { keys: "F4", explain: "Kunci range kalau rumus `COUNTIF` akan disalin ke sel lain." },
    ],
  },
];
