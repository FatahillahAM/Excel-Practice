/**
 * Indonesian reason templates (AD-3, Consistency Conventions › Copy): why one
 * cell of an answer is wrong, resolved into `QuestionResult.reasonText`. A
 * reason names the cell (and, for a missing function, the function), never the
 * key, the expected value or the expected reference (U2). Content text,
 * not a system message, so it lives here and not in `src/messages` (which
 * core does not import).
 */

export type ReasonKind =
  | "typed_value"
  | "array_formula"
  | "empty"
  | "hard_coded"
  | "missing_function"
  | "unknown_function"
  | "missing_any_function"
  | "wrong_reference"
  | "error_value"
  | "not_calculated"
  | "wrong_value"
  | "not_a_table"
  | "wrong_table_range"
  | "wrong_table_header"
  | "wrong_spill"
  | "leftover_value"
  | "no_query"
  | "missing_query_step"
  | "no_pivot"
  | "pivot_field_missing"
  | "pivot_field_area"
  | "pivot_extra_field"
  | "pivot_aggregation"
  | "pivot_values_layout"
  | "pivot_missing_label"
  | "pivot_extra_label"
  | "pivot_wrong_value"
  | "pivot_filter_missing"
  | "pivot_filter_all"
  | "pivot_filter_wrong"
  | "no_slicer"
  | "slicer_wrong_item"
  | "no_pivotchart"
  | "pivotchart_type"
  | "no_external_link"
  | "wrong_external_file"
  | "pivot_source_internal"
  | "pivot_source_query"
  | "pivot_source_wrong_file"
  | "query_wrong_source"
  | "no_chart"
  | "chart_type"
  | "chart_wrong_values"
  | "chart_wrong_categories"
  | "no_conditional_format"
  | "cf_wrong_rule"
  | "cf_wrong_value"
  | "cf_partial_range";

/**
 * Why a check failed: the kind and the first cell (A1, without the sheet) it
 * failed on; for the Table reasons, the range the Table must cover (the
 * prompt names it too).
 */
export interface Reason {
  kind: ReasonKind;
  ref: string;
  /** `missing_function` / `missing_any_function`: the declared function the formula does not call (`SUM`); `missing_query_step`: the M step (`Text.Trim`). */
  function?: string;
  /** Pivot reasons: the field (`Jumlah`) or, for the label reasons, the PivotTable label (`Filler A`). */
  field?: string;
  /** Pivot reasons: where it is now (`Rows`), or the aggregation it has (`Count`). */
  area?: string;
  /** Pivot reasons: where it should be (`Values`), the aggregation (`Sum`) or the chart type (`Clustered Column`). */
  expected?: string;
}

