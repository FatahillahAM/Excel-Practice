import type { Lesson } from "@/core/content/level-module";

/**
 * Level 8 "Lintas file" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions. Each
 * example's table is the source workbook's sheet (named in its title); the
 * formula is written in the report workbook and refers to that sheet. Every
 * result was worked out by hand from the example table.
 */

export const LESSONS: readonly Lesson[] = [
  {
    id: "external-link",
    title: "External link: rumus yang merujuk file lain",
    summary:
      "External link adalah rumus yang mengambil angka dari workbook lain, misalnya `=[stok.xlsx]Gudang!C2`. Data cukup disimpan di satu file sumber, dan file laporan selalu mengikuti isinya.",
    sections: [
      {
        heading: "Bentuk rumusnya",
        paragraphs: [
          "Rujukan ke file lain terdiri dari nama file dalam kurung siku, nama sheet, tanda seru, lalu selnya: `[stok.xlsx]Gudang!C2`. Kalau nama file atau sheet mengandung spasi, Excel menambahkan tanda kutip satu: `'[stok gudang.xlsx]Gudang'!C2`.",
          "Saat file sumber ditutup, Excel menampilkan path lengkapnya, misalnya `'D:\\Kerja\\[stok.xlsx]Gudang'!C2`. Itu rumus yang sama; Excel hanya menunjukkan letak filenya.",
        ],
      },
      {
        heading: "Cara paling aman: klik, jangan ketik",
        paragraphs: [
          "Simpan dulu file sumbernya (Save As), supaya namanya sudah final. Lalu di file laporan ketik `=`, tekan [[Ctrl+Tab]] untuk pindah ke file sumber, klik selnya, dan tekan Enter.",
          "Excel menulis rujukannya dengan tanda `$` (`$C$2`). Hapus `$`-nya, atau tekan [[F4]] beberapa kali, kalau rumusnya mau disalin ke bawah.",
          "Range di file lain bisa dipakai di dalam fungsi seperti range biasa, misalnya `=SUM([stok.xlsx]Gudang!$C$2:$C$40)`.",
        ],
      },
      {
        heading: "Nilai tersimpan di file laporan",
        paragraphs: [
          "Excel menyimpan nilai terakhir dari file sumber di dalam file laporan. Jadi file laporan tetap menampilkan angka walau file sumbernya tidak ikut dibuka atau dikirim.",
          "Saat file laporan dibuka, Excel bisa bertanya apakah link mau di-update. Pilih Update kalau file sumbernya ada dan isinya mungkin berubah.",
        ],
      },
    ],
    syntax: {
      formula: "=[nama_file.xlsx]nama_sheet!sel",
      args: [
        { name: "nama_file.xlsx", explain: "Nama workbook sumber dalam kurung siku, lengkap dengan ekstensinya." },
        { name: "nama_sheet", explain: "Sheet di workbook sumber, diikuti tanda seru." },
        { name: "sel", explain: "Sel atau range di sheet itu, misalnya `C2` atau `$C$2:$C$40`." },
      ],
    },
    examples: [
      {
        title: "Satu sel dari stok.xlsx (sheet Gudang)",
        table: {
          headers: ["Kode", "Barang", "Stok"],
          rows: [
            ["BR-01", "Kabel", 120],
            ["BR-02", "Saklar", 75],
            ["BR-03", "Lampu", 60],
          ],
        },
        formula: "=[stok.xlsx]Gudang!C3",
        result: "`75`.",
        note: "Rumus ditulis di file laporan. `C3` di sheet `Gudang` file `stok.xlsx` adalah stok Saklar.",
      },
      {
        title: "Total stok dari stok.xlsx (sheet Gudang)",
        table: {
          headers: ["Kode", "Barang", "Stok"],
          rows: [
            ["BR-01", "Kabel", 120],
            ["BR-02", "Saklar", 75],
            ["BR-03", "Lampu", 60],
          ],
        },
        formula: "=SUM([stok.xlsx]Gudang!$C$2:$C$4)",
        result: "`255`.",
        note: "120 + 75 + 60. Kalau stok Kabel di file sumber diubah jadi 100, total di file laporan ikut jadi 235 setelah di-update.",
      },
    ],
    mistakes: [
      "Membuat rumus sebelum file sumber disimpan, sehingga rumus mencatat nama sementara seperti `Book1`.",
      "Masih ada salinan data di file laporan, lalu rumus merujuk salinan itu, bukan file sumber.",
      "Lupa menghapus `$` sebelum menyalin rumus ke bawah, sehingga semua baris mengambil sel yang sama.",
    ],
    shortcuts: [
      { keys: "Ctrl+Tab", explain: "Pindah ke workbook lain yang sedang terbuka." },
      { keys: "F4", explain: "Mengganti bentuk `$` pada rujukan yang sedang diedit." },
    ],
  },
  {
    id: "edit-links",
    title: "Edit Links, Change Source, dan Update Values",
    summary:
      "Link menyimpan lokasi file sumber. Kalau file dipindah dari laptop ke PC kantor atau diganti nama, sambungkan ulang lewat Data → Edit Links → Change Source, lalu Update Values.",
    sections: [
      {
        heading: "Kenapa link bisa putus",
        paragraphs: [
          "Excel mencatat letak file sumber relatif terhadap file laporan, dan juga path lengkapnya. Selama kedua file ada di folder yang sama, link tetap tersambung walau foldernya dipindah bersama-sama.",
          "Link putus kalau file sumber diganti nama, dipindah ke folder lain sendirian, atau tidak ikut disalin. Angka di file laporan tetap ada (nilai tersimpan), tapi tidak bisa di-update.",
        ],
      },
      {
        heading: "Edit Links",
        paragraphs: [
          "Buka Data → Edit Links (di grup Queries & Connections). Daftarnya berisi semua file sumber beserta statusnya.",
          "Change Source: pilih file sumber yang benar, lalu OK. Semua rumus yang merujuk file lama langsung diarahkan ke file baru.",
          "Update Values mengambil ulang angka dari file sumber. Break Link mengganti semua rumus dengan nilainya saja; pakai hanya kalau link memang tidak dibutuhkan lagi.",
        ],
      },
    ],
    syntax: {
      formula: "=[nama_file_baru.xlsx]nama_sheet!sel",
      args: [
        { name: "nama_file_baru.xlsx", explain: "Setelah Change Source, nama file di semua rumus berganti ke file yang dipilih." },
        { name: "nama_sheet!sel", explain: "Sheet dan sel tetap sama, jadi file baru harus punya sheet dengan nama yang sama." },
      ],
    },
    examples: [
      {
        title: "Sebelum Change Source: stok-lama.xlsx (sheet Gudang)",
        table: {
          headers: ["Kode", "Barang", "Stok"],
          rows: [
            ["BR-01", "Kabel", 120],
            ["BR-02", "Saklar", 75],
          ],
        },
        formula: "=[stok-lama.xlsx]Gudang!C2",
        result: "`120`.",
        note: "Rumus masih merujuk file lama. File itu sudah diganti nama, jadi Update Values gagal, tapi angka 120 tetap tampil.",
      },
      {
        title: "Sesudah Change Source: stok-baru.xlsx (sheet Gudang)",
        table: {
          headers: ["Kode", "Barang", "Stok"],
          rows: [
            ["BR-01", "Kabel", 140],
            ["BR-02", "Saklar", 75],
          ],
        },
        formula: "=[stok-baru.xlsx]Gudang!C2",
        result: "`140`.",
        note: "Data → Edit Links → Change Source → pilih `stok-baru.xlsx`. Rumusnya berganti sendiri dan angkanya ikut isi file baru.",
      },
    ],
    mistakes: [
      "Mengirim file laporan tanpa file sumbernya, lalu heran angkanya tidak bisa di-update di PC lain.",
      "Memilih Break Link padahal maksudnya Change Source, sehingga semua rumus hilang.",
      "File sumber baru punya nama sheet berbeda, sehingga rumus berubah jadi `#REF!`.",
    ],
    shortcuts: [],
  },
  {
    id: "rumus-lintas-file",
    title: "`SUMIFS`, `COUNTIFS`, dan `XLOOKUP` ke file lain",
    summary:
      "Fungsi yang biasa kamu pakai tetap jalan dengan range di file lain. Bedanya: `SUMIFS` dan `COUNTIFS` butuh file sumber terbuka saat dihitung ulang, sedangkan `XLOOKUP`, `INDEX`, dan `MATCH` tidak.",
    sections: [
      {
        heading: "Range dari file sumber, kriteria dari file laporan",
        paragraphs: [
          "Tulis fungsinya di file laporan. Range data (`sum_range`, `criteria_range`, `lookup_array`, `return_array`) dipilih di file sumber, sedangkan kriteria atau `lookup_value` adalah sel di file laporan.",
          "Kunci range file sumber dengan `$` supaya tidak bergeser saat rumus disalin ke bawah.",
        ],
      },
      {
        heading: "File sumber terbuka atau tertutup",
        paragraphs: [
          "`SUMIFS`, `COUNTIFS`, `SUMIF`, dan `COUNTIF` hanya bisa membaca file yang sedang terbuka. Kalau dihitung ulang saat file sumbernya tertutup, hasilnya `#VALUE!`.",
          "Selama tidak dihitung ulang, nilai yang tersimpan tetap tampil. Buka file sumbernya, lalu tekan [[Ctrl+Alt+F9]] untuk menghitung ulang semua rumus.",
          "`XLOOKUP`, `INDEX`, `MATCH`, dan `SUM` tetap bisa dihitung dari file yang tertutup, karena Excel membaca nilainya langsung dari file.",
        ],
      },
    ],
    syntax: {
      formula: "=SUMIFS([file.xlsx]sheet!sum_range, [file.xlsx]sheet!criteria_range, criteria)",
      args: [
        { name: "sum_range", explain: "Kolom angka di file sumber, misalnya `[jual.xlsx]Log!$D$2:$D$50`." },
        { name: "criteria_range", explain: "Kolom yang dicek di file sumber, sama panjang dengan `sum_range`." },
        { name: "criteria", explain: "Sel kriteria di file laporan, misalnya `A2`." },
      ],
    },
    examples: [
      {
        title: "Total per toko dari jual.xlsx (sheet Log)",
        table: {
          headers: ["Tanggal", "Toko", "Kategori", "Nilai"],
          rows: [
            ["01/12", "Toko A", "Minuman", 200],
            ["01/12", "Toko B", "Makanan", 150],
            ["02/12", "Toko A", "Makanan", 120],
            ["02/12", "Toko A", "Minuman", 90],
          ],
        },
        formula: "=SUMIFS([jual.xlsx]Log!$D$2:$D$5,[jual.xlsx]Log!$B$2:$B$5,\"Toko A\")",
        result: "`410`.",
        note: "200 + 120 + 90. Di laporan, `\"Toko A\"` biasanya diganti sel berisi nama toko.",
      },
      {
        title: "Cari kategori dari jual.xlsx (sheet Log)",
        table: {
          headers: ["Faktur", "Toko", "Kategori", "Nilai"],
          rows: [
            ["F-101", "Toko A", "Minuman", 200],
            ["F-102", "Toko B", "Makanan", 150],
            ["F-103", "Toko A", "Makanan", 120],
          ],
        },
        formula: "=XLOOKUP(\"F-102\",[jual.xlsx]Log!$A$2:$A$4,[jual.xlsx]Log!$C$2:$C$4)",
        result: "`Makanan`.",
        note: "`F-102` ada di baris kedua kolom Faktur, jadi hasilnya kolom Kategori di baris yang sama. Rumus ini tetap benar walau `jual.xlsx` tertutup.",
      },
    ],
    mistakes: [
      "Hasil `SUMIFS` jadi `#VALUE!` setelah file laporan dibuka sendirian dan dihitung ulang: buka file sumbernya dulu.",
      "Range `sum_range` dan `criteria_range` beda panjang, misalnya `$D$2:$D$50` dengan `$B$2:$B$40`.",
      "`INDEX` dan `MATCH` memakai range yang mulai di baris berbeda, sehingga hasilnya bergeser satu baris.",
    ],
    shortcuts: [
      { keys: "Ctrl+Alt+F9", explain: "Menghitung ulang semua rumus di semua workbook yang terbuka." },
      { keys: "F4", explain: "Mengunci range file sumber dengan `$`." },
    ],
  },
  {
    id: "pivot-file-lain",
    title: "PivotTable dari file lain",
    summary:
      "PivotTable bisa dibuat langsung dari sheet di workbook lain lewat koneksi (From External Data Source). Data tidak perlu disalin; cukup Refresh setelah file sumbernya berubah.",
    sections: [
      {
        heading: "Membuat koneksi",
        paragraphs: [
          "Insert → PivotTable → From External Data Source → Choose Connection. Di jendela Existing Connections, klik Browse for More, pilih file sumbernya, lalu Open.",
          "Excel menampilkan daftar tabel: setiap sheet muncul dengan tanda `$` di belakangnya (misalnya `Log$`). Pilih sheet datanya → OK, lalu Existing Worksheet dan sel tujuannya.",
          "Field di panel PivotTable Fields diambil dari baris judul sheet sumber. Seret ke Rows dan Values seperti biasa.",
        ],
      },
      {
        heading: "Refresh dan pindah PC",
        paragraphs: [
          "Setelah file sumber diubah dan disimpan, klik kanan PivotTable → Refresh atau tekan [[Alt+F5]].",
          "Koneksi menyimpan path lengkap file sumber. Kalau file dibawa ke PC lain, sambungkan ulang: PivotTable Analyze → Change Data Source → Choose Connection, pilih filenya lagi.",
        ],
      },
    ],
    syntax: {
      formula: "=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)",
      args: [
        { name: "data_field", explain: "Nama field di Values dalam tanda kutip, misalnya `\"Nilai\"`." },
        { name: "pivot_table", explain: "Satu sel di dalam PivotTable, misalnya `$H$3`." },
        { name: "field1, item1", explain: "Opsional. Field dan item yang diambil, misalnya `\"Pemasok\",\"Pemasok A\"`." },
      ],
    },
    examples: [
      {
        title: "Cek satu angka PivotTable dari beli.xlsx (sheet Log)",
        table: {
          headers: ["PO", "Pemasok", "Nilai"],
          rows: [
            ["PO-11", "Pemasok A", 500],
            ["PO-12", "Pemasok B", 300],
            ["PO-13", "Pemasok A", 250],
          ],
        },
        formula: "=SUMIFS([beli.xlsx]Log!$C$2:$C$4,[beli.xlsx]Log!$B$2:$B$4,\"Pemasok A\")",
        result: "`750`.",
        note: "PivotTable dari koneksi ke `beli.xlsx` dengan Rows Pemasok dan Values Sum of Nilai menampilkan `Pemasok A` 750 dan `Pemasok B` 300.",
      },
      {
        title: "Grand Total PivotTable dari beli.xlsx (sheet Log)",
        table: {
          headers: ["PO", "Pemasok", "Nilai"],
          rows: [
            ["PO-11", "Pemasok A", 500],
            ["PO-12", "Pemasok B", 300],
            ["PO-13", "Pemasok A", 250],
          ],
        },
        formula: "=SUM([beli.xlsx]Log!$C$2:$C$4)",
        result: "`1050`.",
        note: "Sama dengan Grand Total PivotTable-nya. Kalau satu baris baru ditambahkan di `beli.xlsx`, PivotTable koneksi ikut membacanya setelah Refresh.",
      },
    ],
    mistakes: [
      "Membuat PivotTable dari range salinan data di file laporan, bukan dari koneksi ke file sumber.",
      "Lupa menyimpan file sumber sebelum Refresh, sehingga PivotTable masih membaca isi lama.",
      "Baris judul file sumber kosong atau dobel, sehingga nama field menjadi `F1`, `F2`, dan seterusnya.",
    ],
    shortcuts: [{ keys: "Alt+F5", explain: "Refresh PivotTable yang sedang dipilih." }],
  },
  {
    id: "power-query-file-lain",
    title: "Power Query dari workbook lain",
    summary:
      "Data → Get Data → From File → From Workbook membaca sheet dari file lain ke Power Query. Hasilnya dimuat sebagai tabel, dan setiap Refresh mengambil isi terbaru file sumbernya.",
    sections: [
      {
        heading: "Membuat query",
        paragraphs: [
          "Data → Get Data → From File → From Workbook, pilih file sumbernya → Import. Navigator menampilkan sheet dan tabel di file itu; klik nama sheet-nya untuk melihat isinya.",
          "Klik Transform Data kalau datanya masih perlu dirapikan, atau panah di tombol Load → Load To untuk langsung memuatnya. Pilih Table → Existing worksheet → klik sel tujuan → OK.",
          "Baris judul biasanya otomatis jadi judul kolom. Kalau belum, di Power Query Editor pilih Home → Use First Row as Headers.",
        ],
      },
      {
        heading: "Refresh dan Data Source Settings",
        paragraphs: [
          "Query mencatat lokasi file sumber. Setelah file sumber berubah dan disimpan, tekan [[Ctrl+Alt+F5]] (Refresh All).",
          "Kalau file sumber dipindah, Refresh gagal. Data → Get Data → Data Source Settings → pilih sumber lama → Change Source → Browse, pilih file barunya.",
        ],
      },
    ],
    syntax: {
      formula: "=ROWS(nama_tabel)",
      args: [
        { name: "nama_tabel", explain: "Nama tabel hasil query (biasanya sama dengan nama sheet sumber). Dipakai untuk mengecek jumlah baris yang dimuat." },
      ],
    },
    examples: [
      {
        title: "Tabel hasil query dari pemasok.xlsx (sheet Daftar)",
        table: {
          headers: ["Kode", "Pemasok", "Kota"],
          rows: [
            ["S-01", "CV Maju", "Bekasi"],
            ["S-02", "PT Andal", "Bogor"],
            ["S-03", "UD Sinar", "Depok"],
          ],
        },
        formula: "=ROWS(Daftar)",
        result: "`3`.",
        note: "Query membaca sheet `Daftar` di `pemasok.xlsx` dan memuatnya sebagai tabel bernama `Daftar` di file laporan: tiga baris data.",
      },
      {
        title: "Setelah file sumber ditambah satu baris",
        table: {
          headers: ["Kode", "Pemasok", "Kota"],
          rows: [
            ["S-01", "CV Maju", "Bekasi"],
            ["S-02", "PT Andal", "Bogor"],
            ["S-03", "UD Sinar", "Depok"],
            ["S-04", "CV Prima", "Tangerang"],
          ],
        },
        formula: "=COUNTA(Daftar[Kode])",
        result: "`4`.",
        note: "Baris `S-04` ditambahkan dan disimpan di `pemasok.xlsx`. Setelah [[Ctrl+Alt+F5]], tabel hasil query di file laporan ikut bertambah satu baris.",
      },
    ],
    mistakes: [
      "Memakai From Table/Range pada salinan data di file laporan, sehingga query tidak membaca file sumber.",
      "Mengetik atau mengubah angka di dalam tabel hasil query; isinya diganti lagi setiap Refresh.",
      "Memindah file sumber tanpa mengubah Data Source Settings, sehingga Refresh gagal.",
    ],
    shortcuts: [{ keys: "Ctrl+Alt+F5", explain: "Refresh All: semua query, koneksi, dan PivotTable." }],
  },
];
