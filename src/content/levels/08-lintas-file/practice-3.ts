import { DATA_SHEET, type ExamQuestion, type GeneratedExam, type LevelItem, type MateriCard } from "@/core/content/level-module";
import { createRandom, type Random } from "@/core/content/random";
import { TIPS, columnKey, drawLog, drawVaried, examOf, linkChecks, logCells, sourceFile, sourceRows, tipOf } from "./parts";
import type { LinkScenario } from "./scenarios";

/**
 * Level 8 · Practice 3 (`L08-P3`): looking up in the source file. Data
 * A1:F{n+1} is the batch log the learner moves to `sumber-l08-p3.xlsx`;
 * H2:H5 name four batches (codes are unique).
 *
 * | # | Points | Answer | Checks                                                           |
 * |---|--------|--------|------------------------------------------------------------------|
 * | 1 | 40     | I2:I5  | formula · `external_link` · `XLOOKUP` · value (Produk)            |
 * | 2 | 60     | J2:J5  | formula · `external_link` · `INDEX`, `MATCH` · value (Cacat)      |
 */

export const P3_FILE = sourceFile("p3");
export const P3_TIPS = [TIPS.xlookupLink, TIPS.indexMatchLink] as const;
const LOOKUPS = 4;

function generate(seed: number, scenario: LinkScenario): GeneratedExam {
  const random = createRandom(seed);
  return drawVaried(() => build(random, scenario));
}

function build(random: Random, scenario: LinkScenario): GeneratedExam | null {
  const rows = drawLog(random, scenario);
  const n = rows.length;
  const picked = random.shuffle([...rows]).slice(0, LOOKUPS);
  const last = LOOKUPS + 1;
  const data = {
    ...logCells(rows),
    H1: "Kode Batch",
    I1: "Produk",
    J1: "Cacat",
    ...Object.fromEntries(picked.map((row, i) => [`H${i + 2}`, row.code])),
  };

  const questions: ExamQuestion[] = [
    {
      number: 1,
      prompt: `Di I2:I${last}, cari "Produk" tiap kode batch di H2:H${last} dengan XLOOKUP ke file ${P3_FILE} (Kode Batch di kolom A, Produk di kolom C). ${sourceRows(P3_FILE, n)}`,
      points: 40,
      sheet: DATA_SHEET,
      range: `I2:I${last}`,
      checks: linkChecks(P3_FILE, "XLOOKUP"),
      key: columnKey("I", 2, picked.map((row) => row.product)),
      hints: ["`lookup_value` adalah `H2` di file ini; `lookup_array` dan `return_array` diambil dari file sumber.", "Kunci kedua range file sumber dengan `$` sebelum menyalin rumus ke bawah."],
      tip: tipOf(TIPS.xlookupLink),
    },
    {
      number: 2,
      prompt: `Di J2:J${last}, ambil "Cacat" tiap kode batch di H2:H${last} dengan INDEX dan MATCH ke file ${P3_FILE} (Kode Batch di kolom A, Cacat di kolom F). ${sourceRows(P3_FILE, n)}`,
      points: 60,
      sheet: DATA_SHEET,
      range: `J2:J${last}`,
      checks: linkChecks(P3_FILE, "INDEX", "MATCH"),
      key: columnKey("J", 2, picked.map((row) => row.rejects)),
      hints: ["`MATCH(H2, kolom kode file sumber, 0)` memberi posisi barisnya; `INDEX` mengambil kolom Cacat di posisi itu.", "Range `INDEX` dan `MATCH` harus mulai di baris yang sama, misalnya keduanya dari baris 2."],
      tip: tipOf(TIPS.indexMatchLink),
    },
  ];

  return examOf("Level 8 · Practice 3", scenario, P3_FILE, n, data, questions);
}

/** The Materi of L08-P3: the steps on another pair of files (a staff list). */
export const P3_MATERI: readonly MateriCard[] = [
  {
    id: "l08-p3-xlookup",
    lessonId: "rumus-lintas-file",
    title: "`XLOOKUP` ke file lain",
    concept: "`XLOOKUP` mencari kode di kolom file sumber dan mengembalikan isi kolom lain di baris yang sama. Hasilnya tetap bisa dihitung walau file sumbernya tertutup.",
    example: { formula: "=XLOOKUP(A2,[karyawan.xlsx]Data!$A$2:$A$80,[karyawan.xlsx]Data!$C$2:$C$80)", note: "nama bagian karyawan dengan NIK di `A2`." },
    steps: ["Ketik `=XLOOKUP(A2,`.", "Pindah ke file sumber, blok kolom kode, tekan [[F4]], ketik koma.", "Blok kolom hasil, tekan [[F4]], tutup kurung, Enter."],
    shortcuts: ["F4"],
  },
  {
    id: "l08-p3-index-match",
    lessonId: "rumus-lintas-file",
    title: "`INDEX` dan `MATCH` ke file lain",
    concept: "`MATCH` mencari posisi kode di file sumber, `INDEX` mengambil isi kolom lain di posisi itu. Cara ini juga jalan di Excel versi lama.",
    example: { formula: "=INDEX([karyawan.xlsx]Data!$D$2:$D$80,MATCH(A2,[karyawan.xlsx]Data!$A$2:$A$80,0))", note: "shift karyawan dengan NIK di `A2`." },
    steps: ["Tulis `MATCH` dulu dan cek hasilnya angka posisi.", "Bungkus dengan `INDEX` yang range-nya kolom hasil di file sumber."],
    shortcuts: [],
  },
];

export const practice3: LevelItem<LinkScenario> = {
  id: "L08-P3",
  kind: "practice",
  number: 3,
  materi: P3_MATERI,
  generate,
};
