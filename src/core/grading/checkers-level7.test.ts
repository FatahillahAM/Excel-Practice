import { describe, expect, it } from "vitest";
import type { Check, PivotSpec } from "../content/checks";
import type { ExamQuestion } from "../content/level-module";
import { runCheck, type CheckContext } from "./checkers";
import { findPivot } from "./pivot-checkers";
import { reasonText } from "./reasons";
import type { PivotTableReading, PivotWorkbookReading } from "./workbook-reading";

// The PivotTable checkers (6.4) on readings built by hand.

const SPEC: PivotSpec = { rows: ["Produk"], columns: [], filters: [], values: [{ field: "Jumlah", aggregation: "sum" }] };
const CROSS: PivotSpec = { rows: ["Mesin"], columns: ["Shift"], filters: ["Produk"], values: [{ field: "Jumlah", aggregation: "sum" }] };

const table = (patch: Partial<PivotTableReading> = {}): PivotTableReading => ({
  name: "PivotTable1",
  sheet: "Data",
  ref: "H3:I6",
  rows: ["Produk"],
  columns: [],
  filters: [],
  values: [{ field: "Jumlah", aggregation: "sum" }],
  cells: [
    { row: "Teh", column: null, data: 0, value: 120 },
    { row: "Kopi", column: null, data: 0, value: 80.5 },
  ],
  ...patch,
});
const pivots = (patch: Partial<PivotWorkbookReading> = {}): CheckContext => ({ tables: [], pivots: { tables: [table()], charts: [], slicers: [], ...patch } });
const question = (check: Check): ExamQuestion => ({
  number: 1,
  prompt: "Buat PivotTable.",
  points: 100,
  sheet: "Data",
  range: "H3",
  checks: [check],
  key: {},
  hints: ["Petunjuk."],
  tip: { id: "tip", title: "Tip", body: "Isi.", shortcuts: [] },
});
const run = (check: Check, context: CheckContext) => {
  const outcome = runCheck(check, question(check), [{ ref: "H3", reading: undefined }], context);
  return outcome.ok ? null : reasonText(outcome.reason);
};

describe("pivot_present", () => {
  const check: Check = { name: "pivot_present", pivot: SPEC };

  it("passes the PivotTable wherever it is (another sheet, another cell), names compared without case", () => {
    expect(run(check, pivots())).toBeNull();
    expect(run(check, pivots({ tables: [table({ sheet: "Sheet2", ref: "A3:B6", rows: [" produk "] })] }))).toBeNull();
  });

  it("without any PivotTable: no_pivot, naming the cell the prompt asked for", () => {
    expect(run(check, { tables: [] })).toBe("Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel H3.");
  });

  it("names the field in the wrong area: Jumlah ada di Rows, seharusnya di Values", () => {
    expect(run(check, pivots({ tables: [table({ rows: ["Produk", "Jumlah"], values: [] })] }))).toBe("Jumlah ada di Rows, seharusnya di Values.");
    expect(run(check, pivots({ tables: [table({ rows: [], columns: ["Produk"] })] }))).toBe("Produk ada di Columns, seharusnya di Rows.");
  });

  it("names a field that is in no area, a field not asked for, and the aggregation", () => {
    expect(run(check, pivots({ tables: [table({ rows: [] })] }))).toBe("Field Produk belum dipakai di PivotTable; seharusnya ada di Rows.");
    expect(run(check, pivots({ tables: [table({ columns: ["Shift"] })] }))).toBe("Ada field Shift di Columns yang tidak diminta soal; keluarkan dari PivotTable.");
    expect(run(check, pivots({ tables: [table({ values: [{ field: "Jumlah", aggregation: "count" }] })] }))).toBe(
      "Jumlah di Values masih dihitung dengan Count, seharusnya Sum. Ubah lewat Value Field Settings.",
    );
    expect(run(check, pivots({ tables: [table({ values: [{ field: "Jumlah", aggregation: "sum" }, { field: "Cacat", aggregation: "sum" }] })] }))).toBe(
      "Ada field Cacat di Values yang tidak diminta soal; keluarkan dari PivotTable.",
    );
  });

  it("checks only the declared areas", () => {
    const rowsOnly: Check = { name: "pivot_present", pivot: CROSS, areas: ["rows", "columns"] };
    expect(run(rowsOnly, pivots({ tables: [table({ rows: ["Mesin"], columns: ["Shift"], values: [{ field: "Jumlah", aggregation: "count" }] })] }))).toBeNull();
    expect(run({ ...rowsOnly, areas: ["values"] }, pivots({ tables: [table({ rows: ["Mesin"], columns: ["Shift"], values: [{ field: "Jumlah", aggregation: "count" }] })] }))).toMatch(/masih dihitung dengan Count/);
  });
});

