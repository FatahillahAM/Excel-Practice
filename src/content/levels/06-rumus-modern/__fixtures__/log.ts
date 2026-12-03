import type { GeneratedExam } from "@/core/content/level-module";
import { columnOf } from "./content-checks";

/**
 * Test only: the batch log of a generated exam read back from its Data cells,
 * and Excel's dynamic array results written out again independently of
 * `parts.ts`, so the item tests recompute every key from the sheet.
 */

export interface Row {
  code: string;
  machine: string;
  product: string;
  shift: string;
  qty: number;
  rejects: number;
}

export function logOf(exam: GeneratedExam): Row[] {
  const [codes, machines, products, shifts, qty, rejects] = ["A", "B", "C", "D", "E", "F"].map((column) => columnOf(exam, column));
  return codes.map((code, i) => ({
    code: code as string,
    machine: machines[i] as string,
    product: products[i] as string,
    shift: shifts[i] as string,
    qty: qty[i] as number,
    rejects: rejects[i] as number,
  }));
}

/** A Data cell (the criteria cells). */
export const cell = (exam: GeneratedExam, ref: string) => exam.cells.Data[ref];

/** First appearances, case-insensitive. */
export const unique = (values: readonly string[]) => values.filter((value, i) => values.findIndex((other) => other.toLowerCase() === value.toLowerCase()) === i);

/** A to Z as Excel sorts these names (upper-cased character order). */
export const sorted = (values: readonly string[]) => [...values].sort((a, b) => (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0));

/** The key values of a question in range order (row by row). */
export const keyValues = (exam: GeneratedExam, number: number) => Object.values(exam.questions[number - 1].key);
