import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";

/**
 * The Level 4 scenario bank (AD-2): a plant's part master (Kode Part, Nama
 * Part, Kategori, Stok, Harga Satuan) and the orders, requests and checks
 * that look parts up in it. Every scenario fills the same Data columns; they
 * differ in company, code prefix, parts, categories and ranges. All companies
 * are fictional.
 */

const intRange = z
  .object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (names: readonly string[]) => new Set(names.map((name) => name.toUpperCase())).size === names.length;
/** A part name a lookup reads literally: no wildcard, no leading comparison operator, no `~`. */
const plainName = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .refine((name) => !/[*?~]/.test(name) && !/^[<>=]/.test(name), "No wildcard or leading operator");

export const cariScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** Prefix of the part codes (`BRG-417`). */
    codePrefix: z.string().regex(/^[A-Z]{2,4}$/),
    categories: z.array(plainName).min(2).max(4).refine(distinct, "Categories are distinct"),
    /** The parts the master draws from (at least `MAX_PARTS`), each with its category (an index into `categories`). */
    parts: z
      .array(z.object({ name: plainName, category: z.number().int().min(0).max(3) }).strict())
      .min(12)
      .max(20)
      .refine((parts) => distinct(parts.map((p) => p.name)), "Part names are distinct"),
    /** Harga Satuan (Rp), drawn in steps of 500. */
    price: intRange,
    /** Stok (unit). */
    stock: intRange,
  })
  .strict()
  .refine((s) => s.parts.every((p) => p.category < s.categories.length), "Every part's category exists");

export type CariScenario = z.infer<typeof cariScenarioSchema>;

