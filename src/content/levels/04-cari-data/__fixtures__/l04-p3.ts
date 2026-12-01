import { P3_TIPS, practice3 } from "../practice-3";
import { RIGHT, fixtureToken, itemFixture, wrong, type Cells, type ExpectedGrade } from "./item-fixture";

/**
 * Test only: the code-built golden fixtures of L04-P3 (XLOOKUP if_not_found,
 * copied right). Seed 7, `mesin-press-sentosa`: 8 parts (Data A1:E9), checked
 * codes H2:H6 (PS-517 in H6 is not in the master); answers I2:L6.
 */

export const FIXTURE = itemFixture(practice3, fixtureToken("L04-P3 golden fixture token 0001"));
export const TIPS_IN_ORDER = [P3_TIPS.notFound, P3_TIPS.zero, P3_TIPS.mixedRef];

export const VARIANTS = ["blank", "correct", "two-formulas", "no-if-not-found", "text-zero", "unlocked", "unlocked-two-formulas"] as const;
export type Variant = (typeof VARIANTS)[number];

function correct(): Cells {
  return {
    ...FIXTURE.filled(1, 0, '_xlfn.XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9,"Tidak ada")'),
    ...FIXTURE.filled(2, 1, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9,0)"),
    ...FIXTURE.filled(3, 2, '_xlfn.XLOOKUP($H2,$A$2:$A$9,C$2:C$9,"Tidak ada")'),
  };
}

export async function buildFixture(variant: Variant): Promise<Uint8Array> {
  const key3 = FIXTURE.keyOf(3);
  const column = (letter: string) => Object.fromEntries(Object.entries(key3).filter(([ref]) => ref.startsWith(letter)));
  switch (variant) {
    case "blank":
      return FIXTURE.build({});
    case "correct":
      return FIXTURE.build(correct());
    case "two-formulas":
      // One formula per column instead of one copied right: the same values, the code cell still used.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.perCell(3, (row) => `_xlfn.XLOOKUP($H${row},$A$2:$A$9,$C$2:$C$9,"Tidak ada")`, column("K")),
        ...Object.fromEntries(
          Object.entries(FIXTURE.perCell(3, (row) => `_xlfn.XLOOKUP($H${row},$A$2:$A$9,$D$2:$D$9,"Tidak ada")`)).filter(([ref]) => ref.startsWith("L")),
        ),
      });
    case "no-if-not-found":
      // Without the fourth argument the missing code gives #N/A.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(1, 0, "_xlfn.XLOOKUP(H2,$A$2:$A$9,$B$2:$B$9)", { ...FIXTURE.keyOf(1), I6: { error: "#N/A" } }) });
    case "text-zero":
      // "0" as text instead of the number 0 for the missing code.
      return FIXTURE.build({ ...correct(), ...FIXTURE.filled(2, 1, '_xlfn.XLOOKUP(H2,$A$2:$A$9,$E$2:$E$9,"0")', { ...FIXTURE.keyOf(2), J6: "0" }) });
    case "unlocked-two-formulas":
      // Right values, but H2 without $ in K: the mixed reference P3 Q3 teaches is required, so it fails.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.perCell(3, (row) => `_xlfn.XLOOKUP(H${row},$A$2:$A$9,$C$2:$C$9,"Tidak ada")`, column("K")),
        ...Object.fromEntries(
          Object.entries(FIXTURE.perCell(3, (row) => `_xlfn.XLOOKUP($H${row},$A$2:$A$9,$D$2:$D$9,"Tidak ada")`)).filter(([ref]) => ref.startsWith("L")),
        ),
      });
    case "unlocked":
      // H2 without $: copied right, L looks up the Nama Part answers in I, which are no codes.
      return FIXTURE.build({
        ...correct(),
        ...FIXTURE.filled(3, 2, '_xlfn.XLOOKUP(H2,$A$2:$A$9,C$2:C$9,"Tidak ada")', { ...key3, L2: "Tidak ada", L3: "Tidak ada", L4: "Tidak ada", L5: "Tidak ada" }),
      });
  }
}

const ALL_RIGHT = [RIGHT, RIGHT, RIGHT];

export const EXPECTED: Readonly<Record<Variant, ExpectedGrade>> = {
  blank: { score: 0, correctCount: 0, questions: ["I2", "J2", "K2"].map((ref) => wrong(`Sel ${ref} masih kosong.`)) },
  correct: { score: 100, correctCount: 3, questions: ALL_RIGHT },
  "two-formulas": { score: 100, correctCount: 3, questions: ALL_RIGHT },
  "no-if-not-found": { score: 70, correctCount: 2, questions: [wrong("Rumus di I6 menghasilkan error."), RIGHT, RIGHT] },
  "text-zero": { score: 70, correctCount: 2, questions: [RIGHT, wrong("Hasil di J6 belum sesuai."), RIGHT] },
  "unlocked-two-formulas": { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Rumus di K2 belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.")] },
  unlocked: { score: 60, correctCount: 2, questions: [RIGHT, RIGHT, wrong("Hasil di L2 belum sesuai.")] },
};
