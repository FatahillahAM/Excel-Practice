import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";

/**
 * The Level 5 scenario bank (AD-2, Decision 2026-12-03: built at build time):
 * a plant's raw production log, typed by hand or pasted from a machine export,
 * that has to be tidied up before anyone can count with it. Every scenario
 * fills the same Data columns; they differ in company, code prefix, operators,
 * products, production year, shelf life and quantities. All companies and
 * people are fictional.
 */

const intRange = z
  .object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (names: readonly string[]) => new Set(names.map((name) => name.toUpperCase())).size === names.length;

/** An operator's name: two or three words of letters only, each capitalized (what `PROPER` gives back). */
const operatorName = z
  .string()
  .regex(/^[A-Z][a-z]+( [A-Z][a-z]+){1,2}$/, "Two or three capitalized words of letters");

/** A product name: two to five words of letters and digits, single spaces (what `TRIM` gives back). */
const productName = z
  .string()
  .max(40)
  .regex(/^[A-Za-z0-9]+( [A-Za-z0-9]+){1,4}$/, "Two to five words, single spaces");

export const rapikanScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** Prefix of the batch and product codes (`PS` → `PS7-0315-A`, `PS-104`). */
    codePrefix: z.string().regex(/^[A-Z]{2,3}$/),
    operators: z.array(operatorName).min(10).max(16).refine(distinct, "Operators are distinct"),
    products: z.array(productName).min(10).max(16).refine(distinct, "Products are distinct"),
    /** The production year of the log. */
    year: z.number().int().min(2024).max(2027),
    /** Umur simpan (bulan). */
    shelfLife: intRange.refine((r) => r.min >= 1 && r.max <= 36, "1–36 months"),
    /** Jumlah (unit) per batch. */
    qty: intRange,
  })
  .strict();

export type RapikanScenario = z.infer<typeof rapikanScenarioSchema>;

