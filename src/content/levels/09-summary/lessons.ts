import type { Lesson } from "@/core/content/level-module";

/**
 * Level 9 "Summary" lessons (5.8): the full Materi pages, read any time.
 * Example data is deliberately not the scenario data of the questions.
 * Every result was worked out by hand from the example table.
 */

export const LESSONS: readonly Lesson[] = [
  {
    id: "kpi-persen-capaian",
    title: "KPI dan persen capaian",
    summary:
      "KPI adalah angka ringkas yang dibaca atasan lebih dulu: total hasil, total target, dan persen capaiannya. Total cukup dengan `SUM`; persen capaian adalah hasil dibagi target, lalu diformat persen.",
    sections: [
      {
        heading: "Total hasil dan total target",
        paragraphs: [
          "Jumlahkan kolom hasil dan kolom target dengan `SUM`, dari baris 2 sampai baris data terakhir. Range keduanya harus sama barisnya supaya yang dibandingkan periode yang sama.",
          "AutoSum ([[Alt+=]]) menebak range sendiri. Cek tebakannya sebelum Enter, terutama kalau ada baris kosong di tengah data.",
        ],
      },
      {
        heading: "Persen capaian",
        paragraphs: [
          "Rumusnya hasil dibagi target, misalnya `=I2/I3`. Hasil 0,95 berarti 95% dari target.",
          "Jangan dikali 100. Tekan [[Ctrl+Shift+%]] untuk menampilkan 0,95 sebagai 95%. Kalau dikali 100, angka yang tersimpan jadi 95 dan tampil 9500% setelah diformat persen.",
        ],
      },
    ],
    syntax: {
      formula: "=total_hasil/total_target",
      args: [
        { name: "total_hasil", explain: "Sel berisi `SUM` kolom hasil, misalnya `I2`." },
        { name: "total_target", explain: "Sel berisi `SUM` kolom target, misalnya `I3`." },
      ],
    },
    examples: [
      {
        title: "Total order yang dikirim gudang",
        table: {
          headers: ["Hari", "Dikirim", "Rencana"],
          rows: [
            ["Hari 1", 950, 1000],
            ["Hari 2", 1020, 1000],
            ["Hari 3", 880, 1000],
          ],
        },
        formula: "=SUM(B2:B4)",
        result: "`2850`.",
        note: "950 + 1020 + 880.",
      },
      {
        title: "Persen capaian dari tabel yang sama",
        table: {
          headers: ["Hari", "Dikirim", "Rencana"],
          rows: [
            ["Hari 1", 950, 1000],
            ["Hari 2", 1020, 1000],
            ["Hari 3", 880, 1000],
          ],
        },
        formula: "=SUM(B2:B4)/SUM(C2:C4)",
        result: "`0,95`, tampil `95%` setelah diformat persen.",
        note: "2850 / 3000. Gudang mengirim 95% dari target tiga hari itu.",
      },
    ],
    mistakes: [
      "Mengalikan dengan 100 lalu memberi format persen, sehingga tampil 9500%.",
      "Range target tidak sama panjang dengan range hasil, sehingga yang dibandingkan bukan periode yang sama.",
      "Merata-rata target harian padahal hasilnya dijumlah.",
    ],
    shortcuts: [
      { keys: "Alt+=", explain: "AutoSum: menulis `SUM` dengan range tebakan Excel." },
      { keys: "Ctrl+Shift+%", explain: "Format persen tanpa desimal." },
    ],
  },
  {
    id: "before-after",
    title: "Before vs after: membandingkan dua periode",
    summary:
      "Untuk melihat hasil perbaikan (kaizen), hitung angka yang sama untuk periode sebelum dan sesudah dengan `AVERAGEIFS` atau `SUMIFS`, lalu hitung selisih dan persen perubahannya.",
    sections: [
      {
        heading: "Satu log, dua periode",
        paragraphs: [
          "Log yang punya kolom periode (`Sebelum`/`Sesudah`) bisa diringkas per periode tanpa dipisah sheet. Tulis nama periode sebagai judul kolom ringkasan, lalu pakai sel judul itu sebagai kriteria.",
          "`AVERAGEIFS` untuk rata-rata (output per hari), `SUMIFS` untuk total (menit downtime). Kunci range dengan [[F4]] dan baris judul kriteria dengan `I$1`, supaya satu rumus bisa disalin ke kolom periode berikutnya.",
        ],
      },
      {
        heading: "Selisih dan persen perubahan",
        paragraphs: [
          "Selisih = sesudah − sebelum. Positif berarti naik, negatif berarti turun. Untuk downtime atau cacat, turun justru bagus.",
          "Persen perubahan = selisih / sebelum. Pembaginya selalu angka sebelum, karena perubahan diukur dari titik awal.",
        ],
      },
    ],
    syntax: {
      formula: "=AVERAGEIFS(range_rata_rata,range_kriteria,kriteria)",
      args: [
        { name: "range_rata_rata", explain: "Kolom angka yang dirata-rata, misalnya `$C$2:$C$41`." },
        { name: "range_kriteria", explain: "Kolom periode, sama panjang dengan range rata-rata." },
        { name: "kriteria", explain: "Nama periode, sebaiknya dari sel judul seperti `I$1`." },
      ],
    },
    examples: [
      {
        title: "Rata-rata kemasan per jam, sebelum dan sesudah tata letak baru",
        table: {
          headers: ["Jam", "Kemasan", "Tahap"],
          rows: [
            ["J1", 400, "Lama"],
            ["J2", 440, "Lama"],
            ["J3", 500, "Baru"],
            ["J4", 520, "Baru"],
          ],
        },
        formula: "=AVERAGEIFS(B2:B5,C2:C5,\"Baru\")",
        result: "`510`.",
        note: "(500 + 520) / 2. Untuk tahap Lama hasilnya (400 + 440) / 2 = 420.",
      },
      {
        title: "Persen perubahan dari 420 ke 510",
        table: {
          headers: ["Angka", "Lama", "Baru"],
          rows: [["Rata-rata", 420, 510]],
        },
        formula: "=(C2-B2)/B2",
        result: "`0,2142857…`, tampil `21%` setelah diformat persen.",
        note: "Selisihnya 90, dibagi angka sebelum 420.",
      },
    ],
    mistakes: [
      "Membagi selisih dengan angka sesudah, bukan angka sebelum.",
      "Mengetik kriteria `\"Sebelum\"` di tiap rumus, sehingga rumusnya tidak bisa disalin ke kolom Sesudah.",
      "Range rata-rata dan range kriteria beda panjang, sehingga hasilnya `#VALUE!`.",
    ],
    shortcuts: [
      { keys: "F4", explain: "Mengunci range dengan `$` sebelum rumus disalin." },
      { keys: "Ctrl+Shift+%", explain: "Format persen." },
    ],
  },
  {
    id: "top-n",
    title: "Top N: nilai terbesar dan namanya",
    summary:
      "`LARGE` mengambil nilai terbesar ke-k dari satu range. Pasangkan dengan `INDEX` + `MATCH` atau `XLOOKUP` untuk mendapat nama di baris yang sama, misalnya 5 mesin dengan downtime terlama.",
    sections: [
      {
        heading: "Nilai terbesar ke-k",
        paragraphs: [
          "`=LARGE(range,k)`: k = 1 nilai paling besar, k = 2 terbesar kedua, dan seterusnya. Tulis 1 sampai 5 di kolom peringkat, lalu ambil k dari sel itu.",
          "Data tidak perlu diurutkan. Kalau datanya berubah, Top N ikut berubah sendiri.",
        ],
      },
      {
        heading: "Nama di balik nilainya",
        paragraphs: [
          "`MATCH(nilai,kolom_nilai,0)` memberi posisi baris nilai itu; `INDEX(kolom_nama,posisi)` mengambil namanya. `XLOOKUP(nilai,kolom_nilai,kolom_nama)` melakukan keduanya sekaligus.",
          "Cara ini aman kalau tidak ada nilai kembar. Kalau dua mesin punya total sama, keduanya akan mendapat nama mesin pertama.",
        ],
      },
    ],
    syntax: {
      formula: "=LARGE(array,k)",
      args: [
        { name: "array", explain: "Range angka, dikunci dengan `$`." },
        { name: "k", explain: "Peringkat: 1 untuk terbesar, 2 untuk terbesar kedua, dan seterusnya." },
      ],
    },
    examples: [
      {
        title: "Proses kerja terlama ke-2",
        table: {
          headers: ["Proses", "Menit"],
          rows: [
            ["Potong", 35],
            ["Jahit", 80],
            ["Pasang Kancing", 20],
            ["Setrika", 45],
          ],
        },
        formula: "=LARGE(B2:B5,2)",
        result: "`45`.",
        note: "Urutan dari besar: 80, 45, 35, 20. Yang kedua 45.",
      },
      {
        title: "Nama proses dengan 45 menit",
        table: {
          headers: ["Proses", "Menit"],
          rows: [
            ["Potong", 35],
            ["Jahit", 80],
            ["Pasang Kancing", 20],
            ["Setrika", 45],
          ],
        },
        formula: "=INDEX(A2:A5,MATCH(45,B2:B5,0))",
        result: "`Setrika`.",
        note: "`MATCH` menemukan 45 di posisi 4, `INDEX` mengambil isi kolom A di posisi 4.",
      },
    ],
    mistakes: [
      "Lupa argumen `0` di `MATCH`, sehingga yang dicari bukan nilai yang sama persis.",
      "Range `LARGE` tidak dikunci, sehingga bergeser saat disalin ke bawah.",
      "Mengurutkan data asli dengan Sort, sehingga baris log berpindah dan laporan lain ikut berubah.",
    ],
    shortcuts: [{ keys: "F4", explain: "Mengunci range `LARGE` dan `MATCH`." }],
  },
  {
    id: "grafik-tren",
    title: "Grafik tren dengan Line Chart",
    summary:
      "Grafik tren menunjukkan naik-turun angka dari waktu ke waktu. Ringkas dulu log harian jadi satu angka per tanggal dengan `SUMIFS`, lalu buat Line Chart dari tabel ringkas itu.",
    sections: [
      {
        heading: "Siapkan tabel ringkas",
        paragraphs: [
          "Log biasanya berisi beberapa baris per tanggal. Tulis daftar tanggal di satu kolom dan totalnya di sebelahnya dengan `SUMIFS`, supaya grafik punya satu titik per tanggal.",
          "Kolom tanggal yang berupa teks (`Tgl 3`) otomatis jadi label sumbu. Kalau berupa angka tanggal, Excel kadang menganggapnya seri kedua; perbaiki lewat Select Data.",
        ],
      },
      {
        heading: "Buat dan cek grafiknya",
        paragraphs: [
          "Blok tabel ringkas termasuk judul kolom, lalu Insert → Insert Line or Area Chart → Line. Judul kolom angka jadi nama seri.",
          "Klik kanan grafik → Select Data untuk mengecek range seri (kiri) dan label sumbu (kanan). Range yang kurang satu baris membuat titik terakhir hilang.",
        ],
      },
    ],
    syntax: {
      formula: "=SUMIFS(range_jumlah,range_tanggal,sel_tanggal)",
      args: [
        { name: "range_jumlah", explain: "Kolom angka di log, dikunci dengan `$`." },
        { name: "range_tanggal", explain: "Kolom tanggal di log, sama panjang." },
        { name: "sel_tanggal", explain: "Sel tanggal di tabel ringkas, misalnya `H2`." },
      ],
    },
    examples: [
      {
        title: "Total kiriman per tanggal",
        table: {
          headers: ["Hari", "Sopir", "Kiriman"],
          rows: [
            ["Hari 1", "Andi", 30],
            ["Hari 1", "Budi", 25],
            ["Hari 2", "Andi", 28],
            ["Hari 2", "Budi", 35],
          ],
        },
        formula: "=SUMIFS(C2:C5,A2:A5,\"Hari 2\")",
        result: "`63`.",
        note: "28 + 35. Hari 1 totalnya 55; dua angka ini jadi dua titik grafik.",
      },
      {
        title: "Hari dengan kiriman terbanyak di tabel ringkas",
        table: {
          headers: ["Hari", "Total"],
          rows: [
            ["Hari 1", 55],
            ["Hari 2", 63],
          ],
        },
        formula: "=INDEX(A2:A3,MATCH(MAX(B2:B3),B2:B3,0))",
        result: "`Hari 2`: titik tertinggi garis tren.",
        note: "Line Chart dari `A1:B3` punya dua titik, 55 lalu 63; rumus ini menyebut hari puncaknya.",
      },
    ],
    mistakes: [
      "Membuat grafik langsung dari log, sehingga ada beberapa titik untuk satu tanggal.",
      "Tidak memblok judul kolom, sehingga label sumbu jadi 1, 2, 3, bukan tanggal.",
      "Memilih Column Chart padahal yang diminta tren (Line).",
    ],
    shortcuts: [],
  },
  {
    id: "conditional-formatting",
    title: "Conditional formatting: Less Than dan Data Bars",
    summary:
      "Conditional Formatting mewarnai sel otomatis sesuai aturannya. Highlight Cells Rules → Less Than menandai angka di bawah batas; Data Bars menggambar batang yang panjangnya mengikuti nilai.",
    sections: [
      {
        heading: "Highlight Cells Rules",
        paragraphs: [
          "Blok range angkanya tanpa judul kolom, lalu Home → Conditional Formatting → Highlight Cells Rules → Less Than. Isi angka batasnya dan pilih warna.",
          "Aturannya tetap hidup: kalau angka di sel berubah, warnanya ikut menyesuaikan. Greater Than dan Equal To bekerja dengan cara yang sama.",
        ],
      },
      {
        heading: "Data Bars",
        paragraphs: [
          "Home → Conditional Formatting → Data Bars. Batang terpanjang untuk nilai terbesar di range itu, jadi yang menonjol langsung terlihat tanpa grafik terpisah.",
        ],
      },
      {
        heading: "Manage Rules",
        paragraphs: [
          "Home → Conditional Formatting → Manage Rules menampilkan semua aturan di sheet. Dari sana range Applies to dan angka batasnya bisa diubah, atau aturannya dihapus.",
        ],
      },
    ],
    syntax: {
      formula: "=sel<batas",
      args: [
        { name: "sel", explain: "Tiap sel di range yang diberi aturan." },
        { name: "batas", explain: "Angka yang diisi di kotak Less Than; sel berwarna kalau perbandingannya `TRUE`." },
      ],
    },
    examples: [
      {
        title: "Scrap harian di bawah 20 kg",
        table: {
          headers: ["Hari", "Scrap (kg)"],
          rows: [
            ["Hari 1", 18],
            ["Hari 2", 25],
            ["Hari 3", 12],
          ],
        },
        formula: "=B2<20",
        result: "`TRUE` untuk Hari 1 dan Hari 3: kedua sel itu berwarna.",
        note: "Aturan Less Than 20 pada `B2:B4` menguji tiap sel seperti rumus ini.",
      },
      {
        title: "Data Bars di kolom yang sama",
        table: {
          headers: ["Hari", "Scrap (kg)"],
          rows: [
            ["Hari 1", 18],
            ["Hari 2", 25],
            ["Hari 3", 12],
          ],
        },
        formula: "=MAX(B2:B4)",
        result: "`25`: batang Hari 2 paling panjang.",
        note: "Panjang batang lain sebanding dengan nilainya terhadap nilai terbesar dan terkecil di range.",
      },
    ],
    mistakes: [
      "Memblok judul kolom juga, sehingga aturan ikut berlaku pada judulnya.",
      "Mengetik alamat sel di kotak Less Than padahal yang diminta angka tetap.",
      "Membuat aturan baru berkali-kali alih-alih mengubah aturan lama di Manage Rules.",
    ],
    shortcuts: [],
  },
];
