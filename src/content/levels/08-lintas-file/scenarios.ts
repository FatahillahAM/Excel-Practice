import { modernScenarioSchema, scenarios as logScenarios, type ModernScenario } from "../06-rumus-modern/scenarios";

/**
 * The Level 8 scenario bank (AD-2, Decision 2026-12-03: built at build
 * time): the same plants and batch logs as Levels 6–7 (code, machine,
 * product, shift, quantity, rejects). Here the log is moved into its own
 * workbook (`sumber-l08-pN.xlsx`) and the report reads it from there. Each
 * scenario keeps Level 6's company, code prefix, machines, products and
 * ranges and gets its own title and story. All companies are fictional.
 */

export const linkScenarioSchema = modernScenarioSchema;
export type LinkScenario = ModernScenario;

const STORIES: Readonly<Record<string, { title: string; story: string }>> = {
  "minuman-segar-abadi": {
    title: "Laporan Gabungan PT Segar Abadi",
    story: "PT Segar Abadi mengisi minuman kemasan. Admin lini menyimpan log batch di file terpisah, dan supervisor ingin laporan yang mengambil angkanya langsung dari file itu.",
  },
  "garmen-benang-emas": {
    title: "Rekap Dua File CV Benang Emas",
    story: "CV Benang Emas menjahit seragam kerja. Log jahit dicatat di satu file, laporan untuk atasan dibuat di file lain yang tinggal mengambil angkanya.",
  },
  "pakan-ternak-subur": {
    title: "Laporan Mixing PT Pakan Subur",
    story: "PT Pakan Subur mencampur pakan ternak. Kepala shift ingin laporan yang membaca log mixer dari file sumber, supaya log tidak perlu disalin setiap hari.",
  },
  "plastik-sinar-jaya": {
    title: "Rekap Injeksi Lintas File PT Sinar Jaya Plastik",
    story: "PT Sinar Jaya Plastik mencetak wadah plastik. Operator mengisi log di file sumber, dan supervisor merangkumnya di file laporan tanpa menyalin data.",
  },
  "roti-mentari-pagi": {
    title: "Laporan Oven CV Mentari Pagi",
    story: "CV Mentari Pagi memanggang roti. Log oven disimpan di file sendiri; pemilik ingin file laporan yang selalu mengikuti isi log itu.",
  },
  "komponen-motor-presisi": {
    title: "Ringkasan Machining Lintas File PT Presisi Motor",
    story: "PT Presisi Motor membubut komponen sepeda motor. Engineer produksi ingin laporan mingguan yang mengambil data dari file log mesin CNC.",
  },
  "farmasi-sehat-sentosa": {
    title: "Rekap Kemas PT Sehat Sentosa Farma",
    story: "PT Sehat Sentosa Farma mengemas tablet dan sirup. Bagian QC memegang file log, sementara bagian PPIC membuat laporan dari file itu.",
  },
  "keramik-tanah-liat": {
    title: "Laporan Tungku CV Tanah Liat Indah",
    story: "CV Tanah Liat Indah membuat ubin dan genteng keramik. Log tungku dikirim sebagai file terpisah, dan pemilik ingin laporannya tersambung ke file itu.",
  },
  "kertas-lembar-nusantara": {
    title: "Rekap Mesin Potong PT Lembar Nusantara",
    story: "PT Lembar Nusantara memotong dan mengemas kertas. Bagian PPIC ingin satu file laporan yang membaca log dari file sumber di folder yang sama.",
  },
  "elektronik-cahaya-terang": {
    title: "Laporan Perakitan PT Cahaya Terang",
    story: "PT Cahaya Terang merakit lampu LED. Supervisor lini ingin laporan, PivotTable, dan query yang semuanya mengambil data dari file log terpisah.",
  },
};

export const scenarios: LinkScenario[] = logScenarios.map((scenario) => {
  const text = STORIES[scenario.id];
  if (text === undefined) throw new Error(`Level 8 has no story for scenario ${scenario.id}`);
  return { ...scenario, ...text };
});