export const scenarios: CariScenario[] = [
  {
    id: "mesin-press-sentosa",
    title: "Gudang Sparepart PT Press Sentosa",
    company: "PT Press Sentosa",
    story: "PT Press Sentosa mencetak komponen logam dengan mesin press. Admin gudang sparepart ingin nama, stok dan harga part terisi sendiri dari daftar part begitu kodenya diketik.",
    codePrefix: "PS",
    categories: ["Mekanik", "Elektrik", "Hidrolik"],
    parts: [
      { name: "Bearing 6204", category: 0 },
      { name: "Bearing 6305", category: 0 },
      { name: "V-Belt A42", category: 0 },
      { name: "Gear Box Kecil", category: 0 },
      { name: "Kontaktor 25A", category: 1 },
      { name: "Relay 24V", category: 1 },
      { name: "Sensor Proximity", category: 1 },
      { name: "Limit Switch", category: 1 },
      { name: "Seal Silinder 50", category: 2 },
      { name: "Selang Hidrolik 1/2", category: 2 },
      { name: "Filter Oli Hidrolik", category: 2 },
      { name: "Pompa Gear", category: 2 },
      { name: "Kopling Fleksibel", category: 0 },
    ],
    price: { min: 25000, max: 1800000 },
    stock: { min: 0, max: 60 },
  },
  {
    id: "garmen-benang-emas",
    title: "Gudang Aksesori CV Benang Emas",
    company: "CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Bagian gudang aksesori ingin daftar permintaan bahan terisi otomatis dari master bahan supaya tidak salah ambil.",
    codePrefix: "BE",
    categories: ["Kancing", "Benang", "Ritsleting"],
    parts: [
      { name: "Kancing Kemeja 14L", category: 0 },
      { name: "Kancing Jas 24L", category: 0 },
      { name: "Kancing Tekan", category: 0 },
      { name: "Kancing Kayu", category: 0 },
      { name: "Benang Jahit Hitam", category: 1 },
      { name: "Benang Jahit Putih", category: 1 },
      { name: "Benang Obras Abu", category: 1 },
      { name: "Benang Bordir Merah", category: 1 },
      { name: "Ritsleting 20 cm", category: 2 },
      { name: "Ritsleting 50 cm", category: 2 },
      { name: "Ritsleting Jaket 60 cm", category: 2 },
      { name: "Ritsleting Celana", category: 2 },
    ],
    price: { min: 3000, max: 85000 },
    stock: { min: 0, max: 400 },
  },
  {
    id: "pakan-ternak-subur",
    title: "Gudang Bahan PT Pakan Subur",
    company: "PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ayam. Staf PPIC mencocokkan permintaan bahan dari lini mixing dengan master bahan baku di gudang.",
    codePrefix: "PKS",
    categories: ["Biji-bijian", "Protein", "Aditif"],
    parts: [
      { name: "Jagung Giling", category: 0 },
      { name: "Dedak Padi", category: 0 },
      { name: "Gandum Pecah", category: 0 },
      { name: "Sorgum", category: 0 },
      { name: "Bungkil Kedelai", category: 1 },
      { name: "Tepung Ikan", category: 1 },
      { name: "Tepung Daging", category: 1 },
      { name: "Bungkil Kelapa", category: 1 },
      { name: "Premix Vitamin", category: 2 },
      { name: "Garam Dapur", category: 2 },
      { name: "Kapur Pakan", category: 2 },
      { name: "Enzim Fitase", category: 2 },
    ],
    price: { min: 4500, max: 95000 },
    stock: { min: 0, max: 250 },
  },
  {
    id: "botol-plastik-jernih",
    title: "Gudang Cetakan PT Botol Jernih",
    company: "PT Botol Jernih",
    story: "PT Botol Jernih meniup botol PET untuk air minum. Teknisi mold meminta sparepart lewat kode, dan admin gudang mengisi detailnya dari daftar part.",
    codePrefix: "BJ",
    categories: ["Mold", "Pneumatik", "Pemanas"],
    parts: [
      { name: "Insert Mold 600 ml", category: 0 },
      { name: "Insert Mold 1500 ml", category: 0 },
      { name: "Pin Ejector", category: 0 },
      { name: "Neck Ring 28 mm", category: 0 },
      { name: "Silinder Pneumatik", category: 1 },
      { name: "Solenoid Valve", category: 1 },
      { name: "Regulator Udara", category: 1 },
      { name: "Fitting Selang 8 mm", category: 1 },
      { name: "Heater Band", category: 2 },
      { name: "Lampu Pemanas IR", category: 2 },
      { name: "Termokopel Tipe K", category: 2 },
      { name: "Kontroler Suhu", category: 2 },
    ],
    price: { min: 15000, max: 2500000 },
    stock: { min: 0, max: 40 },
  },
  {
    id: "kaleng-cat-warna",
    title: "Gudang Bahan PT Warna Cerah",
    company: "PT Warna Cerah",
    story: "PT Warna Cerah membuat cat tembok dalam kaleng. Bagian pembelian ingin nilai tiap permintaan bahan dihitung dari harga di master bahan.",
    codePrefix: "WC",
    categories: ["Pigmen", "Resin", "Kemasan"],
    parts: [
      { name: "Titanium Dioksida", category: 0 },
      { name: "Pigmen Merah Oksida", category: 0 },
      { name: "Pigmen Kuning", category: 0 },
      { name: "Pigmen Hitam Karbon", category: 0 },
      { name: "Resin Akrilik", category: 1 },
      { name: "Resin Alkid", category: 1 },
      { name: "Pengental Selulosa", category: 1 },
      { name: "Pengawet Cat", category: 1 },
      { name: "Kaleng 1 Liter", category: 2 },
      { name: "Kaleng 5 Liter", category: 2 },
      { name: "Pail 20 Liter", category: 2 },
      { name: "Label Kaleng", category: 2 },
    ],
    price: { min: 2500, max: 650000 },
    stock: { min: 0, max: 300 },
  },
  {
    id: "roti-gandum-pagi",
    title: "Gudang Bahan PT Roti Pagi",
    company: "PT Roti Pagi",
    story: "PT Roti Pagi memanggang roti tawar untuk minimarket. Kepala gudang bahan ingin permintaan dari dapur produksi langsung menampilkan nama bahan dan stoknya.",
    codePrefix: "RP",
    categories: ["Tepung", "Lemak", "Pelengkap"],
    parts: [
      { name: "Tepung Protein Tinggi", category: 0 },
      { name: "Tepung Protein Sedang", category: 0 },
      { name: "Tepung Gandum Utuh", category: 0 },
      { name: "Tepung Maizena", category: 0 },
      { name: "Mentega Putih", category: 1 },
      { name: "Margarin", category: 1 },
      { name: "Minyak Sawit", category: 1 },
      { name: "Butter Blend", category: 1 },
      { name: "Ragi Instan", category: 2 },
      { name: "Gula Pasir", category: 2 },
      { name: "Susu Bubuk", category: 2 },
      { name: "Bread Improver", category: 2 },
    ],
    price: { min: 8000, max: 320000 },
    stock: { min: 0, max: 180 },
  },
  {
    id: "kabel-listrik-terang",
    title: "Gudang Material PT Kabel Terang",
    company: "PT Kabel Terang",
    story: "PT Kabel Terang memproduksi kabel listrik rumah. Supervisor gudang mencocokkan pengambilan material per kode dengan master material.",
    codePrefix: "KT",
    categories: ["Konduktor", "Isolasi", "Kemasan"],
    parts: [
      { name: "Kawat Tembaga 1,5 mm", category: 0 },
      { name: "Kawat Tembaga 2,5 mm", category: 0 },
      { name: "Kawat Aluminium", category: 0 },
      { name: "Kawat Tembaga Serabut", category: 0 },
      { name: "Kompon PVC Putih", category: 1 },
      { name: "Kompon PVC Hitam", category: 1 },
      { name: "Kompon PVC Merah", category: 1 },
      { name: "Tali Pengisi", category: 1 },
      { name: "Haspel Kayu", category: 2 },
      { name: "Plastik Wrapping", category: 2 },
      { name: "Label Gulungan", category: 2 },
      { name: "Kardus Gulungan", category: 2 },
    ],
    price: { min: 5000, max: 450000 },
    stock: { min: 0, max: 220 },
  },
  {
    id: "keramik-lantai-kokoh",
    title: "Gudang Sparepart PT Keramik Kokoh",
    company: "PT Keramik Kokoh",
    story: "PT Keramik Kokoh mencetak dan membakar keramik lantai. Tim maintenance ingin harga dan stok sparepart kiln terisi otomatis di lembar permintaan.",
    codePrefix: "KK",
    categories: ["Kiln", "Konveyor", "Press"],
    parts: [
      { name: "Roller Keramik", category: 0 },
      { name: "Burner Gas", category: 0 },
      { name: "Bata Tahan Api", category: 0 },
      { name: "Termokopel Kiln", category: 0 },
      { name: "Sabuk Konveyor", category: 1 },
      { name: "Rantai Konveyor", category: 1 },
      { name: "Motor Gearbox", category: 1 },
      { name: "Sprocket 40T", category: 1 },
      { name: "Die Press 40x40", category: 2 },
      { name: "Die Press 60x60", category: 2 },
      { name: "Seal Press Hidrolik", category: 2 },
      { name: "Plat Punch", category: 2 },
    ],
    price: { min: 30000, max: 3500000 },
    stock: { min: 0, max: 30 },
  },
  {
    id: "sepatu-kerja-tangguh",
    title: "Gudang Komponen CV Sepatu Tangguh",
    company: "CV Sepatu Tangguh",
    story: "CV Sepatu Tangguh merakit sepatu safety. Admin gudang komponen menyiapkan bahan untuk tiap lini perakitan dari daftar komponen.",
    codePrefix: "ST",
    categories: ["Sol", "Upper", "Aksesori"],
    parts: [
      { name: "Sol Karet 40", category: 0 },
      { name: "Sol Karet 42", category: 0 },
      { name: "Sol PU 41", category: 0 },
      { name: "Insole Busa", category: 0 },
      { name: "Kulit Sapi Hitam", category: 1 },
      { name: "Kulit Sapi Cokelat", category: 1 },
      { name: "Kain Lapis Mesh", category: 1 },
      { name: "Lidah Sepatu", category: 1 },
      { name: "Toe Cap Baja", category: 2 },
      { name: "Tali Sepatu 120 cm", category: 2 },
      { name: "Mata Ayam Logam", category: 2 },
      { name: "Lem Sepatu", category: 2 },
    ],
    price: { min: 2000, max: 275000 },
    stock: { min: 0, max: 350 },
  },
  {
    id: "minyak-goreng-murni",
    title: "Gudang Sparepart PT Minyak Murni",
    company: "PT Minyak Murni",
    story: "PT Minyak Murni menyaring dan mengemas minyak goreng. Teknisi lini filling meminta part lewat kode, dan admin mengisi nama serta harganya dari master.",
    codePrefix: "MM",
    categories: ["Filling", "Pompa", "Instrumen"],
    parts: [
      { name: "Nozzle Filling", category: 0 },
      { name: "Piston Dosing", category: 0 },
      { name: "Capping Head", category: 0 },
      { name: "O-Ring Food Grade", category: 0 },
      { name: "Impeller Pompa", category: 1 },
      { name: "Mechanical Seal", category: 1 },
      { name: "Motor Pompa 2 HP", category: 1 },
      { name: "Kopling Pompa", category: 1 },
      { name: "Flow Meter", category: 2 },
      { name: "Pressure Gauge", category: 2 },
      { name: "Sensor Level", category: 2 },
      { name: "Load Cell", category: 2 },
    ],
    price: { min: 20000, max: 4200000 },
    stock: { min: 0, max: 25 },
  },
  {
    id: "kardus-box-kuat",
    title: "Gudang Bahan PT Box Kuat",
    company: "PT Box Kuat",
    story: "PT Box Kuat membuat kardus gelombang untuk pabrik lain. Staf gudang ingin lembar pengambilan bahan menampilkan nama, kategori dan harga bahan dari master.",
    codePrefix: "BK",
    categories: ["Kertas", "Perekat", "Tinta"],
    parts: [
      { name: "Kertas Liner 150", category: 0 },
      { name: "Kertas Liner 200", category: 0 },
      { name: "Kertas Medium 125", category: 0 },
      { name: "Kertas Kraft", category: 0 },
      { name: "Lem Tapioka", category: 1 },
      { name: "Lem PVAc", category: 1 },
      { name: "Borax", category: 1 },
      { name: "Kawat Jahit Box", category: 1 },
      { name: "Tinta Flexo Hitam", category: 2 },
      { name: "Tinta Flexo Biru", category: 2 },
      { name: "Tinta Flexo Merah", category: 2 },
      { name: "Pengencer Tinta", category: 2 },
    ],
    price: { min: 3500, max: 180000 },
    stock: { min: 0, max: 500 },
  },
];
