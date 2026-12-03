import type { Lesson } from "@/core/content/level-module";

/**
 * Level 7 "Pivot" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions. A
 * PivotTable is made by clicks, not a formula: every example's formula is
 * the ordinary formula (or `GETPIVOTDATA`) that gives one number the
 * PivotTable shows, so the learner can check it. Every result was worked out
 * by hand from the example table.
 */

const GETPIVOTDATA_SYNTAX = {
  formula: "=GETPIVOTDATA(data_field, pivot_table, [field1, item1], ...)",
  args: [
    { name: "data_field", explain: "Nama field di Values dalam tanda kutip, misalnya `\"Qty\"`." },
    { name: "pivot_table", explain: "Satu sel di dalam PivotTable, biasanya sel kiri atasnya, misalnya `$E$3`." },
    { name: "field1, item1", explain: "Opsional. Pasangan field dan item yang mau diambil, misalnya `\"Gudang\",\"Gudang A\"`." },
  ],
};

export const LESSONS: readonly Lesson[] = [
  {
    id: "pivottable-dasar",
    title: "PivotTable dasar dan Refresh",
    summary:
      "PivotTable meringkas data ratusan baris jadi tabel kecil (total per produk, per mesin, per shift) hanya dengan klik dan seret, tanpa rumus. Kalau data sumbernya berubah, cukup Refresh.",
    sections: [
      {
        heading: "Membuat PivotTable",
        paragraphs: [
          "Klik satu sel di data → Insert → PivotTable. Excel menebak range datanya; cek kotak Table/Range sudah mencakup baris judul dan semua baris data.",
          "Pilih Existing Worksheet, klik kotak Location, lalu klik sel tujuan (misalnya `H3`) → OK. PivotTable kosong muncul di sel itu, dan panel PivotTable Fields terbuka di kanan.",
          "Pintasan: tekan Alt, lalu N, lalu V untuk membuka jendela Insert PivotTable.",
        ],
      },
      {
        heading: "Mengisi PivotTable",
        paragraphs: [
          "Seret nama field dari daftar di atas panel ke kotak area di bawahnya. Field di Rows menjadi label baris tanpa dobel; field angka di Values dijumlahkan per label.",
          "Grand Total di baris paling bawah adalah total semuanya. Urutan label otomatis A ke Z.",
          "Angka di PivotTable bukan rumus. Jangan diketik ulang atau ditimpa, karena isinya akan diganti setiap Refresh.",
        ],
      },
      {
        heading: "Refresh",
        paragraphs: [
          "PivotTable menyimpan salinan data saat dibuat. Kalau isi data sumber diubah, angka PivotTable belum berubah sampai di-Refresh: klik kanan PivotTable → Refresh, atau tekan [[Alt+F5]].",
          "Kalau ada baris baru di bawah data, Refresh saja tidak cukup: PivotTable Analyze → Change Data Source, perluas range-nya, lalu OK.",
          "Data sumber berupa Excel Table ([[Ctrl+T]]) membuat range-nya ikut bertambah sendiri; tinggal Refresh.",
        ],
      },
    ],
    syntax: GETPIVOTDATA_SYNTAX,
    examples: [
      {
        title: "Total per gudang",
        table: {
          headers: ["Gudang", "Barang", "Qty"],
          rows: [
            ["Gudang A", "Kabel", 120],
            ["Gudang B", "Kabel", 80],
            ["Gudang A", "Saklar", 50],
            ["Gudang B", "Lampu", 70],
            ["Gudang A", "Lampu", 30],
          ],
        },
        formula: "=SUMIFS(C2:C6,A2:A6,\"Gudang A\")",
        result: "`200`.",
        note: "PivotTable dengan Gudang di Rows dan Qty di Values menampilkan `Gudang A` 200, `Gudang B` 150, dan Grand Total 350. Rumus ini cara mengecek satu angkanya: 120 + 50 + 30.",
      },
      {
        title: "Setelah data diubah",
        table: {
          headers: ["Gudang", "Barang", "Qty"],
          rows: [
            ["Gudang A", "Kabel", 150],
            ["Gudang B", "Kabel", 80],
            ["Gudang A", "Saklar", 50],
            ["Gudang B", "Lampu", 70],
            ["Gudang A", "Lampu", 30],
          ],
        },
        formula: "=SUM(C2:C6)",
        result: "`380`.",
        note: "Qty baris 2 diubah dari 120 menjadi 150. Sebelum Refresh, Grand Total PivotTable masih 350. Setelah [[Alt+F5]], Grand Total menjadi 380, sama dengan rumus ini.",
      },
    ],
    mistakes: [
      "Range sumber tidak sampai baris terakhir, sehingga sebagian data tidak ikut dihitung.",
      "Lupa Refresh setelah data sumber diubah, sehingga angkanya masih angka lama.",
      "Memilih New Worksheet padahal soal meminta PivotTable di sel tertentu.",
      "Mengetik angka di sel PivotTable.",
    ],
    shortcuts: [
      { keys: "Alt+F5", explain: "Refresh PivotTable yang sedang dipilih." },
      { keys: "Ctrl+T", explain: "Jadikan data sumber Excel Table supaya range-nya ikut bertambah." },
    ],
  },
  {
    id: "area-field",
    title: "Area field: Rows, Columns, Values, Filters",
    summary:
      "Empat kotak area di panel PivotTable Fields menentukan bentuk ringkasan: Rows untuk label baris, Columns untuk judul kolom, Values untuk angka yang diringkas, dan Filters untuk menyaring seluruh PivotTable.",
    sections: [
      {
        heading: "Rows dan Columns",
        paragraphs: [
          "Field di Rows menjadi daftar label di kiri. Field di Columns menjadi judul kolom di atas. Dengan keduanya, PivotTable menjadi tabel silang, misalnya sopir per hari.",
          "Grand Total muncul di kanan (total per baris) dan di bawah (total per kolom). Sel yang kosong berarti tidak ada data untuk pasangan itu.",
        ],
      },
      {
        heading: "Values",
        paragraphs: [
          "Field di Values adalah angka yang diringkas. Field angka otomatis Sum, field teks otomatis Count. Cara meringkasnya bisa diganti lewat Value Field Settings.",
          "Field yang salah area? Seret ke kotak yang benar, atau seret keluar panel untuk membuangnya.",
        ],
      },
      {
        heading: "Filters",
        paragraphs: [
          "Field di Filters muncul di atas PivotTable sebagai daftar pilihan. Klik panahnya, pilih satu item, lalu OK: semua angka dihitung ulang hanya untuk item itu.",
          "Excel menaruh Filters dua baris di atas PivotTable. Kalau PivotTable dibuat di `H3`, filternya ada di `H1`.",
          "Untuk kembali ke semua data, pilih (All).",
        ],
      },
    ],
    syntax: GETPIVOTDATA_SYNTAX,
    examples: [
      {
        title: "Tabel silang sopir per hari",
        table: {
          headers: ["Sopir", "Hari", "Berat"],
          rows: [
            ["Andi", "Senin", 40],
            ["Budi", "Senin", 25],
            ["Andi", "Selasa", 35],
            ["Budi", "Selasa", 30],
            ["Andi", "Senin", 15],
          ],
        },
        formula: "=SUMIFS(C2:C6,A2:A6,\"Andi\",B2:B6,\"Senin\")",
        result: "`55`.",
        note: "Dengan Sopir di Rows, Hari di Columns, dan Berat di Values, sel `Andi`–`Senin` berisi 40 + 15 = 55. Sel lainnya: `Andi`–`Selasa` 35, `Budi`–`Senin` 25, `Budi`–`Selasa` 30.",
      },
      {
        title: "Filters satu kota",
        table: {
          headers: ["Sopir", "Kota", "Berat"],
          rows: [
            ["Andi", "Kota A", 40],
            ["Budi", "Kota B", 25],
            ["Andi", "Kota B", 35],
            ["Budi", "Kota A", 30],
            ["Andi", "Kota A", 15],
          ],
        },
        formula: "=SUMIFS(C2:C6,B2:B6,\"Kota A\")",
        result: "`85`.",
        note: "Kota di Filters dipilih `Kota A`, Sopir di Rows: PivotTable menampilkan `Andi` 55 dan `Budi` 30, dengan Grand Total 85.",
      },
      {
        title: "Mengambil satu angka dengan GETPIVOTDATA",
        table: {
          headers: ["Sopir", "Hari", "Berat"],
          rows: [
            ["Andi", "Senin", 40],
            ["Budi", "Senin", 25],
            ["Andi", "Selasa", 35],
            ["Budi", "Selasa", 30],
            ["Andi", "Senin", 15],
          ],
        },
        formula: "=GETPIVOTDATA(\"Berat\",$E$3,\"Sopir\",\"Budi\",\"Hari\",\"Selasa\")",
        result: "`30`.",
        note: "PivotTable tabel silang di atas dibuat di `E3`. Rumus ini mengambil sel `Budi`–`Selasa`. Rumus seperti ini muncul sendiri kalau kamu mengetik `=` lalu mengklik sel PivotTable.",
      },
    ],
    mistakes: [
      "Field angka masuk ke Rows, sehingga angkanya jadi label, bukan dijumlahkan.",
      "Field filter dimasukkan ke Rows, sehingga semua item tetap tampil.",
      "Filters masih (All) padahal soal meminta satu item.",
      "Mengisi sel kosong tabel silang dengan angka manual.",
    ],
    shortcuts: [{ keys: "Alt+F5", explain: "Refresh setelah data sumber berubah." }],
  },
  {
    id: "value-field-settings",
    title: "Value Field Settings: Sum, Count, Average",
    summary:
      "Value Field Settings mengatur cara field di Values diringkas: Sum menjumlahkan, Count menghitung banyak baris, Average merata-rata. Satu PivotTable boleh punya beberapa field di Values, masing-masing dengan pengaturannya sendiri.",
    sections: [
      {
        heading: "Mengganti cara meringkas",
        paragraphs: [
          "Klik panah field di kotak Values → Value Field Settings. Di tab Summarize Values By, pilih Sum, Count, atau Average, lalu OK. Judul kolomnya ikut berubah, misalnya Average of Nilai.",
          "Cara lain: klik kanan satu angka di PivotTable → Summarize Values By.",
        ],
      },
      {
        heading: "Count dan field teks",
        paragraphs: [
          "Count menghitung banyak baris per label, bukan menjumlahkan angkanya. Field teks seperti nomor order otomatis Count saat masuk Values.",
          "Kalau kolom angka ada yang kosong, Count tetap menghitung barisnya; yang tidak dihitung hanya sel yang benar-benar kosong di field itu.",
        ],
      },
      {
        heading: "Beberapa field dan format angka",
        paragraphs: [
          "Seret field kedua ke Values di bawah field pertama: PivotTable mendapat kolom baru, dan kotak Columns berisi Σ Values.",
          "Tombol Number Format di Value Field Settings mengatur desimal dan pemisah ribuan. Formatnya hanya mengubah tampilan, bukan nilainya.",
        ],
      },
    ],
    syntax: GETPIVOTDATA_SYNTAX,
    examples: [
      {
        title: "Count: banyak order per sales",
        table: {
          headers: ["Sales", "No Order", "Nilai"],
          rows: [
            ["Rina", "SO-01", 300],
            ["Dodi", "SO-02", 500],
            ["Rina", "SO-03", 100],
            ["Rina", "SO-04", 200],
            ["Dodi", "SO-05", 300],
          ],
        },
        formula: "=COUNTIFS(A2:A6,\"Rina\")",
        result: "`3`.",
        note: "Dengan Sales di Rows dan No Order di Values, PivotTable menampilkan Count of No Order: `Rina` 3 dan `Dodi` 2.",
      },
      {
        title: "Average: rata-rata nilai per sales",
        table: {
          headers: ["Sales", "No Order", "Nilai"],
          rows: [
            ["Rina", "SO-01", 300],
            ["Dodi", "SO-02", 500],
            ["Rina", "SO-03", 100],
            ["Rina", "SO-04", 200],
            ["Dodi", "SO-05", 300],
          ],
        },
        formula: "=AVERAGEIFS(C2:C6,A2:A6,\"Rina\")",
        result: "`200`.",
        note: "Nilai di Values diganti dari Sum ke Average: `Rina` (300 + 100 + 200) / 3 = 200, `Dodi` (500 + 300) / 2 = 400.",
      },
      {
        title: "Sum: total nilai per sales",
        table: {
          headers: ["Sales", "No Order", "Nilai"],
          rows: [
            ["Rina", "SO-01", 300],
            ["Dodi", "SO-02", 500],
            ["Rina", "SO-03", 100],
            ["Rina", "SO-04", 200],
            ["Dodi", "SO-05", 300],
          ],
        },
        formula: "=SUMIFS(C2:C6,A2:A6,\"Dodi\")",
        result: "`800`.",
        note: "Bawaan field angka di Values: Sum of Nilai, `Dodi` 500 + 300 = 800 dan `Rina` 600.",
      },
    ],
    mistakes: [
      "Membiarkan Sum padahal soal meminta Average, sehingga angkanya terlalu besar.",
      "Memakai Count untuk menjumlahkan angka; Count hanya menghitung baris.",
      "Mengubah judul kolom jadi \"Average\" tanpa mengganti pengaturannya.",
      "Membulatkan angka dengan mengetik ulang, bukan lewat Number Format.",
    ],
    shortcuts: [{ keys: "Alt+F5", explain: "Refresh setelah data sumber berubah." }],
  },
  {
    id: "pivotchart",
    title: "PivotChart: grafik dari PivotTable",
    summary:
      "PivotChart adalah grafik yang dibuat dari PivotTable dan selalu menggambar isinya. Saring atau ubah PivotTable, grafiknya ikut berubah tanpa diatur ulang.",
    sections: [
      {
        heading: "Membuat PivotChart",
        paragraphs: [
          "Klik di dalam PivotTable → PivotTable Analyze → PivotChart. Di jendela Insert Chart pilih Column → Clustered Column → OK.",
          "Grafiknya muncul di sheet yang sama dan boleh digeser ke mana saja. Tombol field di grafik bisa dipakai untuk menyaring.",
        ],
      },
      {
        heading: "Jenis grafik",
        paragraphs: [
          "Clustered Column menggambar batang tegak berdampingan, cocok untuk membandingkan beberapa item. Clustered Bar menggambar batang mendatar, cocok kalau labelnya panjang.",
          "Jenis salah? Klik grafiknya → Design → Change Chart Type, lalu pilih jenis yang benar.",
        ],
      },
      {
        heading: "Grafik mengikuti PivotTable",
        paragraphs: [
          "PivotChart tidak punya data sendiri. Kalau field atau filter PivotTable diubah, batangnya ikut berubah. Kalau PivotTable dihapus, grafiknya kehilangan sumber.",
          "Pastikan field dan agregasinya sudah benar sebelum membuat grafik, supaya yang tergambar memang yang diminta.",
        ],
      },
    ],
    syntax: GETPIVOTDATA_SYNTAX,
    examples: [
      {
        title: "Batang per cabang",
        table: {
          headers: ["Cabang", "Bulan", "Keluhan"],
          rows: [
            ["Timur", "Jan", 12],
            ["Barat", "Jan", 7],
            ["Timur", "Feb", 9],
            ["Barat", "Feb", 15],
          ],
        },
        formula: "=SUMIFS(C2:C5,A2:A5,\"Barat\")",
        result: "`22`.",
        note: "PivotTable dengan Cabang di Rows dan Sum of Keluhan: `Barat` 22, `Timur` 21. PivotChart Clustered Column-nya punya dua batang, dan batang `Barat` sedikit lebih tinggi.",
      },
      {
        title: "Grafik ikut tersaring",
        table: {
          headers: ["Cabang", "Bulan", "Keluhan"],
          rows: [
            ["Timur", "Jan", 12],
            ["Barat", "Jan", 7],
            ["Timur", "Feb", 9],
            ["Barat", "Feb", 15],
          ],
        },
        formula: "=SUMIFS(C2:C5,A2:A5,\"Timur\",B2:B5,\"Feb\")",
        result: "`9`.",
        note: "Bulan dimasukkan ke Filters dan dipilih `Feb`. PivotTable menampilkan `Timur` 9 dan `Barat` 15, dan batang PivotChart langsung ikut berubah.",
      },
    ],
    mistakes: [
      "Membuat grafik biasa dari Insert → Chart dengan memblok angka PivotTable; grafik itu tidak tersambung sebagai PivotChart.",
      "Memilih Stacked Column atau Line padahal yang diminta Clustered Column.",
      "Membuat grafik sebelum field PivotTable-nya benar.",
    ],
    shortcuts: [{ keys: "Alt+F5", explain: "Refresh PivotTable; PivotChart ikut diperbarui." }],
  },
  {
    id: "slicer",
    title: "Slicer: tombol filter PivotTable",
    summary:
      "Slicer adalah kotak berisi tombol untuk menyaring PivotTable. Pilihan yang aktif terlihat jelas, jadi cocok untuk laporan yang sering disaring per shift, per wilayah, atau per produk.",
    sections: [
      {
        heading: "Menambah Slicer",
        paragraphs: [
          "Klik di dalam PivotTable → PivotTable Analyze → Insert Slicer. Centang field yang mau dijadikan tombol, lalu OK.",
          "Field Slicer tidak perlu ada di Rows, Columns, atau Filters. Slicer tetap menyaring PivotTable yang tersambung.",
        ],
      },
      {
        heading: "Memilih item",
        paragraphs: [
          "Klik satu tombol untuk memilih satu item; semua angka PivotTable dihitung ulang hanya untuk item itu.",
          "Tahan tombol Ctrl sambil klik untuk memilih beberapa item. Klik Clear Filter di pojok kanan atas Slicer untuk kembali ke semua item.",
        ],
      },
      {
        heading: "Slicer dan PivotTable",
        paragraphs: [
          "Slicer yang dibuat dari PivotTable otomatis tersambung ke PivotTable itu. Sambungannya bisa dicek lewat klik kanan Slicer → Report Connections.",
          "Slicer bisa digeser dan diubah ukurannya; letaknya tidak memengaruhi hasil.",
        ],
      },
    ],
    syntax: GETPIVOTDATA_SYNTAX,
    examples: [
      {
        title: "Slicer satu wilayah",
        table: {
          headers: ["Wilayah", "Minuman", "Penjualan"],
          rows: [
            ["Utara", "Teh", 100],
            ["Selatan", "Teh", 80],
            ["Utara", "Kopi", 60],
            ["Selatan", "Kopi", 90],
            ["Utara", "Teh", 40],
          ],
        },
        formula: "=SUMIFS(C2:C6,A2:A6,\"Utara\",B2:B6,\"Teh\")",
        result: "`140`.",
        note: "PivotTable dengan Minuman di Rows dan Sum of Penjualan, Slicer Wilayah dipilih `Utara`: `Teh` 100 + 40 = 140, `Kopi` 60.",
      },
      {
        title: "Semua item terpilih",
        table: {
          headers: ["Wilayah", "Minuman", "Penjualan"],
          rows: [
            ["Utara", "Teh", 100],
            ["Selatan", "Teh", 80],
            ["Utara", "Kopi", 60],
            ["Selatan", "Kopi", 90],
            ["Utara", "Teh", 40],
          ],
        },
        formula: "=SUMIFS(C2:C6,B2:B6,\"Kopi\")",
        result: "`150`.",
        note: "Setelah Clear Filter, kedua wilayah ikut dihitung: `Kopi` 60 + 90 = 150 dan `Teh` 220.",
      },
    ],
    mistakes: [
      "Membuat Slicer dari Excel Table lain, sehingga tidak tersambung ke PivotTable yang diminta.",
      "Beberapa tombol masih menyala padahal soal meminta satu item.",
      "Lupa Clear Filter, sehingga angka PivotTable tetap tersaring.",
    ],
    shortcuts: [{ keys: "Alt+F5", explain: "Refresh PivotTable yang disaring Slicer." }],
  },
];