export const scenarios: RapikanScenario[] = [
  {
    id: "minuman-segar-abadi",
    title: "Log Produksi PT Segar Abadi",
    company: "PT Segar Abadi",
    story: "PT Segar Abadi mengisi minuman kemasan. Log produksinya diketik operator tiap shift dan ditempel dari mesin filling, jadi banyak spasi berlebih, huruf campur aduk, dan baris dobel.",
    codePrefix: "SA",
    operators: ["Budi Santoso", "Rina Wulandari", "Agus Setiawan", "Dewi Lestari", "Joko Prasetyo", "Siti Rahmawati", "Hendra Gunawan", "Maya Sari", "Fajar Nugroho", "Lina Marlina", "Eko Saputra"],
    products: ["Teh Melati 350 ml", "Air Mineral 600 ml", "Jus Jambu 250 ml", "Kopi Susu 200 ml", "Teh Lemon 350 ml", "Air Mineral 1500 ml", "Susu Coklat 200 ml", "Soda Jeruk 330 ml", "Teh Hijau 500 ml", "Jus Mangga 250 ml"],
    year: 2026,
    shelfLife: { min: 6, max: 18 },
    qty: { min: 1200, max: 9800 },
  },
  {
    id: "garmen-benang-emas",
    title: "Rekap Jahit CV Benang Emas",
    company: "CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Admin produksi menggabungkan rekap dari tiga lini jahit, dan hasil tempelannya berantakan sebelum bisa dihitung.",
    codePrefix: "BE",
    operators: ["Sri Mulyani", "Wawan Hermawan", "Nur Aini", "Asep Sunandar", "Yuli Astuti", "Dedi Kurniawan", "Ratna Sari", "Ujang Supriadi", "Tini Suhartini", "Rudi Hartono", "Ika Puspita"],
    products: ["Kemeja Kerja Biru", "Celana Kargo Hitam", "Rompi Safety Oranye", "Kemeja Kerja Putih", "Jaket Parka Abu", "Wearpack Biru Dongker", "Celana Kerja Krem", "Topi Lapangan Hijau", "Apron Kain Coklat", "Kaos Polo Merah"],
    year: 2025,
    shelfLife: { min: 12, max: 36 },
    qty: { min: 80, max: 950 },
  },
  {
    id: "pakan-ternak-subur",
    title: "Log Mixing PT Pakan Subur",
    company: "PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ayam. Data batch mixing diekspor dari panel mesin, lalu ditambah nama operator secara manual, jadi formatnya tidak seragam.",
    codePrefix: "PKS",
    operators: ["Slamet Riyadi", "Sumarni Dewi", "Bambang Irawan", "Tuti Handayani", "Wahyu Hidayat", "Endang Susilowati", "Teguh Wibowo", "Yanti Kusuma", "Arif Rahman", "Dian Permata", "Gilang Ramadhan"],
    products: ["Pakan Starter Ayam", "Pakan Grower Ayam", "Pakan Layer Super", "Konsentrat Broiler", "Pakan Bebek Petelur", "Pakan Puyuh Halus", "Premix Layer Gold", "Pakan Finisher Ayam", "Konsentrat Layer", "Pakan Ikan Apung 3 mm"],
    year: 2026,
    shelfLife: { min: 2, max: 6 },
    qty: { min: 500, max: 4800 },
  },
  {
    id: "plastik-sinar-jaya",
    title: "Log Injeksi PT Sinar Jaya Plastik",
    company: "PT Sinar Jaya Plastik",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik dengan mesin injeksi. Supervisor ingin log produksi yang ditulis operator dirapikan dulu sebelum dibuat laporan bulanan.",
    codePrefix: "SJ",
    operators: ["Andi Wijaya", "Nia Kurniasih", "Rahmat Hidayat", "Evi Susanti", "Toni Saputra", "Wulan Sari", "Iwan Setiadi", "Fitri Handayani", "Hadi Purnomo", "Desi Ratnasari", "Yoga Pratama"],
    products: ["Toples Bulat 1 L", "Ember Cat 5 L", "Tutup Galon Biru", "Gelas Cup 220 ml", "Botol Semprot 500 ml", "Keranjang Buah Kecil", "Toples Kotak 2 L", "Gayung Mandi Hijau", "Baskom Besar 40 cm", "Rak Piring Susun"],
    year: 2026,
    shelfLife: { min: 12, max: 36 },
    qty: { min: 300, max: 6500 },
  },
  {
    id: "roti-mentari-pagi",
    title: "Log Oven CV Mentari Pagi",
    company: "CV Mentari Pagi",
    story: "CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi menerima log oven dari dua shift yang formatnya beda-beda dan harus dirapikan sebelum dihitung.",
    codePrefix: "MP",
    operators: ["Ahmad Fauzi", "Lusi Anggraini", "Rizki Maulana", "Yati Suryani", "Doni Setiawan", "Novi Andriani", "Bayu Saputro", "Indah Permatasari", "Galih Prakoso", "Ani Rosita", "Heri Susanto"],
    products: ["Roti Tawar Kupas", "Roti Sobek Coklat", "Roti Gandum Utuh", "Donat Gula Halus", "Roti Keju Manis", "Bolu Pandan Kukus", "Roti Abon Sapi", "Croissant Mentega", "Roti Kismis Bulat", "Bagel Wijen"],
    year: 2025,
    shelfLife: { min: 1, max: 3 },
    qty: { min: 150, max: 2400 },
  },
  {
    id: "komponen-motor-presisi",
    title: "Log Machining PT Presisi Motor",
    company: "PT Presisi Motor",
    story: "PT Presisi Motor membubut komponen sepeda motor. Data hasil machining digabung dari beberapa sel kerja, sehingga kode batch dan nama operator perlu dirapikan dan dipotong.",
    codePrefix: "PM",
    operators: ["Yusuf Effendi", "Mira Oktaviani", "Dani Firmansyah", "Rini Anggraeni", "Sigit Purnama", "Tika Rahayu", "Fikri Ananda", "Lilis Suryati", "Anton Wibisono", "Okta Viani", "Reza Pahlevi"],
    products: ["Poros Roda Depan", "Gear Rasio 14T", "Bushing Arm Belakang", "Baut Flange M8", "Pin Piston 13 mm", "Gear Rasio 42T", "Spacer Roda 10 mm", "Poros Kick Starter", "Bracket Knalpot", "Mur Roda M12"],
    year: 2026,
    shelfLife: { min: 12, max: 24 },
    qty: { min: 200, max: 5000 },
  },
  {
    id: "farmasi-sehat-sentosa",
    title: "Log Kemas PT Sehat Sentosa Farma",
    company: "PT Sehat Sentosa Farma",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC menerima log pengemasan dari mesin dan catatan operator yang perlu dirapikan supaya tanggal kedaluwarsa bisa dihitung.",
    codePrefix: "SSF",
    operators: ["Taufik Hidayat", "Ayu Lestari", "Irfan Hakim", "Melati Putri", "Rangga Saputra", "Citra Kirana", "Bima Sakti", "Sinta Maharani", "Galang Perdana", "Nadia Utami", "Rendi Kurnia"],
    products: ["Tablet Vitamin C 500", "Sirup Batuk Anak 60 ml", "Kapsul Herbal Jahe", "Tablet Penurun Panas", "Sirup Multivitamin 100 ml", "Salep Kulit 15 g", "Tablet Kalsium 600", "Obat Tetes Mata 10 ml", "Kapsul Minyak Ikan", "Sirup Penambah Darah"],
    year: 2026,
    shelfLife: { min: 12, max: 36 },
    qty: { min: 1000, max: 12000 },
  },
  {
    id: "keramik-tanah-liat",
    title: "Log Pembakaran CV Tanah Liat Indah",
    company: "CV Tanah Liat Indah",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Catatan pembakaran tungku ditulis tangan lalu diketik ulang, jadi banyak salah spasi dan kode yang harus dipisah.",
    codePrefix: "TL",
    operators: ["Pardi Sutrisno", "Murni Lestari", "Karyo Wibowo", "Sumi Rahayu", "Darto Pranoto", "Wati Suryani", "Paijo Santoso", "Ningsih Utami", "Sardi Raharjo", "Tumini Sari", "Gito Prayogo"],
    products: ["Ubin Lantai 30x30", "Genteng Kodok Merah", "Ubin Dinding 20x25", "Genteng Flat Hitam", "Roster Angin Kotak", "Ubin Teras Kasar", "Bata Ekspos Merah", "Genteng Wuwung", "Ubin Motif Bunga", "Pot Tanah Liat Besar"],
    year: 2025,
    shelfLife: { min: 24, max: 36 },
    qty: { min: 400, max: 7500 },
  },
  {
    id: "kertas-lembar-nusantara",
    title: "Log Mesin Potong PT Lembar Nusantara",
    company: "PT Lembar Nusantara",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Data dari mesin potong dan catatan operator digabung, lalu dirapikan sebelum dikirim ke bagian PPIC.",
    codePrefix: "LN",
    operators: ["Hasan Basri", "Lia Amalia", "Bagus Wicaksono", "Erna Wati", "Danu Pratama", "Ririn Septiani", "Satria Nugraha", "Wina Kartika", "Ilham Akbar", "Putri Ayuningtyas", "Johan Saputra"],
    products: ["Kertas HVS A4 70 g", "Kertas HVS F4 80 g", "Buku Tulis 38 Lembar", "Kertas Folio Bergaris", "Amplop Coklat Besar", "Kertas Kado Motif", "Buku Gambar A3", "Kertas Karton Putih", "Stopmap Biru", "Kertas Struk 57 mm"],
    year: 2026,
    shelfLife: { min: 18, max: 36 },
    qty: { min: 100, max: 3600 },
  },
  {
    id: "elektronik-cahaya-terang",
    title: "Log Perakitan PT Cahaya Terang",
    company: "PT Cahaya Terang",
    story: "PT Cahaya Terang merakit lampu LED. Data dari lini SMT dan lini perakitan akhir digabung dalam satu sheet, lalu dirapikan dulu sebelum dilaporkan.",
    codePrefix: "CT",
    operators: ["Kevin Halim", "Sari Indrawati", "Yogi Firmansyah", "Mega Pertiwi", "Aldi Ramadhan", "Rosa Melinda", "Feri Irawan", "Vina Aulia", "Gunawan Saputra", "Tari Wulandari", "Hendro Kusuma"],
    products: ["Lampu LED 9 Watt", "Lampu LED 12 Watt", "Downlight LED 6 Inci", "Lampu Tabung LED 18 Watt", "Lampu Emergency LED", "Lampu Sorot 50 Watt", "Driver LED 24 Volt", "Lampu Taman Surya", "Strip LED 5 Meter", "Lampu Bohlam Hias"],
    year: 2026,
    shelfLife: { min: 12, max: 24 },
    qty: { min: 500, max: 8800 },
  },
];
