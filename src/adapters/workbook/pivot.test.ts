import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { pivotCells, readCacheFields, readPivotChart, readPivotDefinition, readSlicerCache, parsePivotXml, sheetIds } from "./pivot";
import { readWorkbook } from "./read";

const SPIKE = "src/adapters/workbook/__fixtures__/spike-6-1/pivot.xlsm";
const MAIN = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';

describe("PivotTables in the spike file saved by Excel 2021 (spike 6.1 pivot.xlsm)", () => {
  it("reads the PivotTable's areas, aggregation, body and value cells by label (Grand Total left out)", async () => {
    const reading = await readWorkbook(new Uint8Array(await readFile(SPIKE)));
    expect(reading.pivots!.tables).toEqual([
      {
        name: "PivotTable1",
        sheet: "Sheet1",
        ref: "A3:D6",
        rows: ["Lini"],
        columns: ["Shift"],
        filters: [],
        values: [{ field: "Output", aggregation: "sum" }],
        source: { kind: "worksheet", file: null },
        // The Slicer shows Lini 2 only: one row, Pagi and Siang (Malam has no data).
        cells: [
          { row: "Lini 2", column: "Pagi", data: 0, value: 602 },
          { row: "Lini 2", column: "Siang", data: 0, value: 699 },
        ],
      },
    ]);
  });

  it("reads the PivotChart (c:pivotSource, clustered column) and the Slicer (field, linked PivotTable, selected item)", async () => {
    const reading = await readWorkbook(new Uint8Array(await readFile(SPIKE)));
    expect(reading.pivots!.charts).toEqual([{ sheet: "Sheet1", pivot: "PivotTable1", type: "column", grouping: "clustered" }]);
    expect(reading.pivots!.slicers).toEqual([{ field: "Lini", pivots: [{ sheet: "Sheet1", name: "PivotTable1" }], selected: ["Lini 2"] }]);
  });
});

