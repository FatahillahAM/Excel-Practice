/**
 * `WorkbookReading` (AD-4): what the WorkbookIO adapter (`src/adapters/workbook/read.ts`)
 * reads from a saved workbook, and the only view of a submission `grade()` gets
 * (AD-3). The adapter produces it; core never touches workbook bytes.
 */

export type CellType = "number" | "string" | "boolean" | "error" | "empty";

export interface CellReading {
  /** Normalized formula text (shared formulas expanded), or `null` for a value typed in or spilled into the cell. */
  formula: string | null;
  /**
   * Cached value; an error is its code (`#N/A`); `null` when the cell holds a
   * formula Excel has not calculated, or (with `type: "string"`) a formula's
   * text result saved with an empty cache (`t="str"`, `<v></v>`).
   */
  value: number | string | boolean | null;
  type: CellType;
  /**
   * `true` when the cell lies in the range of an array formula over more than
   * one cell (a Ctrl+Shift+Enter array or a spilled dynamic array): the anchor
   * holds the formula, the other cells only its values. Absent otherwise.
   */
  array?: true;
  /**
   * Only on the anchor (top-left cell) of such an array formula: the range its
   * values fill, A1 without `$` (`I2:I13`), as Excel saved it. A spilled
   * dynamic array's anchor carries the range of its last calculation.
   */
  arrayRef?: string;
}

/**
 * One Excel Table (ListObject) on a sheet (`xl/tables/tableN.xml`, linked from
 * the sheet's `<tableParts>`). Only its structure: no styling, no AutoFilter
 * state, no sort state.
 */
export interface TableReading {
  /** `displayName` (what formulas refer to: `Table1`), else `name`. */
  name: string;
  /** The Table's range, header row included and Total Row left out, A1 without `$` (`A1:G13`). */
  ref: string;
  /** Whether the Table has a Total Row below `ref` (`totalsRowCount` > 0). Absent in readings built by hand: none. */
  totalsRow?: boolean;
  /** Whether the Table has its header row on (`headerRowCount` ≠ 0). */
  headerRow: boolean;
  /** Column names in order (`tableColumn@name`): the header cells' text when the header row is on. */
  columns: string[];
}

/**
 * How a PivotTable's data field summarizes (`dataField@subtotal`, Value Field
 * Settings › Summarize value field by): Excel's own names, `sum` when absent.
 */
export type PivotSubtotal = "sum" | "count" | "average" | "max" | "min" | "product" | "countNums" | "stdDev" | "stdDevp" | "var" | "varp";

/** One field in a PivotTable's Values area. */
export interface PivotDataFieldReading {
  /** The source field's name (`cacheField@name`). */
  field: string;
  aggregation: PivotSubtotal;
}

/** One field in a PivotTable's Filters area (`pageField`). */
export interface PivotFilterReading {
  field: string;
  /** The items selected: one (`pageField@item`), several (the visible items of a multi-select), or `null` for (All). */
  selected: string[] | null;
}

/**
 * One value cell of a PivotTable, read from the sheet at the position the
 * PivotTable's row and column items give (Grand Totals and subtotals are left
 * out): its labels (from the PivotTable's items, not the sheet's text), the
 * data field it shows (index into `values`) and the value the sheet holds.
 */
export interface PivotCellReading {
  /** The row label (several row fields: their labels joined with " / "); `""` without row fields. */
  row: string;
  /** The column label (several column fields: joined with " / "); `null` without column fields. */
  column: string | null;
  /** Index into the PivotTable's `values`. */
  data: number;
  /** The sheet cell's value; `null` when the cell is empty (no data for that combination). */
  value: number | string | boolean | null;
}

/** One PivotTable (`xl/pivotTables/pivotTableN.xml`, linked from its sheet), with its cache's field names. */
export interface PivotTableReading {
  /** `pivotTableDefinition@name` (`PivotTable1`). */
  name: string;
  /** The sheet it is on. */
  sheet: string;
  /** Its body (`location@ref`), A1 without `$`; Filters sit above it. */
  ref: string;
  /** Field names per area, in order; the Values pseudo-field (several data fields) is left out. */
  rows: string[];
  columns: string[];
  filters: PivotFilterReading[];
  values: PivotDataFieldReading[];
  cells: PivotCellReading[];
  /**
   * Where its cache gets its data (Level 8): a range of this workbook
   * (`worksheet`), a range or a connection to another workbook (`external`,
   * with that workbook's file name), or anything else. Absent in readings
   * built by hand (tests): unknown, treated as not external.
   */
  source?: PivotSourceReading;
}

/**
 * A PivotTable cache's source (`pivotCacheDefinition/cacheSource`):
 * `worksheet` with `file` `null` is a range of the workbook itself; a
 * `worksheet` source that names another workbook (`[sumber.xlsx]Sumber!A1:F20`,
 * an external path relationship) and an `external` connection
 * (`connections.xml` `sourceFile` or OLE DB `Data Source`) carry that
 * workbook's file name only (basename: never a folder, which differs per PC).
 */
export interface PivotSourceReading {
  /** `query`: a Power Query connection of this workbook (`$Workbook$`), not the file itself. */
  kind: "worksheet" | "external" | "query" | "other";
  /** The source workbook's file name (`sumber-l08-p4.xlsx`), `null` when the source is not another file. */
  file: string | null;
}

/**
 * One external workbook the formulas refer to (`xl/externalLinks/externalLinkN.xml`),
 * in `workbook.xml` `externalReferences` order: formulas write it as `[index]`
 * (`=[1]Sumber!E2`). Only its file name is kept (the basename of the link's
 * target: the folder is the PC's own and is never graded) and the sheet names
 * it caches.
 */
