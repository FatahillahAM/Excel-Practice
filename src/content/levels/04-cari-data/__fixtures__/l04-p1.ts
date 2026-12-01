import type { FixtureValue } from "@/adapters/workbook/__fixtures__/formula-cells";
import { DATA_SHEET } from "@/core/content/level-module";
import { approximateIndex } from "../parts";
import { P1_TIPS, practice1 } from "../practice-1";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L04-P1 (VLOOKUP exact). Seed 7,
 * `mesin-press-sentosa`: 8 parts (Data A1:E9), requested codes H2:H7;
 * answers I2:K7. I2 = Kontaktor 25A.
 */

export const FIXTURE = itemFixture(practice1, fixtureToken("L04-P1 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P1_TIPS.vlookup, P1_TIPS.exact, P1_TIPS.lockTable];

export const VARIANTS = ["blank", "correct", "zero", "approximate", "typed-code", "hard-coded", "wrong-function"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,2,FALSE)"),
    ...FIXTURE.filled(2, 1, "VLOOKUP(H2,$A$2:$E$9,3,FALSE)"),
    ...FIXTURE.filled(3, 2, "VLOOKUP(H2,$A$2:$E$9,5,FALSE)"),
  };
}

/** The names an approximate VLOOKUP (no `FALSE`) gives on the unsorted codes, `#N/A` where it lands on no row. */
function approximateNames(): Record<string, FixtureValue> {
  const data = FIXTURE.cells()[DATA_SHEET];
  const codes = Array.from({ length: 8 }, (_, i) => String(data[`A${i + 2}`]));
  return Object.fromEntries(
    Object.keys(FIXTURE.keyOf(1)).map((ref) => {
      const row = approximateIndex(codes, String(data[`H${ref.slice(1)}`]));
      return [ref, row < 0 ? { error: "#N/A" } : String(data[`B${row + 2}`])];
    }),
  );
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "zero":
      // 0 for FALSE, the code column locked: the same exact match.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "VLOOKUP($H2,$A$2:$E$9,2,0)") });
    case "approximate":
      // Without FALSE, VLOOKUP searches the unsorted codes as if sorted: I2 is another part's name.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "VLOOKUP(H2,$A$2:$E$9,2)", approximateNames()) });
    case "typed-code":
      // The code typed into K2's formula: the right price for K2, but not the row's code cell.
      return FIXTURE.build({ ...correct(), ...FIXTURE.perCell(3, (row) => (row === 2 ? 'VLOOKUP("PS-428",$A$2:$E$9,5,FALSE)' : `VLOOKUP(H${row},$A$2:$E$9,5,FALSE)`)) });
    case "hard-coded":
      // The price typed as a formula in K2: a number, no cell.
      return FIXTURE.build({ ...correct(), ...FIXTURE.perCell(3, (row) => (row === 2 ? "1128500" : `VLOOKUP(H${row},$A$2:$E$9,5,FALSE)`)) });
    case "wrong-function":
      // XLOOKUP gives the same categories, but this practice asks for VLOOKUP.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$C$2:$C$9)") });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["I2", "J2", "K2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  zero: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  approximate: { score: 65, correctCount: 2, questions: [wrong("Hasil di I2 belum sesuai."), RIGHT, RIGHT] },
  "typed-code": { score: 65, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Rumus di K2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.")] },
  "hard-coded": { score: 65, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Rumus di K2 hanya berisi angka, tidak merujuk sel.")] },
  "wrong-function": { score: 70, correctCount: 2, questions: [RIGHT, wrong("Rumus di J2 tidak memakai fungsi VLOOKUP."), RIGHT] },
};