describe("pivot parts, defensively", () => {
  it("keeps shared items in document order across kinds, and (blank) for a missing item", () => {
    const xml = `<pivotCacheDefinition ${MAIN}><cacheFields count="2"><cacheField name="Kode"><sharedItems count="3"><s v="A"/><n v="7"/><m/></sharedItems></cacheField><cacheField name="Qty"><sharedItems containsNumber="1"/></cacheField></cacheFields></pivotCacheDefinition>`;
    expect(readCacheFields(xml)).toEqual([
      { name: "Kode", items: ["A", "7", "(blank)"] },
      { name: "Qty", items: [] },
    ]);
    expect(readCacheFields("<notXml")).toBeNull();
    expect(readCacheFields(`<other ${MAIN}/>`)).toBeNull();
  });

  it("reads several data fields (the Values pseudo-field in colFields), a multi-select filter, and leaves subtotals out", () => {
    const cache = [
      { name: "Mesin", items: ["M1", "M2"] },
      { name: "Produk", items: ["P1", "P2", "P3"] },
      { name: "Cacat", items: [] },
      { name: "Kode", items: [] },
    ];
    const xml =
      `<pivotTableDefinition ${MAIN} name="PT"><location ref="B5:D8" firstHeaderRow="1" firstDataRow="1" firstDataCol="1"/>` +
      '<pivotFields count="4"><pivotField axis="axisRow"><items count="3"><item x="1"/><item x="0"/><item t="default"/></items></pivotField>' +
      '<pivotField axis="axisPage"><items count="4"><item x="0"/><item x="1" h="1"/><item x="2"/><item t="default"/></items></pivotField><pivotField dataField="1"/><pivotField dataField="1"/></pivotFields>' +
      '<rowFields count="1"><field x="0"/></rowFields><rowItems count="3"><i><x/></i><i><x v="1"/></i><i t="grand"><x/></i></rowItems>' +
      '<colFields count="1"><field x="-2"/></colFields><colItems count="2"><i><x/></i><i i="1"><x v="1"/></i></colItems>' +
      '<pageFields count="1"><pageField fld="1" hier="-1"/></pageFields>' +
      '<dataFields count="2"><dataField name="Count of Kode" fld="3" subtotal="count"/><dataField name="Average of Cacat" fld="2" subtotal="average"/></dataFields></pivotTableDefinition>';
    const definition = readPivotDefinition(parsePivotXml(xml), cache)!;
    expect(definition).toMatchObject({ name: "PT", ref: "B5:D8", rows: ["Mesin"], columns: [], filters: [{ field: "Produk", selected: ["P1", "P3"] }] });
    expect(definition.values).toEqual([
      { field: "Kode", aggregation: "count" },
      { field: "Cacat", aggregation: "average" },
    ]);
    const cells = pivotCells(definition, {
      C6: { formula: null, value: 2, type: "number" },
      D6: { formula: null, value: 10.5, type: "number" },
      C7: { formula: null, value: 1, type: "number" },
      C8: { formula: null, value: 3, type: "number" },
    });
    expect(cells).toEqual([
      { row: "M2", column: null, data: 0, value: 2 },
      { row: "M2", column: null, data: 1, value: 10.5 },
      { row: "M1", column: null, data: 0, value: 1 },
      { row: "M1", column: null, data: 1, value: null },
    ]);
  });

  it("takes the data index from the axis holding Values only (Values on Rows, two fields): columns never set it", () => {
    const cache = [
      { name: "Mesin", items: ["M1"] },
      { name: "Shift", items: ["Pagi", "Siang"] },
      { name: "Qty", items: [] },
      { name: "Cacat", items: [] },
    ];
    const xml =
      `<pivotTableDefinition ${MAIN} name="PT"><location ref="A3:C6" firstHeaderRow="1" firstDataRow="2" firstDataCol="1"/>` +
      '<pivotFields count="4"><pivotField axis="axisRow"><items count="2"><item x="0"/><item t="default"/></items></pivotField><pivotField axis="axisCol"><items count="3"><item x="0"/><item x="1"/><item t="default"/></items></pivotField><pivotField dataField="1"/><pivotField dataField="1"/></pivotFields>' +
      '<rowFields count="2"><field x="0"/><field x="-2"/></rowFields><rowItems count="2"><i><x/><x/></i><i r="1" i="1"><x v="1"/></i></rowItems>' +
      '<colFields count="1"><field x="1"/></colFields><colItems count="2"><i><x/></i><i i="1"><x v="1"/></i></colItems>' +
      '<dataFields count="2"><dataField fld="2" subtotal="sum"/><dataField fld="3" subtotal="sum"/></dataFields></pivotTableDefinition>';
    const definition = readPivotDefinition(parsePivotXml(xml), cache)!;
    expect(definition.rows).toEqual(["Mesin"]);
    const cells = pivotCells(definition, {
      B5: { formula: null, value: 10, type: "number" },
      C5: { formula: null, value: 20, type: "number" },
      B6: { formula: null, value: 1, type: "number" },
      C6: { formula: null, value: 2, type: "number" },
    });
    expect(cells).toEqual([
      { row: "M1", column: "Pagi", data: 0, value: 10 },
      { row: "M1", column: "Siang", data: 0, value: 20 },
      { row: "M1", column: "Pagi", data: 1, value: 1 },
      { row: "M1", column: "Siang", data: 1, value: 2 },
    ]);
  });

  it("keeps a 3-D bar plot apart from a 2-D one", () => {
    const xml = '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:pivotSource><c:name>PivotTable1</c:name></c:pivotSource><c:chart><c:plotArea><c:bar3DChart><c:barDir val="col"/><c:grouping val="clustered"/></c:bar3DChart></c:plotArea></c:chart></c:chartSpace>';
    expect(readPivotChart(parsePivotXml(xml))).toMatchObject({ type: "column3D", grouping: "clustered" });
  });

  it("reads a filter's single item, (All), and refuses a definition without a body range", () => {
    const cache = [{ name: "Shift", items: ["Pagi", "Siang"] }];
    const page = (attrs: string) =>
      `<pivotTableDefinition ${MAIN} name="PT"><location ref="A3:B4" firstDataRow="1" firstDataCol="1"/><pivotFields count="1"><pivotField axis="axisPage"><items count="3"><item x="1"/><item x="0"/><item t="default"/></items></pivotField></pivotFields><pageFields count="1"><pageField fld="0"${attrs}/></pageFields><dataFields count="0"/></pivotTableDefinition>`;
    expect(readPivotDefinition(parsePivotXml(page(' item="1"')), cache)!.filters).toEqual([{ field: "Shift", selected: ["Pagi"] }]);
    expect(readPivotDefinition(parsePivotXml(page("")), cache)!.filters).toEqual([{ field: "Shift", selected: null }]);
    expect(readPivotDefinition(parsePivotXml(`<pivotTableDefinition ${MAIN} name="PT"><location ref="??"/></pivotTableDefinition>`), cache)).toBeNull();
  });

  it("reads a chart's PivotTable from a quoted sheet name, a bar direction, and no PivotTable for an ordinary chart", () => {
    const chart = (source: string, plot: string) =>
      `<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart">${source}<c:chart><c:plotArea><c:layout/>${plot}</c:plotArea></c:chart></c:chartSpace>`;
    expect(readPivotChart(parsePivotXml(chart("<c:pivotSource><c:name>[Buku 1.xlsm]'Rekap Pivot'!PivotTable3</c:name></c:pivotSource>", '<c:barChart><c:barDir val="bar"/><c:grouping val="stacked"/></c:barChart>')))).toEqual({
      sheet: "Rekap Pivot",
      pivot: "PivotTable3",
      type: "bar",
      grouping: "stacked",
    });
    expect(readPivotChart(parsePivotXml(chart("<c:pivotSource><c:name>PivotTable1</c:name></c:pivotSource>", '<c:line3DChart><c:grouping val="standard"/></c:line3DChart>')))).toEqual({
      sheet: null,
      pivot: "PivotTable1",
      type: "line3D",
      grouping: "standard",
    });
    expect(readPivotChart(parsePivotXml(chart("", "<c:barChart/>")))).toBeNull();
  });

  it("reads a Slicer cache's selection, and nothing from another part", () => {
    const xml =
      '<slicerCacheDefinition xmlns="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main" name="Slicer_Shift" sourceName="Shift"><pivotTables><pivotTable tabId="3" name="PivotTable1"/></pivotTables><data><tabular pivotCacheId="1"><items count="3"><i x="0"/><i x="2" s="1"/><i x="1" s="1"/></items></tabular></data></slicerCacheDefinition>';
    expect(readSlicerCache(parsePivotXml(xml))).toEqual({ field: "Shift", pivots: [{ tabId: "3", name: "PivotTable1" }], selected: [2, 1] });
    expect(readSlicerCache(parsePivotXml(`<slicers ${MAIN}/>`))).toBeNull();
  });

  it("maps sheet names to sheetId", () => {
    expect(sheetIds(`<workbook ${MAIN}><sheets><sheet name="Instructions" sheetId="1"/><sheet name="Data" sheetId="4"/></sheets></workbook>`)).toEqual(
      new Map([
        ["Instructions", "1"],
        ["Data", "4"],
      ]),
    );
    expect(sheetIds(null)).toEqual(new Map());
  });
});