describe("findPivot", () => {
  it("picks the PivotTable that matches the question's fields best, the first on a tie", () => {
    const other = table({ name: "PivotTable2", rows: ["Mesin"], values: [{ field: "Cacat", aggregation: "sum" }] });
    const mine = table({ name: "PivotTable3" });
    expect(findPivot([other, mine], SPEC)?.name).toBe("PivotTable3");
    expect(findPivot([mine, table({ name: "PivotTable4" })], SPEC)?.name).toBe("PivotTable3");
    expect(findPivot([], SPEC)).toBeNull();
    const draft = table({ name: "Draft", columns: ["Shift"], values: [{ field: "Jumlah", aggregation: "sum" }, { field: "Cacat", aggregation: "sum" }] });
    expect(findPivot([draft, mine], SPEC)?.name).toBe("PivotTable3");
  });
});

describe("pivot_values", () => {
  const check: Check = { name: "pivot_values", pivot: SPEC, tolerance: 1e-9, expected: [{ row: "Kopi", value: 80.5 }, { row: "Teh", value: 120 }] };

  it("matches per label in any order, within the tolerance, labels without case", () => {
    expect(run(check, pivots())).toBeNull();
    expect(run(check, pivots({ tables: [table({ cells: [{ row: "TEH", column: null, data: 0, value: 120.00000000001 }, { row: "kopi", column: null, data: 0, value: 80.5 }] })] }))).toBeNull();
  });

  it("names the label whose value is wrong (not refreshed), missing, or should not be there; never the value", () => {
    expect(run(check, pivots({ tables: [table({ cells: [{ row: "Teh", column: null, data: 0, value: 100 }, { row: "Kopi", column: null, data: 0, value: 80.5 }] })] }))).toBe(
      "Nilai PivotTable untuk Teh belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.",
    );
    expect(run(check, pivots({ tables: [table({ cells: [{ row: "Teh", column: null, data: 0, value: 120 }] })] }))).toBe(
      "Ada item Produk yang belum muncul di PivotTable. Cek range sumber, filter, dan Slicer-nya, lalu Refresh.",
    );
    expect(run(check, pivots({ tables: [table({ cells: [...table().cells, { row: "Susu", column: null, data: 0, value: 5 }] })] }))).toBe(
      "Ada label Susu di PivotTable yang seharusnya tidak muncul. Cek filter atau Slicer-nya, lalu Refresh.",
    );
    expect(run(check, pivots({ tables: [table({ cells: [{ row: "Teh", column: null, data: 0, value: "120" }, { row: "Kopi", column: null, data: 0, value: 80.5 }] })] }))).toMatch(/untuk Teh belum sesuai/);
  });

  it("puts a learner's label in the reason as typed, `$&` included", () => {
    expect(run(check, pivots({ tables: [table({ cells: [{ row: "Teh", column: null, data: 0, value: 120 }, { row: "Kopi", column: null, data: 0, value: 80.5 }, { row: "A$&B", column: null, data: 0, value: 1 }] })] }))).toBe(
      "Ada label A$&B di PivotTable yang seharusnya tidak muncul. Cek filter atau Slicer-nya, lalu Refresh.",
    );
  });

  it("cannot match cells of another layout", () => {
    expect(run(check, pivots({ tables: [table({ rows: ["Mesin"] })] }))).toBe("Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.");
    expect(run(check, pivots({ tables: [table({ values: [{ field: "Jumlah", aggregation: "count" }] })] }))).toMatch(/belum bisa dicocokkan/);
  });

  it("matches column labels and several data fields by their declared index", () => {
    const two: PivotSpec = { rows: ["Mesin"], columns: [], filters: [], values: [{ field: "Kode", aggregation: "count" }, { field: "Cacat", aggregation: "average" }] };
    const reading = table({
      rows: ["Mesin"],
      // Excel's order of the data fields differs from the question's: matched by field and aggregation.
      values: [{ field: "Cacat", aggregation: "average" }, { field: "Kode", aggregation: "count" }],
      cells: [
        { row: "M1", column: null, data: 0, value: 12.5 },
        { row: "M1", column: null, data: 1, value: 2 },
      ],
    });
    const values: Check = { name: "pivot_values", pivot: two, tolerance: 1e-9, expected: [{ row: "M1", data: 0, value: 2 }, { row: "M1", data: 1, value: 12.5 }] };
    expect(run(values, pivots({ tables: [reading] }))).toBeNull();
    const cross: Check = { name: "pivot_values", pivot: CROSS, tolerance: 1e-9, expected: [{ row: "M1", column: "Pagi", value: 10 }] };
    const crossTable = table({ rows: ["Mesin"], columns: ["Shift"], filters: [{ field: "Produk", selected: ["Teh"] }], cells: [{ row: "M1", column: "Pagi", data: 0, value: 10 }, { row: "M1", column: "Siang", data: 0, value: null }] });
    expect(run(cross, pivots({ tables: [crossTable] }))).toBeNull();
    expect(run({ ...cross, expected: [{ row: "M1", column: "Siang", value: 10 }] } as Check, pivots({ tables: [crossTable] }))).toBe("Nilai PivotTable untuk M1 / Siang belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.");
  });
});