export const REASON_TEMPLATES: Readonly<Record<ReasonKind, string>> = {
  /** `formula_present`: a value (number or text) typed into the cell instead of a formula. */
  typed_value: "Sel {ref} berisi nilai yang diketik, bukan rumus.",
  /**
   * Any check where the cell would be `typed_value`, and `uses_reference` at the
   * anchor: the cell lies in an array formula over several cells (its values
   * were not typed, so `typed_value` would be a false accusation).
   */
  array_formula: "Sel {ref} berisi hasil rumus array; tulis satu rumus biasa lalu salin ke sel lainnya.",
  /** Any check: the cell has neither a formula nor a value. */
  empty: "Sel {ref} masih kosong.",
  /** `not_hard_coded`: the formula refers to no cell, range or structured reference (`=1159*1123.51`). */
  hard_coded: "Rumus di {ref} hanya berisi angka, tidak merujuk sel.",
  /** `uses_functions`: the formula does not call a declared function. */
  missing_function: "Rumus di {ref} tidak memakai fungsi {function}.",
  /**
   * Any check on a formula: it calls a function Excel does not recognize
   * (saved with the `_xludf.` prefix, shown as #NAME?); decides before the
   * other checks on that cell, so it is never reported as `missing_function`.
   */
  unknown_function: "Excel tidak mengenali nama fungsi di rumus {ref}, jadi hasilnya #NAME?. Cek ejaan nama fungsinya, atau pastikan fungsinya ada di Excel 2021.",
  /** `uses_any_function`: the formula calls none of the declared functions; `{function}` is them all ("IF atau IFS"). */
  missing_any_function: "Rumus di {ref} belum memakai {function}.",
  /** `uses_reference`: the formula lacks the declared reference (shifted for this cell); never names it. */
  wrong_reference: "Rumus di {ref} belum memakai referensi sel yang diminta, jadi hasilnya bisa salah saat disalin.",
  /** `value_equals_key`: the formula's value is an error (`#DIV/0!`); never names the code. */
  error_value: "Rumus di {ref} menghasilkan error.",
  /** `value_equals_key`: a formula without a cached value (saved without calculating). */
  not_calculated: "Rumus di {ref} belum dihitung oleh Excel.",
  /** `value_equals_key`: the cell's value is not the expected one. */
  wrong_value: "Hasil di {ref} belum sesuai.",
  /** `is_table`: no Excel Table on the sheet overlaps the data (formatting or a plain AutoFilter is not one). */
  not_a_table: "Data di {ref} belum dijadikan Excel Table.",
  /** `is_table`: a Table overlaps the data but its range is not exactly the data (rows left out, or extra columns or rows). */
  wrong_table_range: "Range Excel Table belum sama dengan data di {ref}: judul kolom dan semua baris data harus masuk, tanpa kolom atau baris tambahan.",
  /** `is_table`: the Table's header row is off, or its column names are not the data's headers. */
  wrong_table_header: "Excel Table di {ref} belum memakai baris judul data sebagai header.",
  /** `spills`: the top-left cell's formula does not spill over exactly the answer range; never names the expected size. */
  wrong_spill: "Hasil rumus di {ref} belum mengisi daftar yang diminta: jumlah baris atau kolom hasilnya berbeda.",
  /** `values_equal_key`: a cell that must be empty (a row Remove Duplicates removes) still holds something. */
  leftover_value: "Sel {ref} seharusnya kosong: masih ada baris dobel yang belum terhapus.",
  /** `uses_query_steps`: the workbook has no Power Query (or its queries cannot be read); never names a step. */
  no_query: "Hasil di {ref} belum dari Power Query: file ini belum punya query. Buat lewat Data → From Table/Range, lalu muat hasilnya dengan Close & Load To.",
  /** `uses_query_steps`: the query does not call a declared M step; `{function}` is the step (`Text.Trim`). */
  missing_query_step: "Query Power Query untuk hasil di {ref} belum punya langkah {function}.",
  /** Pivot checks: the workbook has no PivotTable at all. */
  no_pivot: "Belum ada PivotTable di file ini. Buat lewat Insert → PivotTable → Existing Worksheet, mulai di sel {ref}.",
  /** `pivot_present`: a requested field is in no area of the PivotTable. */
  pivot_field_missing: "Field {field} belum dipakai di PivotTable; seharusnya ada di {expected}.",
  /** `pivot_present`: a requested field is in another area ("Jumlah ada di Rows, seharusnya di Values"). */
  pivot_field_area: "{field} ada di {area}, seharusnya di {expected}.",
  /** `pivot_present`: a field the question does not ask for is in an area. */
  pivot_extra_field: "Ada field {field} di {area} yang tidak diminta soal; keluarkan dari PivotTable.",
  /** `pivot_present`: a Values field summarizes with another function. */
  pivot_aggregation: "{field} di Values masih dihitung dengan {area}, seharusnya {expected}. Ubah lewat Value Field Settings.",
  /** `pivot_values`: the PivotTable's fields are not the question's, so its cells cannot be matched. */
  pivot_values_layout: "Nilai PivotTable belum bisa dicocokkan karena susunan field-nya (Rows, Columns, Values) belum sesuai soal.",
  /** `pivot_values`: an expected label is not in the PivotTable; never names the value. */
  pivot_missing_label: "Ada item {field} yang belum muncul di PivotTable. Cek range sumber, filter, dan Slicer-nya, lalu Refresh.",
  /** `pivot_values`: the PivotTable shows a label that should not be there (another item, or an unfiltered one). */
  pivot_extra_label: "Ada label {field} di PivotTable yang seharusnya tidak muncul. Cek filter atau Slicer-nya, lalu Refresh.",
  /** `pivot_values`: the value for a label differs (wrong source range, or not refreshed after the data changed); never names it. */
  pivot_wrong_value: "Nilai PivotTable untuk {field} belum sesuai. Pastikan range sumbernya benar dan PivotTable sudah di-Refresh.",
  /** `pivot_filter` (via Filters): the field is not in the Filters area. */
  pivot_filter_missing: "Field {field} belum ada di area Filters PivotTable.",
  /** `pivot_filter` (via Filters): the filter still shows every item. */
  pivot_filter_all: "Filter {field} di PivotTable masih (All); pilih item sesuai sel patokan.",
  /** `pivot_filter` (via Filters): another item (or several) is selected. */
  pivot_filter_wrong: "Item yang dipilih di Filter {field} belum sama dengan sel patokan.",
  /** `slicer_present`, `pivot_filter` (via Slicer): no Slicer of the field filters this PivotTable. */
  no_slicer: "Belum ada Slicer {field} yang tersambung ke PivotTable. Klik PivotTable → PivotTable Analyze → Insert Slicer.",
  /** `pivot_filter` (via Slicer): the Slicer's selection is not exactly the parameter item. */
  slicer_wrong_item: "Item yang dipilih di Slicer {field} belum sama dengan sel patokan; pilih satu item itu saja.",
  /** `pivotchart_present`: no chart is made from this PivotTable. */
  no_pivotchart: "Belum ada PivotChart dari PivotTable ini. Klik PivotTable → PivotTable Analyze → PivotChart.",
  /** `pivotchart_present`: the PivotChart has another type. */
  pivotchart_type: "PivotChart sudah ada, tapi jenisnya belum {expected}.",
  /** `external_link`: the formula refers to no other workbook (only this file's cells, e.g. a copy of the data kept here). */
  no_external_link: "Rumus di {ref} belum merujuk file lain. Data sumbernya harus diambil dari file {expected}, bukan dari sheet di file ini.",
  /** `external_link`: the formula refers to another workbook, but not to the one the prompt names. */
  wrong_external_file: "Rumus di {ref} sudah merujuk file lain, tapi file yang dirujuk bukan {expected}.",
  /** `pivot_source_external`: the PivotTable's source is a range of this workbook (or not a file). */
  pivot_source_internal: "PivotTable belum bersumber dari file lain. Buat lewat Insert → PivotTable → From External Data Source, lalu pilih file {expected}.",
  /** `pivot_source_external`: the PivotTable reads a Power Query query of this workbook, not the file. */
  pivot_source_query: "PivotTable dibuat dari query Power Query di file ini. Seharusnya langsung dari file {expected}: Insert → PivotTable → From External Data Source → Choose Connection → Browse for More.",
  /** `pivot_source_external`: the PivotTable reads another workbook, but not the one the prompt names. */
  pivot_source_wrong_file: "PivotTable sudah bersumber dari file lain, tapi file-nya bukan {expected}.",
  /** `query_source_file`: there is a query, but none reads the named file. */
  query_wrong_source: "Query Power Query untuk hasil di {ref} belum membaca file {expected}. Buat lewat Data → Get Data → From File → From Workbook.",
  /** `chart_present`: no chart (other than PivotCharts) on any sheet. */
  no_chart: "Belum ada grafik di file ini untuk data mulai {ref}. Blok datanya, lalu Insert → Charts.",
  /** `chart_present`: charts exist, none of the asked type; `{expected}` is the type (`Line`). */
  chart_type: "Sudah ada grafik, tapi belum ada grafik {expected} untuk data mulai {ref}.",
  /** `chart_present`: a chart of the type exists, no series of it takes its values from the asked range; never names the range. */
  chart_wrong_values: "Grafik {expected} sudah ada, tapi nilai seri-nya belum diambil dari range yang diminta soal (mulai {ref}). Cek lewat klik kanan grafik → Select Data.",
  /** `chart_present`: the values are right, the category (axis label) range is not. */
  chart_wrong_categories: "Nilai grafik {expected} (mulai {ref}) sudah benar, tapi label sumbunya belum dari range yang diminta soal. Cek lewat Select Data → Horizontal (Category) Axis Labels → Edit.",
  /** `conditional_format`: no rule of the sheet touches the range; `{ref}` is its first cell. */
  no_conditional_format: "Belum ada Conditional Formatting di range yang diminta soal (mulai {ref}). Blok range-nya, lalu Home → Conditional Formatting.",
  /** `conditional_format`: rules touch the range, none of the asked kind; `{expected}` names it (`Highlight Cells Rules → Less Than`). */
  cf_wrong_rule: "Conditional Formatting di range mulai {ref} belum memakai aturan {expected}.",
  /** `conditional_format`: the asked operator is there, with another number; never names the number. */
  cf_wrong_value: "Aturan {expected} di range mulai {ref} sudah ada, tapi angka batasnya belum sesuai soal.",
  /** `conditional_format`: the asked rule covers only part of the range. */
  cf_partial_range: "Aturan {expected} belum mencakup semua sel range mulai {ref}: blok dari baris pertama sampai baris data terakhir, lalu buat aturannya lagi atau ubah Applies to di Manage Rules.",
};

/** The reason's Indonesian text: `{ref}` and `{function}` filled in. */
export function reasonText(reason: Reason): string {
  const template = REASON_TEMPLATES[reason.kind];
  if (template.includes("{function}") && (reason.function === undefined || reason.function === "")) {
    throw new Error(`Reason ${reason.kind} needs a function name`);
  }
  for (const part of ["field", "area", "expected"] as const) {
    if (template.includes(`{${part}}`) && (reason[part] === undefined || reason[part] === "")) throw new Error(`Reason ${reason.kind} needs ${part}`);
  }
  return template
    // Replacer functions: a learner's label may hold `$&` or `$1`, which a string replacement would expand.
    .replace("{ref}", () => reason.ref)
    .replace("{function}", () => reason.function ?? "")
    .replace("{field}", () => reason.field ?? "")
    .replace("{area}", () => reason.area ?? "")
    .replace("{expected}", () => reason.expected ?? "");
}
