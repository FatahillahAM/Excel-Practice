import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";
import { excelProper } from "../levels/05-rapikan-data/parts";

/**
 * The Ujian Akhir scenario bank (epic 7 › Decision 2026-12-08: a bank built
 * at build time plus a generator with a fresh seed per attempt, not AI at
 * runtime): ≥20 fictional plants, each with its lines, machines (code and
 * name), products and downtime causes. Every attempt draws a scenario and a
 * seed (Start), so the data differs every time (R2). Every scenario fills
 * the same three data sheets (Produksi, Downtime, Master Mesin) and the same
 * report; they differ in plant, machines, products, causes and ranges.
 */

const intRange = z
  .object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (values: readonly string[]) => new Set(values.map((value) => value.toUpperCase())).size === values.length;

/** Words of letters (capitalized) or numbers, single spaces: what `PROPER(TRIM(…))` gives back unchanged. */
const properName = z
  .string()
  .max(32)
  .regex(/^[A-Z][a-z]*( (?:[A-Z][a-z]*|[0-9]+))*$/, "Capitalized words or numbers, single spaces")
  .refine((name) => excelProper(name) === name, "PROPER leaves it unchanged");

/** Plain text a criterion can match exactly (no wildcard or comparison characters). */
const label = z
  .string()
  .max(40)
  .regex(/^[A-Za-z0-9]+( [A-Za-z0-9]+){0,4}$/, "Letters and digits, single spaces");

const machineSchema = z
  .object({
    /** `FL-01`: two or three capitals, a hyphen, two digits. */
    code: z.string().regex(/^[A-Z]{2,3}-\d{2}$/),
    name: properName,
  })
  .strict();

export const finalExamScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** The plant (`Pabrik Bekasi`). */
    plant: z.string().trim().min(1).max(40),
    /** 2–3 production lines; Master Mesin assigns each machine one. */
    lines: z.array(label).min(2).max(3).refine(distinct, "Lines are distinct"),
    /** 7–10 machines: an attempt uses 4–6 and Master Mesin lists up to 2 more. */
    machines: z
      .array(machineSchema)
      .min(7)
      .max(10)
      .refine((machines) => distinct(machines.map((machine) => machine.code)), "Codes are distinct")
      .refine((machines) => distinct(machines.map((machine) => machine.name)), "Names are distinct"),
    products: z.array(label).min(3).max(5).refine(distinct, "Products are distinct"),
    /** Downtime causes: an attempt uses 3–4 (the PivotTable's rows). */
    causes: z.array(label).min(4).max(6).refine(distinct, "Causes are distinct"),
    /** Output of one machine on one day: wide enough for distinct totals. */
    output: intRange.refine((r) => r.max - r.min >= 200, "At least 200 apart"),
    /** Minutes of one downtime event (multiples of 5 are drawn inside it). */
    downtime: intRange.refine((r) => r.min >= 5 && r.max - r.min >= 40 && r.max <= 240, "5–240 minutes, at least 40 apart"),
    /** The unit of Output in prompts (`botol`, `pcs`). */
    unit: z.string().trim().min(1).max(20),
  })
  .strict();

export type FinalExamScenario = z.infer<typeof finalExamScenarioSchema>;

const m = (code: string, name: string) => ({ code, name });

