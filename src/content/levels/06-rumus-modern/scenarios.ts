import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";

/**
 * The Level 6 scenario bank (AD-2, Decision 2026-12-03: built at build time):
 * a plant's batch log (code, machine, product, shift, quantity, rejects) that
 * a supervisor wants turned into live lists with dynamic array formulas.
 * Every scenario fills the same Data columns; they differ in company, code
 * prefix, machines, products and quantity ranges. All companies are fictional.
 */

const intRange = z
  .object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (names: readonly string[]) => new Set(names.map((name) => name.toUpperCase())).size === names.length;

/**
 * A machine or product name: letters, digits and single spaces only, so
 * Excel's text sort (case-insensitive, space < digits < letters) is the
 * character order of the upper-cased name (`excelCompareText`).
 */
const sortableName = z
  .string()
  .max(32)
  .regex(/^[A-Za-z0-9]+( [A-Za-z0-9]+){0,4}$/, "Letters and digits, single spaces");

export const modernScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** Prefix of the batch codes (`SA` → `SA-0315`). */
    codePrefix: z.string().regex(/^[A-Z]{2,3}$/),
    machines: z.array(sortableName).min(6).max(12).refine(distinct, "Machines are distinct"),
    products: z.array(sortableName).min(6).max(12).refine(distinct, "Products are distinct"),
    /** Jumlah (unit) per batch: wide enough for distinct values. */
    qty: intRange.refine((r) => r.max - r.min >= 200, "At least 200 apart"),
    /** Cacat (unit) per batch: wide enough for distinct values, below the smallest quantity. */
    rejects: intRange.refine((r) => r.max - r.min >= 40, "At least 40 apart"),
  })
  .strict()
  .refine((s) => s.rejects.max < s.qty.min, "Rejects stay below the smallest quantity");

export type ModernScenario = z.infer<typeof modernScenarioSchema>;

