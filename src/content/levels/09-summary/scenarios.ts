import { z } from "zod";
import { scenarioSchema } from "@/core/content/level-module";

/**
 * The Level 9 scenario bank (AD-2, Decision 2026-12-03: built at build time):
 * a plant's daily production log per machine (date, machine, output, target,
 * downtime, period before/after a kaizen) that a supervisor wants summarized
 * into a report: KPIs, before vs after, Top N downtime, a trend chart and
 * conditional formatting. Every scenario fills the same Data columns; they
 * differ in company, machines and ranges. All companies are fictional.
 */

const intRange = z
  .object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .strict()
  .refine((r) => r.min <= r.max, "min <= max");

const distinct = (names: readonly string[]) => new Set(names.map((name) => name.toUpperCase())).size === names.length;

/** A machine name: letters, digits and single spaces (no wildcard or criteria characters). */
const machineName = z
  .string()
  .max(32)
  .regex(/^[A-Za-z0-9]+( [A-Za-z0-9]+){0,4}$/, "Letters and digits, single spaces");

export const summaryScenarioSchema = scenarioSchema
  .extend({
    company: z.string().trim().min(1).max(60),
    /** At least 8: Practice 3 ranks the downtime of up to 8 machines. */
    machines: z.array(machineName).min(8).max(12).refine(distinct, "Machines are distinct"),
    /** Output (unit) of one machine on one day: wide enough for distinct totals. */
    output: intRange.refine((r) => r.max - r.min >= 200, "At least 200 apart"),
    /** Downtime (minutes) of one machine on one day. */
    downtime: intRange.refine((r) => r.max - r.min >= 60 && r.max <= 480, "At least 60 apart, at most one shift"),
    /** The unit of Output in prompts (`unit`, `karton`). */
    unit: z.string().trim().min(1).max(20),
  })
  .strict();

export type SummaryScenario = z.infer<typeof summaryScenarioSchema>;