export const scenarios: FinalExamScenario[] = [
  {
    id: "minuman-segar-abadi",
    title: "Laporan Mingguan PT Segar Abadi",
    company: "PT Segar Abadi",
    plant: "Pabrik Bekasi",
    story: "PT Segar Abadi mengisi minuman kemasan di Pabrik Bekasi. Data produksi, catatan downtime, dan daftar mesin dikirim dalam satu file; manajer pabrik minta laporan mingguan yang membaca ketiganya dari file masing-masing.",
    lines: ["Lini Botol", "Lini Gelas"],
    machines: [m("FL-01", "Filler A"), m("FL-02", "Filler B"), m("CP-01", "Capper 1"), m("CP-02", "Capper 2"), m("LB-01", "Labeler 1"), m("SH-01", "Shrink 1"), m("PL-01", "Palletizer 1")],
    products: ["Teh Melati", "Air Mineral", "Jus Jeruk"],
    causes: ["Ganti Ukuran", "Mesin Macet", "Tunggu Material", "Pembersihan"],
    output: { min: 1800, max: 2600 },
    downtime: { min: 10, max: 90 },
    unit: "botol",
  },
  {
    id: "garmen-benang-emas",
    title: "Laporan Lini Jahit CV Benang Emas",
    company: "CV Benang Emas",
    plant: "Pabrik Bandung",
    story: "CV Benang Emas menjahit seragam kerja di Bandung. Pemilik ingin satu laporan dari log produksi, log downtime, dan master mesin yang selama ini disimpan terpisah.",
    lines: ["Lini 1", "Lini 2"],
    machines: [m("JH-01", "Jahit 1"), m("JH-02", "Jahit 2"), m("JH-03", "Jahit 3"), m("OB-01", "Obras 1"), m("OB-02", "Obras 2"), m("BD-01", "Bordir 1"), m("OV-01", "Overdeck 1")],
    products: ["Kemeja Kerja", "Celana Kerja", "Rompi Proyek"],
    causes: ["Jarum Patah", "Benang Putus", "Tunggu Potongan", "Setting Mesin"],
    output: { min: 300, max: 620 },
    downtime: { min: 5, max: 60 },
    unit: "potong",
  },
  {
    id: "pakan-ternak-subur",
    title: "Laporan Mingguan PT Pakan Subur",
    company: "PT Pakan Subur",
    plant: "Pabrik Sidoarjo",
    story: "PT Pakan Subur mencampur dan mengemas pakan ternak. Kepala produksi minta laporan yang menggabungkan output, downtime, dan data mesin untuk rapat Senin.",
    lines: ["Lini Pelet", "Lini Remah"],
    machines: [m("MX-01", "Mixer 1"), m("MX-02", "Mixer 2"), m("MX-03", "Mixer 3"), m("PT-01", "Pelleter A"), m("PT-02", "Pelleter B"), m("CR-01", "Crumbler 1"), m("BG-01", "Bagging 1"), m("BG-02", "Bagging 2")],
    products: ["Pakan Ayam", "Pakan Bebek", "Pakan Ikan"],
    causes: ["Bahan Habis", "Saringan Tersumbat", "Perawatan", "Listrik Padam"],
    output: { min: 900, max: 1500 },
    downtime: { min: 15, max: 120 },
    unit: "sak",
  },
  {
    id: "plastik-sinar-jaya",
    title: "Laporan Injeksi PT Sinar Jaya Plastik",
    company: "PT Sinar Jaya Plastik",
    plant: "Pabrik Tangerang",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik. Supervisor perlu laporan akhir minggu dari tiga sumber data: produksi, downtime, dan master mesin.",
    lines: ["Lini Injeksi", "Lini Blow"],
    machines: [m("IJ-01", "Injeksi 1"), m("IJ-02", "Injeksi 2"), m("IJ-03", "Injeksi 3"), m("IJ-04", "Injeksi 4"), m("IJ-05", "Injeksi 5"), m("BL-01", "Blow 1"), m("BL-02", "Blow 2")],
    products: ["Toples 500 ml", "Botol 1 L", "Ember 5 L"],
    causes: ["Ganti Cetakan", "Material Basah", "Mesin Macet", "Setting Ulang"],
    output: { min: 1200, max: 2000 },
    downtime: { min: 20, max: 150 },
    unit: "pcs",
  },
  {
    id: "roti-mentari-pagi",
    title: "Laporan Dapur CV Mentari Pagi",
    company: "CV Mentari Pagi",
    plant: "Dapur Produksi Depok",
    story: "CV Mentari Pagi memanggang roti untuk toko sekitar. Pemilik ingin tahu mesin mana yang paling sering berhenti dan berapa capaian target minggu ini.",
    lines: ["Lini Roti Tawar", "Lini Roti Manis"],
    machines: [m("OD-01", "Oven Deck 1"), m("OD-02", "Oven Deck 2"), m("OR-01", "Oven Rotary 1"), m("PF-01", "Proofer 1"), m("MS-01", "Mixer Spiral 1"), m("SL-01", "Slicer 1"), m("PK-01", "Packing 1")],
    products: ["Roti Tawar", "Roti Sobek", "Roti Isi Cokelat"],
    causes: ["Suhu Tidak Stabil", "Tunggu Adonan", "Pembersihan", "Mesin Macet"],
    output: { min: 600, max: 1100 },
    downtime: { min: 5, max: 60 },
    unit: "loyang",
  },
  {
    id: "komponen-motor-presisi",
    title: "Laporan Machining PT Presisi Motor",
    company: "PT Presisi Motor",
    plant: "Pabrik Karawang",
    story: "PT Presisi Motor membubut komponen sepeda motor. Engineer produksi minta laporan mingguan dari log produksi, log downtime, dan daftar mesin yang dipegang bagian maintenance.",
    lines: ["Lini Bubut", "Lini Frais"],
    machines: [m("BB-01", "Bubut 1"), m("BB-02", "Bubut 2"), m("BB-03", "Bubut 3"), m("FR-01", "Frais 1"), m("FR-02", "Frais 2"), m("GR-01", "Gerinda 1"), m("BR-01", "Bor 1")],
    products: ["Poros Roda", "Gir Depan", "Tromol"],
    causes: ["Ganti Pahat", "Ukuran Meleset", "Tunggu Material", "Perawatan"],
    output: { min: 400, max: 800 },
    downtime: { min: 10, max: 120 },
    unit: "pcs",
  },
  {
    id: "farmasi-sehat-sentosa",
    title: "Laporan Kemas PT Sehat Sentosa Farma",
    company: "PT Sehat Sentosa Farma",
    plant: "Pabrik Cikarang",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian PPIC menyiapkan laporan untuk manajemen dari tiga file yang dipegang bagian berbeda.",
    lines: ["Lini Tablet", "Lini Sirup"],
    machines: [m("BS-01", "Blister 1"), m("BS-02", "Blister 2"), m("BS-03", "Blister 3"), m("ST-01", "Strip 1"), m("FS-01", "Filling Sirup 1"), m("KT-01", "Kartoner 1"), m("KT-02", "Kartoner 2")],
    products: ["Tablet Vitamin", "Sirup Batuk", "Tablet Lambung"],
    causes: ["Ganti Produk", "Pembersihan", "Foil Habis", "Mesin Macet"],
    output: { min: 2500, max: 4200 },
    downtime: { min: 15, max: 120 },
    unit: "box",
  },
  {
    id: "keramik-tanah-liat",
    title: "Laporan Tungku CV Tanah Liat Indah",
    company: "CV Tanah Liat Indah",
    plant: "Pabrik Plered",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik minta ringkasan output, capaian target, dan penyebab downtime minggu ini.",
    lines: ["Lini Ubin", "Lini Genteng"],
    machines: [m("TK-01", "Tungku 1"), m("TK-02", "Tungku 2"), m("PU-01", "Press Ubin A"), m("PU-02", "Press Ubin B"), m("PU-03", "Press Ubin C"), m("GL-01", "Glazing 1"), m("GL-02", "Glazing 2")],
    products: ["Ubin Lantai", "Ubin Dinding", "Genteng Flat"],
    causes: ["Suhu Turun", "Cetakan Retak", "Tunggu Glasir", "Perawatan"],
    output: { min: 700, max: 1300 },
    downtime: { min: 20, max: 160 },
    unit: "buah",
  },
  {
    id: "kertas-lembar-nusantara",
    title: "Laporan Potong PT Lembar Nusantara",
    company: "PT Lembar Nusantara",
    plant: "Pabrik Serang",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin laporan yang tersambung ke file produksi, downtime, dan master mesin di folder yang sama.",
    lines: ["Lini Potong", "Lini Kemas"],
    machines: [m("PT-11", "Potong 1"), m("PT-12", "Potong 2"), m("PT-13", "Potong 3"), m("PT-14", "Potong 4"), m("LP-01", "Lipat 1"), m("LP-02", "Lipat 2"), m("WR-01", "Wrapping 1")],
    products: ["Kertas A4", "Kertas F4", "Kertas A3"],
    causes: ["Pisau Tumpul", "Kertas Macet", "Tunggu Gulungan", "Setting Ulang"],
    output: { min: 500, max: 950 },
    downtime: { min: 10, max: 100 },
    unit: "rim",
  },
  {
    id: "elektronik-cahaya-terang",
    title: "Laporan Perakitan PT Cahaya Terang",
    company: "PT Cahaya Terang",
    plant: "Pabrik Batam",
    story: "PT Cahaya Terang merakit lampu LED. Supervisor lini membuat laporan mingguan berisi KPI, perbandingan sebelum dan sesudah perbaikan, dan mesin dengan downtime terlama.",
    lines: ["Lini 1", "Lini 2", "Lini 3"],
    machines: [m("PP-01", "Pick Place 1"), m("PP-02", "Pick Place 2"), m("RF-01", "Reflow 1"), m("RA-01", "Rakit Akhir 1"), m("RA-02", "Rakit Akhir 2"), m("TS-01", "Tester 1"), m("TS-02", "Tester 2")],
    products: ["Bohlam 9 W", "Bohlam 12 W", "Lampu Tabung"],
    causes: ["Komponen Habis", "Solder Gagal", "Ganti Program", "Mesin Macet"],
    output: { min: 1000, max: 1700 },
    downtime: { min: 10, max: 90 },
    unit: "unit",
  },
  {
    id: "baja-ringan-kokoh",
    title: "Laporan Roll Forming PT Kokoh Baja Ringan",
    company: "PT Kokoh Baja Ringan",
    plant: "Pabrik Gresik",
    story: "PT Kokoh Baja Ringan membuat rangka atap. Manajer pabrik minta laporan mingguan dari data produksi, downtime, dan master mesin yang dicatat terpisah.",
    lines: ["Lini Kanal", "Lini Reng"],
    machines: [m("RL-01", "Roll Forming 1"), m("RL-02", "Roll Forming 2"), m("RL-03", "Roll Forming 3"), m("PO-01", "Potong Plat 1"), m("PN-01", "Punch 1"), m("PN-02", "Punch 2"), m("BN-01", "Bundling 1")],
    products: ["Kanal C 75", "Reng 30", "Hollow 40"],
    causes: ["Ganti Profil", "Coil Habis", "Pisau Aus", "Perawatan"],
    output: { min: 800, max: 1400 },
    downtime: { min: 15, max: 120 },
    unit: "batang",
  },
  {
    id: "kemasan-karton-prima",
    title: "Laporan Karton PT Karton Prima",
    company: "PT Karton Prima",
    plant: "Pabrik Cibitung",
    story: "PT Karton Prima membuat kardus kemasan. Kepala produksi ingin melihat capaian target, efek perbaikan setting, dan penyebab downtime dalam satu laporan.",
    lines: ["Lini Cetak", "Lini Lem"],
    machines: [m("CG-01", "Corrugator 1"), m("FX-01", "Flexo 1"), m("FX-02", "Flexo 2"), m("DC-01", "Die Cut 1"), m("DC-02", "Die Cut 2"), m("LM-01", "Lem 1"), m("SP-01", "Strapping 1")],
    products: ["Kardus Mi", "Kardus Air", "Kardus Elektronik"],
    causes: ["Ganti Pisau", "Kertas Basah", "Tinta Habis", "Mesin Macet"],
    output: { min: 3000, max: 4500 },
    downtime: { min: 10, max: 100 },
    unit: "lembar",
  },
  {
    id: "sabun-wangi-lestari",
    title: "Laporan Mingguan CV Wangi Lestari",
    company: "CV Wangi Lestari",
    plant: "Pabrik Klaten",
    story: "CV Wangi Lestari membuat sabun batang. Pemilik minta laporan yang membaca tiga file data dan menunjukkan mesin dengan downtime terlama.",
    lines: ["Lini Cetak", "Lini Bungkus"],
    machines: [m("MS-11", "Mixer Sabun 1"), m("MS-12", "Mixer Sabun 2"), m("CS-01", "Cetak Sabun 1"), m("CS-02", "Cetak Sabun 2"), m("BK-01", "Bungkus 1"), m("BK-02", "Bungkus 2"), m("KD-01", "Kardus 1")],
    products: ["Sabun Sereh", "Sabun Melati", "Sabun Susu"],
    causes: ["Adonan Keras", "Ganti Aroma", "Pembersihan", "Mesin Macet"],
    output: { min: 2000, max: 3200 },
    downtime: { min: 10, max: 80 },
    unit: "batang",
  },
  {
    id: "mi-instan-sari-rasa",
    title: "Laporan Lini Mi PT Sari Rasa Pangan",
    company: "PT Sari Rasa Pangan",
    plant: "Pabrik Semarang",
    story: "PT Sari Rasa Pangan membuat mi instan. Kepala shift menyiapkan laporan mingguan dari log produksi, log downtime, dan master mesin.",
    lines: ["Lini Goreng", "Lini Kemas"],
    machines: [m("MT-01", "Mixer Tepung 1"), m("PG-01", "Pengukus 1"), m("PR-01", "Penggoreng 1"), m("PR-02", "Penggoreng 2"), m("PD-01", "Pendingin 1"), m("PM-01", "Pengemas 1"), m("PM-02", "Pengemas 2")],
    products: ["Mi Goreng", "Mi Kuah Soto", "Mi Kuah Ayam"],
    causes: ["Minyak Kotor", "Tunggu Bumbu", "Ganti Plastik", "Mesin Macet"],
    output: { min: 5000, max: 8000 },
    downtime: { min: 10, max: 90 },
    unit: "bungkus",
  },
  {
    id: "cat-warna-ceria",
    title: "Laporan Filling PT Warna Ceria",
    company: "PT Warna Ceria",
    plant: "Pabrik Medan",
    story: "PT Warna Ceria memproduksi cat tembok. Manajer operasional minta laporan dari tiga file data untuk melihat capaian target dan penyebab downtime.",
    lines: ["Lini Galon", "Lini Kaleng"],
    machines: [m("DP-01", "Dispersi 1"), m("DP-02", "Dispersi 2"), m("GI-01", "Giling 1"), m("FK-01", "Filling Kaleng 1"), m("FK-02", "Filling Kaleng 2"), m("TT-01", "Tutup 1"), m("LA-01", "Label 1")],
    products: ["Cat Putih", "Cat Krem", "Cat Biru Muda"],
    causes: ["Ganti Warna", "Pembersihan", "Kaleng Habis", "Setting Ulang"],
    output: { min: 600, max: 1000 },
    downtime: { min: 15, max: 120 },
    unit: "kaleng",
  },
  {
    id: "ban-karet-perkasa",
    title: "Laporan Mingguan PT Karet Perkasa",
    company: "PT Karet Perkasa",
    plant: "Pabrik Palembang",
    story: "PT Karet Perkasa membuat ban sepeda motor. Kepala pabrik ingin laporan dengan KPI, sebelum dan sesudah perbaikan, dan PivotTable penyebab downtime.",
    lines: ["Lini Ekstrusi", "Lini Curing"],
    machines: [m("BY-01", "Banbury 1"), m("EK-01", "Ekstruder 1"), m("EK-02", "Ekstruder 2"), m("BU-01", "Building 1"), m("BU-02", "Building 2"), m("CU-01", "Curing 1"), m("CU-02", "Curing 2")],
    products: ["Ban 70 90", "Ban 80 90", "Ban 90 80"],
    causes: ["Kompon Telat", "Cetakan Panas", "Perawatan", "Mesin Macet"],
    output: { min: 400, max: 750 },
    downtime: { min: 20, max: 150 },
    unit: "ban",
  },
  {
    id: "sepatu-langkah-jaya",
    title: "Laporan Produksi CV Langkah Jaya",
    company: "CV Langkah Jaya",
    plant: "Workshop Cibaduyut",
    story: "CV Langkah Jaya membuat sepatu kerja. Pemilik minta laporan mingguan dari data produksi, downtime, dan daftar mesin yang dicatat admin.",
    lines: ["Lini Upper", "Lini Sol"],
    machines: [m("PK-11", "Potong Kulit 1"), m("JU-01", "Jahit Upper 1"), m("JU-02", "Jahit Upper 2"), m("LS-01", "Lasting 1"), m("PS-01", "Press Sol 1"), m("PS-02", "Press Sol 2"), m("FN-01", "Finishing 1")],
    products: ["Sepatu Safety", "Sepatu Pantofel", "Sepatu Boot"],
    causes: ["Pisau Tumpul", "Lem Habis", "Tunggu Upper", "Setting Ulang"],
    output: { min: 300, max: 600 },
    downtime: { min: 5, max: 60 },
    unit: "pasang",
  },
  {
    id: "kaca-bening-utama",
    title: "Laporan Forming PT Bening Utama",
    company: "PT Bening Utama",
    plant: "Pabrik Mojokerto",
    story: "PT Bening Utama membuat botol kaca. Manajer produksi ingin laporan yang membaca file produksi, downtime, dan master mesin tanpa menyalin datanya.",
    lines: ["Lini A", "Lini B"],
    machines: [m("TL-01", "Tungku Lebur 1"), m("FM-01", "Forming 1"), m("FM-02", "Forming 2"), m("AN-01", "Annealing 1"), m("AN-02", "Annealing 2"), m("IN-01", "Inspeksi 1"), m("PC-01", "Packing Kaca 1")],
    products: ["Botol Kecap", "Botol Sirup", "Toples Kaca"],
    causes: ["Cetakan Kotor", "Suhu Tidak Stabil", "Ganti Cetakan", "Perawatan"],
    output: { min: 2200, max: 3500 },
    downtime: { min: 15, max: 120 },
    unit: "botol",
  },
  {
    id: "furnitur-jati-indah",
    title: "Laporan Workshop CV Jati Indah",
    company: "CV Jati Indah",
    plant: "Workshop Jepara",
    story: "CV Jati Indah membuat kursi dan meja kayu. Pemilik minta laporan mingguan untuk melihat output tiap mesin dan penyebab downtime terbesar.",
    lines: ["Lini Kursi", "Lini Meja"],
    machines: [m("GG-01", "Gergaji 1"), m("GG-02", "Gergaji 2"), m("PL-11", "Planer 1"), m("RT-01", "Router 1"), m("AM-01", "Amplas 1"), m("SC-01", "Semprot Cat 1"), m("RK-01", "Rakit 1")],
    products: ["Kursi Makan", "Meja Kopi", "Bangku Taman"],
    causes: ["Mata Gergaji Aus", "Kayu Basah", "Tunggu Cat", "Mesin Macet"],
    output: { min: 250, max: 500 },
    downtime: { min: 10, max: 90 },
    unit: "unit",
  },
  {
    id: "susu-murni-nusantara",
    title: "Laporan Filling PT Susu Murni Nusantara",
    company: "PT Susu Murni Nusantara",
    plant: "Pabrik Boyolali",
    story: "PT Susu Murni Nusantara mengemas susu UHT. Bagian produksi menyiapkan laporan mingguan dari tiga file yang dipegang operator, maintenance, dan PPIC.",
    lines: ["Lini 200 ml", "Lini 1 L"],
    machines: [m("PS-11", "Pasteurisasi 1"), m("HM-01", "Homogenizer 1"), m("FC-01", "Filling Karton 1"), m("FC-02", "Filling Karton 2"), m("SD-01", "Sedotan 1"), m("KM-01", "Kemas 1"), m("KM-02", "Kemas 2")],
    products: ["Susu Cokelat", "Susu Stroberi", "Susu Tawar"],
    causes: ["Ganti Rasa", "Pembersihan", "Karton Macet", "Tunggu Susu"],
    output: { min: 4000, max: 6500 },
    downtime: { min: 10, max: 100 },
    unit: "karton",
  },
  {
    id: "baut-mur-andalan",
    title: "Laporan Heading PT Andalan Fastener",
    company: "PT Andalan Fastener",
    plant: "Pabrik Cilegon",
    story: "PT Andalan Fastener membuat baut dan mur. Kepala produksi ingin laporan mingguan dengan KPI, sebelum dan sesudah ganti jadwal perawatan, dan Top 3 downtime.",
    lines: ["Lini Baut", "Lini Mur"],
    machines: [m("HD-01", "Heading 1"), m("HD-02", "Heading 2"), m("RU-01", "Rolling Ulir 1"), m("RU-02", "Rolling Ulir 2"), m("TP-01", "Tapping 1"), m("GV-01", "Galvanis 1"), m("SR-01", "Sortir 1")],
    products: ["Baut M8", "Baut M10", "Mur M8"],
    causes: ["Ganti Dies", "Kawat Habis", "Perawatan", "Mesin Macet"],
    output: { min: 500, max: 900 },
    downtime: { min: 15, max: 120 },
    unit: "kg",
  },
  {
    id: "tekstil-tenun-sejahtera",
    title: "Laporan Tenun PT Tenun Sejahtera",
    company: "PT Tenun Sejahtera",
    plant: "Pabrik Pekalongan",
    story: "PT Tenun Sejahtera menenun kain. Manajer pabrik minta laporan dari log produksi, log downtime, dan master mesin, lengkap dengan grafik output tiap mesin.",
    lines: ["Lini Tenun", "Lini Persiapan"],
    machines: [m("TN-01", "Tenun 1"), m("TN-02", "Tenun 2"), m("TN-03", "Tenun 3"), m("TN-04", "Tenun 4"), m("WP-01", "Warping 1"), m("SZ-01", "Sizing 1"), m("IK-01", "Inspeksi Kain 1")],
    products: ["Kain Katun", "Kain Batik", "Kain Sarung"],
    causes: ["Benang Putus", "Ganti Motif", "Perawatan", "Tunggu Benang"],
    output: { min: 600, max: 1000 },
    downtime: { min: 10, max: 100 },
    unit: "meter",
  },
];
