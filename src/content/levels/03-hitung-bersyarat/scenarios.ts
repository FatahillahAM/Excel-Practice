import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";

/**
 * The Level 3 scenario bank (AD-2): production batches summed up per line,
 * shift and product. Every scenario fills the same Data columns as Level 2
 * (Kode Batch, Lini, Shift, Produk, Unit Diproduksi, Unit Cacat, Downtime
 * (menit)); they differ in company, lines, shifts, products and ranges. The
 * questions count, sum, average and find the largest or smallest per line or
 * product, with the criteria in cells. All companies are fictional.
 */

const intRange = z
  .object({ min: z.number().int().positive(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (names: readonly string[]) => new Set(names).size === names.length;
/** Criteria text COUNTIFS reads literally: no wildcard, no leading comparison operator. */
const plainName = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .refine((name) => !/[*?~]/.test(name) && !/^[<>=]/.test(name), "No wildcard or leading operator");

export const hitungScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** Prefix of the batch codes (`PLS-01`). */
    batchPrefix: z.string().regex(/^[A-Z]{2,4}$/),
    lines: z.array(plainName).min(2).max(4).refine(distinct, "Lines are distinct"),
    shifts: z.array(plainName).min(2).max(3).refine(distinct, "Shifts are distinct"),
    products: z
      .array(
        z
          .object({
            name: plainName,
            /** Unit Diproduksi per batch. */
            units: intRange,
          })
          .strict(),
      )
      .min(3)
      .max(4)
      .refine((products) => distinct(products.map((p) => p.name)), "Products are distinct"),
    /** Downtime (menit) of a batch with a stop; some batches have none (0). */
    downtime: intRange,
  })
  .strict();

export type HitungScenario = z.infer<typeof hitungScenarioSchema>;

export const scenarios: HitungScenario[] = [
  {
    id: "plastik-sinar-jaya",
    title: "Rekap Produksi PT Plastik Sinar Jaya",
    company: "PT Plastik Sinar Jaya",
    story: "PT Plastik Sinar Jaya mencetak ember dan wadah plastik. Kepala produksi ingin rekap per lini dan per produk yang terhitung sendiri dari data batch.",
    batchPrefix: "PSJ",
    lines: ["Lini 1", "Lini 2", "Lini 3"],
    shifts: ["Pagi", "Siang", "Malam"],
    products: [
      { name: "Ember 10 L", units: { min: 600, max: 1400 } },
      { name: "Wadah 2 L", units: { min: 900, max: 2000 } },
      { name: "Gayung", units: { min: 1000, max: 2400 } },
      { name: "Baskom", units: { min: 500, max: 1100 } },
    ],
    downtime: { min: 5, max: 90 },
  },
  {
    id: "baja-ringan-perkasa",
    title: "Rekap Rangka CV Baja Ringan Perkasa",
    company: "CV Baja Ringan Perkasa",
    story: "CV Baja Ringan Perkasa membentuk profil baja ringan untuk atap. Supervisor ingin tahu jumlah batch, total unit dan downtime tiap mesin roll forming.",
    batchPrefix: "BRP",
    lines: ["Roll 1", "Roll 2"],
    shifts: ["Pagi", "Malam"],
    products: [
      { name: "Kanal C75", units: { min: 300, max: 800 } },
      { name: "Reng 30", units: { min: 500, max: 1200 } },
      { name: "Hollow 40", units: { min: 250, max: 700 } },
    ],
    downtime: { min: 10, max: 120 },
  },
  {
    id: "snack-renyah-nusantara",
    title: "Rekap Snack PT Renyah Nusantara",
    company: "PT Renyah Nusantara",
    story: "PT Renyah Nusantara menggoreng dan mengemas keripik. Manajer pabrik minta ringkasan per lini penggorengan supaya rapat pagi tidak perlu menghitung manual.",
    batchPrefix: "RN",
    lines: ["Fryer A", "Fryer B", "Fryer C", "Fryer D"],
    shifts: ["Pagi", "Sore", "Malam"],
    products: [
      { name: "Keripik Singkong", units: { min: 1500, max: 3000 } },
      { name: "Keripik Pisang", units: { min: 1200, max: 2600 } },
      { name: "Keripik Tempe", units: { min: 1000, max: 2200 } },
    ],
    downtime: { min: 5, max: 70 },
  },
  {
    id: "furnitur-kayu-lestari",
    title: "Rekap Furnitur CV Kayu Lestari",
    company: "CV Kayu Lestari",
    story: "CV Kayu Lestari merakit kursi dan meja kayu untuk sekolah. Kepala workshop ingin rekap jumlah unit dan cacat per lini perakitan tiap minggu.",
    batchPrefix: "KL",
    lines: ["Rakit 1", "Rakit 2", "Rakit 3"],
    shifts: ["Pagi", "Siang"],
    products: [
      { name: "Kursi Siswa", units: { min: 80, max: 220 } },
      { name: "Meja Siswa", units: { min: 60, max: 180 } },
      { name: "Lemari Kelas", units: { min: 20, max: 60 } },
    ],
    downtime: { min: 10, max: 80 },
  },
  {
    id: "obat-sehat-farma",
    title: "Rekap Tablet PT Sehat Farma",
    company: "PT Sehat Farma",
    story: "PT Sehat Farma mencetak tablet vitamin. Tim PPIC ingin total produksi dan rata-rata per batch untuk tiap mesin cetak, dihitung dengan rumus.",
    batchPrefix: "SF",
    lines: ["Press 1", "Press 2", "Press 3"],
    shifts: ["Pagi", "Sore", "Malam"],
    products: [
      { name: "Vitamin C", units: { min: 8000, max: 15000 } },
      { name: "Vitamin B", units: { min: 6000, max: 12000 } },
      { name: "Zinc", units: { min: 5000, max: 10000 } },
      { name: "Kalsium", units: { min: 4000, max: 9000 } },
    ],
    downtime: { min: 15, max: 100 },
  },
  {
    id: "ban-karet-mandiri",
    title: "Rekap Ban PT Karet Mandiri",
    company: "PT Karet Mandiri",
    story: "PT Karet Mandiri memvulkanisir ban sepeda motor. Engineer produksi butuh rekap cacat dan downtime per mesin press untuk laporan bulanan.",
    batchPrefix: "KM",
    lines: ["Press A", "Press B"],
    shifts: ["Pagi", "Siang", "Malam"],
    products: [
      { name: "Ban 70/90", units: { min: 200, max: 500 } },
      { name: "Ban 80/90", units: { min: 180, max: 450 } },
      { name: "Ban 90/80", units: { min: 150, max: 400 } },
    ],
    downtime: { min: 10, max: 110 },
  },
  {
    id: "kertas-lembar-putih",
    title: "Rekap Kertas PT Lembar Putih",
    company: "PT Lembar Putih",
    story: "PT Lembar Putih memotong dan mengemas kertas HVS. Supervisor gudang ingin tahu produk mana yang paling banyak diproduksi tiap shift.",
    batchPrefix: "LP",
    lines: ["Cutter 1", "Cutter 2", "Cutter 3"],
    shifts: ["Pagi", "Malam"],
    products: [
      { name: "HVS A4 70", units: { min: 400, max: 900 } },
      { name: "HVS A4 80", units: { min: 350, max: 800 } },
      { name: "HVS F4 70", units: { min: 300, max: 700 } },
    ],
    downtime: { min: 5, max: 60 },
  },
  {
    id: "susu-sapi-murni",
    title: "Rekap Susu PT Sapi Murni",
    company: "PT Sapi Murni",
    story: "PT Sapi Murni mengisi susu UHT ke kemasan kotak. Kepala lini ingin rekap per mesin filling: berapa batch, berapa unit, dan berapa lama berhenti.",
    batchPrefix: "SM",
    lines: ["Filler 1", "Filler 2", "Filler 3", "Filler 4"],
    shifts: ["Pagi", "Siang", "Malam"],
    products: [
      { name: "UHT Plain 200 ml", units: { min: 4000, max: 7000 } },
      { name: "UHT Cokelat 200 ml", units: { min: 3500, max: 6500 } },
      { name: "UHT Stroberi 125 ml", units: { min: 3000, max: 6000 } },
    ],
    downtime: { min: 10, max: 75 },
  },
  {
    id: "genteng-tanah-merah",
    title: "Rekap Genteng CV Tanah Merah",
    company: "CV Tanah Merah",
    story: "CV Tanah Merah mencetak dan membakar genteng tanah liat. Pemilik usaha ingin rekap unit pecah per tungku dan per jenis genteng.",
    batchPrefix: "TM",
    lines: ["Tungku 1", "Tungku 2"],
    shifts: ["Pagi", "Malam"],
    products: [
      { name: "Genteng Kodok", units: { min: 800, max: 1800 } },
      { name: "Genteng Morando", units: { min: 700, max: 1500 } },
      { name: "Genteng Wuwung", units: { min: 200, max: 600 } },
    ],
    downtime: { min: 20, max: 140 },
  },
  {
    id: "elektronik-arus-prima",
    title: "Rekap PCB PT Arus Prima",
    company: "PT Arus Prima",
    story: "PT Arus Prima merakit PCB untuk lampu LED. Tim QC ingin rekap per lini SMT: jumlah batch, unit cacat, dan hasil terbaik serta terburuk.",
    batchPrefix: "AP",
    lines: ["SMT 1", "SMT 2", "SMT 3"],
    shifts: ["Pagi", "Siang", "Malam"],
    products: [
      { name: "PCB LED 5W", units: { min: 1200, max: 2500 } },
      { name: "PCB LED 9W", units: { min: 1000, max: 2200 } },
      { name: "PCB LED 12W", units: { min: 800, max: 1800 } },
      { name: "PCB Driver", units: { min: 500, max: 1200 } },
    ],
    downtime: { min: 5, max: 85 },
  },
  {
    id: "sabun-wangi-bersih",
    title: "Rekap Sabun PT Wangi Bersih",
    company: "PT Wangi Bersih",
    story: "PT Wangi Bersih mencetak sabun batang dan mengemasnya. Kepala produksi ingin rekap tiap mesin cetak terisi otomatis begitu data batch masuk.",
    batchPrefix: "WB",
    lines: ["Cetak 1", "Cetak 2", "Cetak 3"],
    shifts: ["Pagi", "Sore"],
    products: [
      { name: "Sabun Sereh", units: { min: 2000, max: 4000 } },
      { name: "Sabun Melati", units: { min: 1800, max: 3600 } },
      { name: "Sabun Susu", units: { min: 1500, max: 3200 } },
    ],
    downtime: { min: 10, max: 90 },
  },
];