export const scenarios: ModernScenario[] = [
  {
    id: "minuman-segar-abadi",
    title: "Log Batch PT Segar Abadi",
    company: "PT Segar Abadi",
    story: "PT Segar Abadi mengisi minuman kemasan. Supervisor ingin daftar mesin, produk, dan batch yang langsung ikut berubah tiap kali log produksi ditambah.",
    codePrefix: "SA",
    machines: ["Filler A", "Filler B", "Filler C", "Capper 1", "Capper 2", "Labeler 1", "Labeler 2"],
    products: ["Teh Melati 350 ml", "Air Mineral 600 ml", "Jus Jambu 250 ml", "Kopi Susu 200 ml", "Teh Lemon 350 ml", "Soda Jeruk 330 ml", "Susu Coklat 200 ml"],
    qty: { min: 1200, max: 9800 },
    rejects: { min: 5, max: 160 },
  },
  {
    id: "garmen-benang-emas",
    title: "Rekap Jahit CV Benang Emas",
    company: "CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Admin produksi ingin rekap per mesin jahit dan per produk tanpa menyalin dan menyaring data secara manual.",
    codePrefix: "BE",
    machines: ["Jahit Lini 1", "Jahit Lini 2", "Jahit Lini 3", "Obras 1", "Obras 2", "Bordir 1", "Overdeck 1"],
    products: ["Kemeja Kerja Biru", "Celana Kargo Hitam", "Rompi Safety Oranye", "Jaket Parka Abu", "Wearpack Biru", "Kaos Polo Merah", "Apron Kain Coklat"],
    qty: { min: 300, max: 950 },
    rejects: { min: 2, max: 60 },
  },
  {
    id: "pakan-ternak-subur",
    title: "Log Mixing PT Pakan Subur",
    company: "PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ternak. Kepala shift ingin daftar batch per mixer dan per shift yang tersusun sendiri dari log mixing.",
    codePrefix: "PKS",
    machines: ["Mixer 1", "Mixer 2", "Mixer 3", "Pelleter A", "Pelleter B", "Crumbler 1"],
    products: ["Pakan Starter Ayam", "Pakan Grower Ayam", "Pakan Layer Super", "Konsentrat Broiler", "Pakan Bebek Petelur", "Pakan Puyuh Halus"],
    qty: { min: 800, max: 4800 },
    rejects: { min: 4, max: 90 },
  },
  {
    id: "plastik-sinar-jaya",
    title: "Log Injeksi PT Sinar Jaya Plastik",
    company: "PT Sinar Jaya Plastik",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik dengan mesin injeksi. Supervisor ingin tahu mesin mana yang cacatnya tinggi tanpa membuat filter berulang-ulang.",
    codePrefix: "SJ",
    machines: ["Injeksi 01", "Injeksi 02", "Injeksi 03", "Injeksi 04", "Blow 1", "Blow 2", "Thermo 1"],
    products: ["Toples Bulat 1 L", "Ember Cat 5 L", "Tutup Galon Biru", "Gelas Cup 220 ml", "Botol Semprot 500 ml", "Gayung Mandi Hijau", "Toples Kotak 2 L"],
    qty: { min: 500, max: 6500 },
    rejects: { min: 6, max: 140 },
  },
  {
    id: "roti-mentari-pagi",
    title: "Log Oven CV Mentari Pagi",
    company: "CV Mentari Pagi",
    story: "CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi ingin daftar oven, produk, dan batch terbesar yang terisi otomatis dari log oven.",
    codePrefix: "MP",
    machines: ["Oven Deck 1", "Oven Deck 2", "Oven Rotary 1", "Oven Rotary 2", "Proofer 1", "Mixer Spiral 1"],
    products: ["Roti Tawar Kupas", "Roti Sobek Coklat", "Roti Gandum Utuh", "Donat Gula Halus", "Roti Keju Manis", "Croissant Mentega", "Roti Abon Sapi"],
    qty: { min: 400, max: 2400 },
    rejects: { min: 3, max: 70 },
  },
  {
    id: "komponen-motor-presisi",
    title: "Log Machining PT Presisi Motor",
    company: "PT Presisi Motor",
    story: "PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin laporan per mesin CNC yang langsung terurut dari log machining.",
    codePrefix: "PM",
    machines: ["CNC Bubut 1", "CNC Bubut 2", "CNC Milling 1", "CNC Milling 2", "Gerinda 1", "Bor Radial 1"],
    products: ["Poros Roda Depan", "Gear Rasio 14T", "Bushing Arm", "Baut Flange M8", "Pin Piston 13 mm", "Spacer Roda 10 mm", "Mur Roda M12"],
    qty: { min: 600, max: 5000 },
    rejects: { min: 4, max: 110 },
  },
  {
    id: "farmasi-sehat-sentosa",
    title: "Log Kemas PT Sehat Sentosa Farma",
    company: "PT Sehat Sentosa Farma",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC ingin daftar batch yang cacatnya di atas batas, langsung dari log mesin kemas.",
    codePrefix: "SSF",
    machines: ["Blister 1", "Blister 2", "Strip 1", "Filling Sirup 1", "Filling Sirup 2", "Kartoner 1"],
    products: ["Tablet Vitamin C 500", "Sirup Batuk Anak 60 ml", "Kapsul Herbal Jahe", "Tablet Kalsium 600", "Sirup Multivitamin", "Salep Kulit 15 g", "Kapsul Minyak Ikan"],
    qty: { min: 2000, max: 12000 },
    rejects: { min: 8, max: 190 },
  },
  {
    id: "keramik-tanah-liat",
    title: "Log Tungku CV Tanah Liat Indah",
    company: "CV Tanah Liat Indah",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik ingin ringkasan per tungku dan per produk yang tidak perlu disusun ulang tiap minggu.",
    codePrefix: "TL",
    machines: ["Tungku 1", "Tungku 2", "Tungku 3", "Press Ubin A", "Press Ubin B", "Glazing 1"],
    products: ["Ubin Lantai 30x30", "Genteng Kodok Merah", "Ubin Dinding 20x25", "Genteng Flat Hitam", "Roster Angin Kotak", "Bata Ekspos Merah"],
    qty: { min: 900, max: 7500 },
    rejects: { min: 10, max: 180 },
  },
  {
    id: "kertas-lembar-nusantara",
    title: "Log Mesin Potong PT Lembar Nusantara",
    company: "PT Lembar Nusantara",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin daftar batch per mesin dan per shift yang tersaring dan terurut sendiri.",
    codePrefix: "LN",
    machines: ["Potong 1", "Potong 2", "Potong 3", "Lipat 1", "Lipat 2", "Wrapping 1"],
    products: ["Kertas HVS A4 70 g", "Kertas HVS F4 80 g", "Buku Tulis 38 Lembar", "Kertas Folio Bergaris", "Amplop Coklat Besar", "Buku Gambar A3"],
    qty: { min: 300, max: 3600 },
    rejects: { min: 2, max: 80 },
  },
  {
    id: "elektronik-cahaya-terang",
    title: "Log Perakitan PT Cahaya Terang",
    company: "PT Cahaya Terang",
    story: "PT Cahaya Terang merakit lampu LED. Supervisor lini ingin daftar batch dan mesin yang selalu terbaru tanpa menyaring dan mengurutkan ulang secara manual.",
    codePrefix: "CT",
    machines: ["SMT 1", "SMT 2", "Reflow 1", "Reflow 2", "Rakit Akhir 1", "Rakit Akhir 2", "Tester 1"],
    products: ["Lampu LED 9 Watt", "Lampu LED 12 Watt", "Downlight LED 6 Inci", "Lampu Emergency LED", "Lampu Sorot 50 Watt", "Driver LED 24 Volt"],
    qty: { min: 700, max: 8800 },
    rejects: { min: 5, max: 150 },
  },
];