describe("pivot_filter", () => {
  const filter: Check = { name: "pivot_filter", pivot: CROSS, field: "Produk", item: "Teh", via: "filter" };
  const cross = (selected: string[] | null) => table({ rows: ["Mesin"], columns: ["Shift"], filters: [{ field: "Produk", selected }] });

  it("via Filters: exactly the item; (All), another item, several items or no such filter fail", () => {
    expect(run(filter, pivots({ tables: [cross(["teh"])] }))).toBeNull();
    expect(run(filter, pivots({ tables: [cross(null)] }))).toBe("Filter Produk di PivotTable masih (All); pilih item sesuai sel patokan.");
    expect(run(filter, pivots({ tables: [cross(["Kopi"])] }))).toBe("Item yang dipilih di Filter Produk belum sama dengan sel patokan.");
    expect(run(filter, pivots({ tables: [cross(["Teh", "Kopi"])] }))).toMatch(/belum sama dengan sel patokan/);
    expect(run(filter, pivots({ tables: [table({ rows: ["Mesin"], columns: ["Shift"] })] }))).toBe("Field Produk belum ada di area Filters PivotTable.");
  });

  it("via a Slicer: linked to this PivotTable, exactly the item selected", () => {
    const slicer: Check = { name: "pivot_filter", pivot: SPEC, field: "Shift", item: "Pagi", via: "slicer" };
    const linked = { field: "Shift", pivots: [{ sheet: "Data", name: "PivotTable1" }], selected: ["Pagi"] };
    expect(run(slicer, pivots({ slicers: [linked] }))).toBeNull();
    expect(run(slicer, pivots({ slicers: [{ ...linked, selected: ["Pagi", "Siang"] }] }))).toBe("Item yang dipilih di Slicer Shift belum sama dengan sel patokan; pilih satu item itu saja.");
    expect(run(slicer, pivots({ slicers: [{ ...linked, pivots: [{ sheet: "Data", name: "PivotTable9" }] }] }))).toBe(
      "Belum ada Slicer Shift yang tersambung ke PivotTable. Klik PivotTable → PivotTable Analyze → Insert Slicer.",
    );
  });
});

describe("pivotchart_present and slicer_present", () => {
  const chart: Check = { name: "pivotchart_present", pivot: SPEC, chart: "clustered_column" };
  it("wants a chart of this PivotTable of the asked type", () => {
    expect(run(chart, pivots({ charts: [{ sheet: "Data", pivot: "PivotTable1", type: "column", grouping: "clustered" }] }))).toBeNull();
    expect(run(chart, pivots({ charts: [{ sheet: null, pivot: "pivottable1", type: "column", grouping: null }] }))).toBeNull();
    expect(run(chart, pivots({ charts: [{ sheet: "Data", pivot: "PivotTable1", type: "column", grouping: "stacked" }] }))).toBe("PivotChart sudah ada, tapi jenisnya belum Clustered Column.");
    expect(run(chart, pivots({ charts: [{ sheet: "Data", pivot: "PivotTable1", type: "column3D", grouping: "clustered" }] }))).toBe("PivotChart sudah ada, tapi jenisnya belum Clustered Column.");
    expect(run({ ...chart, chart: "clustered_bar" } as Check, pivots({ charts: [{ sheet: "Data", pivot: "PivotTable1", type: "column", grouping: "clustered" }] }))).toBe("PivotChart sudah ada, tapi jenisnya belum Clustered Bar.");
    expect(run(chart, pivots({ charts: [{ sheet: "Sheet2", pivot: "PivotTable1", type: "column", grouping: "clustered" }] }))).toBe(
      "Belum ada PivotChart dari PivotTable ini. Klik PivotTable → PivotTable Analyze → PivotChart.",
    );
  });

  it("wants a Slicer of the field linked to this PivotTable (its selection is not checked)", () => {
    const slicer: Check = { name: "slicer_present", pivot: SPEC, field: "Shift" };
    expect(run(slicer, pivots({ slicers: [{ field: "shift", pivots: [{ sheet: null, name: "PivotTable1" }], selected: [] }] }))).toBeNull();
    expect(run(slicer, pivots({ slicers: [{ field: "Mesin", pivots: [{ sheet: "Data", name: "PivotTable1" }], selected: [] }] }))).toMatch(/^Belum ada Slicer Shift/);
  });
});