export const scenarios: SummaryScenario[] = [
  {
    id: "minuman-segar-abadi",
    title: "Laporan Kaizen PT Segar Abadi",
    company: "PT Segar Abadi",
    story: "PT Segar Abadi mengisi minuman kemasan. Tim kaizen baru mengganti cara setting mesin, dan manajer pabrik minta laporan ringkas: KPI, sebelum vs sesudah, mesin dengan downtime terlama, dan grafik tren output.",
    machines: ["Filler A", "Filler B", "Filler C", "Capper 1", "Capper 2", "Labeler 1", "Labeler 2", "Shrink 1", "Palletizer 1"],
    output: { min: 1800, max: 2600 },
    downtime: { min: 10, max: 150 },
    unit: "botol",
  },
  {
    id: "garmen-benang-emas",
    title: "Ringkasan Produksi CV Benang Emas",
    company: "CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Setelah tata letak lini jahit diubah, pemilik ingin melihat apakah output naik dan downtime turun, dalam satu lembar ringkasan.",
    machines: ["Jahit Lini 1", "Jahit Lini 2", "Jahit Lini 3", "Jahit Lini 4", "Obras 1", "Obras 2", "Bordir 1", "Overdeck 1"],
    output: { min: 300, max: 620 },
    downtime: { min: 5, max: 120 },
    unit: "potong",
  },
  {
    id: "pakan-ternak-subur",
    title: "Laporan Mixing PT Pakan Subur",
    company: "PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ternak. Jadwal perawatan mixer baru saja diubah, dan kepala produksi ingin laporan yang membandingkan sebelum dan sesudahnya.",
    machines: ["Mixer 1", "Mixer 2", "Mixer 3", "Mixer 4", "Pelleter A", "Pelleter B", "Crumbler 1", "Bagging 1", "Bagging 2"],
    output: { min: 900, max: 1500 },
    downtime: { min: 15, max: 180 },
    unit: "sak",
  },
  {
    id: "plastik-sinar-jaya",
    title: "Ringkasan Injeksi PT Sinar Jaya Plastik",
    company: "PT Sinar Jaya Plastik",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik. Tim kaizen memasang sistem ganti cetakan cepat, dan supervisor perlu laporan untuk rapat bulanan.",
    machines: ["Injeksi 01", "Injeksi 02", "Injeksi 03", "Injeksi 04", "Injeksi 05", "Blow 1", "Blow 2", "Thermo 1"],
    output: { min: 1200, max: 2000 },
    downtime: { min: 20, max: 200 },
    unit: "pcs",
  },
  {
    id: "roti-mentari-pagi",
    title: "Laporan Oven CV Mentari Pagi",
    company: "CV Mentari Pagi",
    story: "CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Setelah urutan produksi diatur ulang, kepala produksi ingin ringkasan output, target, dan downtime oven.",
    machines: ["Oven Deck 1", "Oven Deck 2", "Oven Deck 3", "Oven Rotary 1", "Oven Rotary 2", "Proofer 1", "Mixer Spiral 1", "Slicer Roti 1"],
    output: { min: 600, max: 1100 },
    downtime: { min: 5, max: 90 },
    unit: "loyang",
  },
  {
    id: "komponen-motor-presisi",
    title: "Ringkasan Machining PT Presisi Motor",
    company: "PT Presisi Motor",
    story: "PT Presisi Motor membubut komponen sepeda motor. Program kaizen mengganti cara pengukuran di mesin, dan manajer ingin bukti hasilnya dalam satu laporan.",
    machines: ["CNC Bubut 1", "CNC Bubut 2", "CNC Bubut 3", "CNC Milling 1", "CNC Milling 2", "Gerinda 1", "Gerinda 2", "Bor Radial 1"],
    output: { min: 400, max: 800 },
    downtime: { min: 10, max: 160 },
    unit: "pcs",
  },
  {
    id: "farmasi-sehat-sentosa",
    title: "Laporan Kemas PT Sehat Sentosa Farma",
    company: "PT Sehat Sentosa Farma",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Setelah prosedur pembersihan mesin dipersingkat, bagian produksi menyiapkan laporan sebelum vs sesudah untuk manajemen.",
    machines: ["Blister 1", "Blister 2", "Blister 3", "Strip 1", "Strip 2", "Filling Sirup 1", "Filling Sirup 2", "Kartoner 1", "Kartoner 2"],
    output: { min: 2500, max: 4200 },
    downtime: { min: 15, max: 140 },
    unit: "box",
  },
  {
    id: "keramik-tanah-liat",
    title: "Ringkasan Tungku CV Tanah Liat Indah",
    company: "CV Tanah Liat Indah",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik mencoba jadwal pembakaran baru dan ingin melihat dampaknya pada output dan downtime.",
    machines: ["Tungku 1", "Tungku 2", "Tungku 3", "Press Ubin A", "Press Ubin B", "Press Ubin C", "Glazing 1", "Glazing 2"],
    output: { min: 700, max: 1300 },
    downtime: { min: 20, max: 220 },
    unit: "buah",
  },
  {
    id: "kertas-lembar-nusantara",
    title: "Laporan Mesin Potong PT Lembar Nusantara",
    company: "PT Lembar Nusantara",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Pisau mesin potong kini diganti dengan jadwal tetap, dan bagian PPIC menyiapkan ringkasan hasilnya.",
    machines: ["Potong 1", "Potong 2", "Potong 3", "Potong 4", "Lipat 1", "Lipat 2", "Wrapping 1", "Wrapping 2"],
    output: { min: 500, max: 950 },
    downtime: { min: 10, max: 130 },
    unit: "rim",
  },
  {
    id: "elektronik-cahaya-terang",
    title: "Ringkasan Perakitan PT Cahaya Terang",
    company: "PT Cahaya Terang",
    story: "PT Cahaya Terang merakit lampu LED. Setelah stasiun kerja ditata ulang, supervisor lini membuat laporan KPI dan grafik tren untuk rapat produksi.",
    machines: ["SMT 1", "SMT 2", "Reflow 1", "Reflow 2", "Rakit Akhir 1", "Rakit Akhir 2", "Rakit Akhir 3", "Tester 1", "Tester 2"],
    output: { min: 1000, max: 1700 },
    downtime: { min: 10, max: 120 },
    unit: "unit",
  },
];