export interface ExternalLinkReading {
  /** 1-based, as formulas write it (`[1]`). */
  index: number;
  /** The linked workbook's file name (`sumber-l08-p1.xlsx`), `null` when the link has no readable target. */
  file: string | null;
  sheets: string[];
}

/** One chart made from a PivotTable (`c:pivotSource`). */
export interface PivotChartReading {
  /** The PivotTable's sheet as the chart names it; `null` when it does not say. */
  sheet: string | null;
  /** The PivotTable's name. */
  pivot: string;
  /** The first plot's type: `column` or `bar` for a bar chart (`c:barDir`), `column3D`/`bar3D` for a 3-D one, else the element's name without `Chart` (`line`, `line3D`, `pie`, …). */
  type: string;
  /** `c:grouping` of that plot (`clustered`, `stacked`, …), `null` when absent. */
  grouping: string | null;
}

/** One Slicer cache (`xl/slicerCaches/slicerCacheN.xml`) of a PivotTable field. */
export interface SlicerReading {
  /** The source field's name (`sourceName`). */
  field: string;
  /** The PivotTables it filters (sheet resolved from `tabId`; `null` when unknown). */
  pivots: { sheet: string | null; name: string }[];
  /** The items selected (`s="1"`). */
  selected: string[];
}

/** The PivotTables, PivotCharts and Slicers of a workbook. */
export interface PivotWorkbookReading {
  tables: PivotTableReading[];
  charts: PivotChartReading[];
  slicers: SlicerReading[];
}

/** One series of a chart plot (`c:ser`): the formulas of its values and categories as saved (`Data!$I$2:$I$7`). */
export interface ChartSeriesReading {
  /** `c:val/c:numRef/c:f` (or `numLit`-less `strRef`); `null` when the series has no reference. */
  values: string | null;
  /** `c:cat/c:numRef/c:f` or `c:cat/c:strRef/c:f` (or `multiLvlStrRef`); `null` without categories. */
  categories: string | null;
}

/** One plot of a chart (`c:lineChart`, `c:barChart`, …). */
export interface ChartPlotReading {
  /** As `PivotChartReading.type`: `column` or `bar` for a bar chart (`c:barDir`), `column3D`/`bar3D`, else the element's name without `Chart` (`line`, `line3D`, `pie`, …). */
  type: string;
  /** `c:grouping` (`standard`, `clustered`, `stacked`, …), `null` when absent. */
  grouping: string | null;
  series: ChartSeriesReading[];
}

/** One chart drawn on a worksheet (sheet → drawing → `xl/charts/chartN.xml`), Level 9. */
export interface ChartReading {
  /** The worksheet whose drawing holds it. */
  sheet: string;
  /** Whether it is a PivotChart (`c:pivotSource`). */
  pivot: boolean;
  plots: ChartPlotReading[];
}

/** One conditional formatting rule of a sheet (`conditionalFormatting/cfRule`), Level 9. */
export interface ConditionalFormatReading {
  /** The ranges the rule applies to (`sqref`, space-separated), A1 without `$` (`C2:C17`, `E5`). */
  ranges: string[];
  /** `cfRule@type` (`cellIs`, `dataBar`, `colorScale`, `expression`, …). */
  type: string;
  /** `cfRule@operator` (`lessThan`, …), `null` when absent. */
  operator: string | null;
  /** The rule's `formula` texts, in order (`700`, `$O$2`). */
  formulas: string[];
}

export interface WorkbookReading {
  /** Per sheet name, per A1 reference (`H3`): only cells with a formula or a value. */
  sheets: Record<string, Record<string, CellReading>>;
  /** Custom document properties as text. */
  properties: Record<string, string>;
  /**
   * Per VBA module (MODULENAMEUNICODE), lowercase hex SHA-256 of its normalized source (AD-4);
   * `null` when `xl/vbaProject.bin` is missing or is not a readable VBA project.
   */
  vbaModuleHashes: Readonly<Record<string, string>> | null;
  /**
   * Per sheet name, the Excel Tables on it, in `<tableParts>` order; a sheet
   * without Tables has none listed. A Table part that is missing or not
   * readable is left out (it counts as no Table). Absent in readings built by
   * hand (tests): no Tables.
   */
  tables?: Record<string, TableReading[]>;
  /**
   * The workbook's Power Query M document (`Formulas/Section1.m` of the
   * `DataMashup` custom XML part), as text; `null` when the workbook has no
   * query or its DataMashup cannot be read. Absent in readings built by hand
   * (tests): no query.
   */
  powerQuery?: string | null;
  /**
   * The workbook's PivotTables, PivotCharts and Slicers (`src/adapters/workbook/pivot.ts`);
   * a part that is missing or unreadable is left out. Absent in readings built by hand (tests): none.
   */
  pivots?: PivotWorkbookReading;
  /**
   * The workbook's external links (Level 8), in `[n]` order; a link part that
   * is missing or unreadable is left out. Absent in readings built by hand (tests): none.
   */
  externalLinks?: ExternalLinkReading[];
  /**
   * The charts drawn on the worksheets (`src/adapters/workbook/chart.ts`), Level 9;
   * an unreadable part is left out. Absent in readings built by hand (tests): none.
   */
  charts?: ChartReading[];
  /**
   * Per sheet name, its conditional formatting rules in document order, Level 9.
   * Absent in readings built by hand (tests): none.
   */
  conditionalFormats?: Record<string, ConditionalFormatReading[]>;
}
