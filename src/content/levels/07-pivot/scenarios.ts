import { modernScenarioSchema, scenarios as logScenarios, type ModernScenario } from "../06-rumus-modern/scenarios";

/**
 * The Level 7 scenario bank (AD-2, Decision 2026-12-03: built at build
 * time): the same plants and batch logs as Level 6 (code, machine, product,
 * shift, quantity, rejects), now summarized with PivotTables. Each scenario
 * keeps Level 6's company, code prefix, machines, products and ranges and
 * gets its own title and story. All companies are fictional.
 */

export const pivotScenarioSchema = modernScenarioSchema;
export type PivotScenario = ModernScenario;

const STORIES: Readonly<Record<string, { title: string; story: string }>> = {
  "minuman-segar-abadi": {
    title: "Rekap Pivot PT Segar Abadi",
    story: "PT Segar Abadi mengisi minuman kemasan. Supervisor ingin rekap produksi per produk, mesin, dan shift dari log batch tanpa menulis rumus satu per satu.",
  },
  "garmen-benang-emas": {
    title: "Ringkasan Jahit CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Admin produksi ingin ringkasan per mesin jahit dan per produk yang bisa diputar-putar sesuai pertanyaan atasan.",
  },
  "pakan-ternak-subur": {
    title: "Rekap Mixing PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ternak. Kepala shift ingin melihat total dan rata-rata per mixer dan per shift dalam satu tabel ringkas.",
  },
  "plastik-sinar-jaya": {
    title: "Laporan Injeksi PT Sinar Jaya Plastik",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik. Supervisor ingin laporan cacat per mesin lengkap dengan grafik untuk rapat pagi.",
  },
  "roti-mentari-pagi": {
    title: "Rekap Oven CV Mentari Pagi",
    story: "CV Mentari Pagi memanggang roti untuk toko-toko sekitar. Kepala produksi ingin rekap per oven dan per produk yang bisa disaring per shift dengan sekali klik.",
  },
  "komponen-motor-presisi": {
    title: "Ringkasan Machining PT Presisi Motor",
    story: "PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin ringkasan per mesin CNC dan per shift untuk laporan mingguan.",
  },
  "farmasi-sehat-sentosa": {
    title: "Rekap Kemas PT Sehat Sentosa Farma",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC ingin rekap cacat per mesin kemas dan per produk, lengkap dengan grafiknya.",
  },
  "keramik-tanah-liat": {
    title: "Laporan Tungku CV Tanah Liat Indah",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Pemilik ingin laporan per tungku dan per produk yang tinggal di-Refresh tiap minggu.",
  },
  "kertas-lembar-nusantara": {
    title: "Rekap Mesin Potong PT Lembar Nusantara",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin rekap per mesin dan per shift yang bisa disaring per produk.",
  },
  "elektronik-cahaya-terang": {
    title: "Laporan Perakitan PT Cahaya Terang",
    story: "PT Cahaya Terang merakit lampu LED. Supervisor lini ingin laporan per mesin dan per produk dengan Slicer untuk memilih shift.",
  },
};

export const scenarios: PivotScenario[] = logScenarios.map((scenario) => {
  const text = STORIES[scenario.id];
  if (text === undefined) throw new Error(`Level 7 has no story for scenario ${scenario.id}`);
  return { ...scenario, ...text };
});
