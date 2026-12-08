import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { readChart, readConditionalFormats } from "./chart";
import { parsePivotXml } from "./pivot";
import { readWorkbook } from "./read";

const SPIKE = "src/adapters/workbook/__fixtures__/spike-6-1/chart-cf.xlsm";
const MAIN = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const C = 'xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"';

describe("charts and conditional formatting in the spike file saved by Excel 2021 (spike 6.1 chart-cf.xlsm)", () => {
  it("reads the line chart on Data through its drawing: values and categories formulas as saved", async () => {
    const reading = await readWorkbook(new Uint8Array(await readFile(SPIKE)));
    expect(reading.charts).toEqual([
      { sheet: "Data", pivot: false, plots: [{ type: "line", grouping: "standard", series: [{ values: "Data!$D$2:$D$25", categories: "Data!$A$2:$A$25" }] }] },
    ]);
  });

  it("reads both rules on D2:D25: Less Than 700 and Data Bars (the x14 copy left out)", async () => {
    const reading = await readWorkbook(new Uint8Array(await readFile(SPIKE)));
    expect(reading.conditionalFormats).toEqual({
      Data: [
        { ranges: ["D2:D25"], type: "cellIs", operator: "lessThan", formulas: ["700"] },
        { ranges: ["D2:D25"], type: "dataBar", operator: null, formulas: [] },
      ],
    });
  });
});

describe("chart and conditional formatting parts, defensively", () => {
  it("reads a bar chart's direction, several plots and series, string categories", () => {
    const xml =
      `<c:chartSpace ${C}><c:chart><c:plotArea><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/>` +
      "<c:ser><c:val><c:numRef><c:f>Data!$I$2:$I$7</c:f></c:numRef></c:val><c:cat><c:strRef><c:f>Data!$H$2:$H$7</c:f></c:strRef></c:cat></c:ser>" +
      "<c:ser><c:val><c:numRef><c:f>'Rekap 1'!$J$2:$J$7</c:f></c:numRef></c:val></c:ser></c:barChart>" +
      "<c:barChart><c:barDir val=\"bar\"/><c:ser><c:val><c:numLit/></c:val></c:ser></c:barChart></c:plotArea></c:chart></c:chartSpace>";
    expect(readChart(parsePivotXml(xml))).toEqual({
      pivot: false,
      plots: [
        {
          type: "column",
          grouping: "clustered",
          series: [
            { values: "Data!$I$2:$I$7", categories: "Data!$H$2:$H$7" },
            { values: "'Rekap 1'!$J$2:$J$7", categories: null },
          ],
        },
        { type: "bar", grouping: null, series: [{ values: null, categories: null }] },
      ],
    });
  });

  it("marks a PivotChart and gives null for what is not a chart", () => {
    const pivot = `<c:chartSpace ${C}><c:pivotSource><c:name>[a.xlsm]Data!PivotTable1</c:name></c:pivotSource><c:chart><c:plotArea><c:lineChart/></c:plotArea></c:chart></c:chartSpace>`;
    expect(readChart(parsePivotXml(pivot))).toEqual({ pivot: true, plots: [{ type: "line", grouping: null, series: [] }] });
    expect(readChart(parsePivotXml("<notXml"))).toBeNull();
    expect(readChart(parsePivotXml(`<other ${MAIN}/>`))).toBeNull();
  });

  it("reads several blocks, space-separated sqref without $, and skips rules without a type", () => {
    const xml =
      `<worksheet ${MAIN}><sheetData/>` +
      '<conditionalFormatting sqref="$C$2:$C$9 E2"><cfRule type="cellIs" operator="greaterThan" priority="1"><formula>1.5E3</formula></cfRule><cfRule priority="2"/></conditionalFormatting>' +
      '<conditionalFormatting sqref="E2:E9"><cfRule type="expression" priority="3"><formula>$E2&gt;10</formula></cfRule></conditionalFormatting></worksheet>';
    expect(readConditionalFormats(xml)).toEqual([
      { ranges: ["C2:C9", "E2"], type: "cellIs", operator: "greaterThan", formulas: ["1.5E3"] },
      { ranges: ["E2:E9"], type: "expression", operator: null, formulas: ["$E2>10"] },
    ]);
    expect(readConditionalFormats(null)).toEqual([]);
    expect(readConditionalFormats("<broken")).toEqual([]);
  });
});
