import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { XMLValidator } from "fast-xml-parser";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { finalExam } from "@/content/final-exam";
import { INSTRUCTIONS_CELLS } from "@/core/content/level-module";
import { generateExamWorkbook } from "./generate";
import { readWorkbook } from "./read";
import { vbaProjectSha256 } from "./template-patch";
import { CURRENT_TEMPLATE_VERSION, matchesTemplate, templates } from "./templates";

const newToken = () => randomBytes(32).toString("base64url");
const SERVER_URL = "https://excel-practice-omega.vercel.app";

describe("generateExamWorkbook", () => {
  it("sets the three properties, writes the cells and returns the current template version", async () => {
    const token = newToken();
    const { bytes, templateVersion } = await generateExamWorkbook({
      token,
      serverUrl: SERVER_URL,
      cells: {
        Instructions: { B2: "Judul", B6: "1. Tulis SUMIFS di Data!I2." },
        Data: { A1: "Lini", B1: "Unit", A2: "Lini A", B2: 1200 },
      },
    });

    expect(templateVersion).toBe(CURRENT_TEMPLATE_VERSION);
    const reading = await readWorkbook(bytes);
    expect(reading.properties).toMatchObject({
      WHE_AttemptToken: token,
      WHE_ServerUrl: SERVER_URL,
      WHE_TemplateVersion: String(CURRENT_TEMPLATE_VERSION),
    });
    expect(reading.sheets.Instructions.B2).toMatchObject({ formula: null, value: "Judul", type: "string" });
    expect(reading.sheets.Instructions.B6.value).toBe("1. Tulis SUMIFS di Data!I2.");
    expect(reading.sheets.Data.A2).toMatchObject({ value: "Lini A", type: "string" });
    expect(reading.sheets.Data.B2).toMatchObject({ formula: null, value: 1200, type: "number" });
  });

  it("keeps the VBA project byte for byte, so the fingerprint still matches the template", async () => {
    const { bytes, templateVersion } = await generateExamWorkbook({
      token: newToken(),
      serverUrl: SERVER_URL,
      cells: { Data: { A1: "x" } },
    });
    const template = await readFile(path.join(process.cwd(), templates[CURRENT_TEMPLATE_VERSION].file));

    expect(await vbaProjectSha256(bytes)).toBe(await vbaProjectSha256(template));
    expect(matchesTemplate((await readWorkbook(bytes)).vbaModuleHashes, templateVersion)).toBe(true);
  });

  it("writes WHE_DeadlineUtc as ISO UTC only when a deadline is given (Ujian Akhir, 7.2), keeping the fingerprint", async () => {
    const timed = await generateExamWorkbook({
      token: newToken(),
      serverUrl: SERVER_URL,
      cells: {},
      deadlineUtc: "2026-12-08 17:00:00+07",
    });
    const reading = await readWorkbook(timed.bytes);
    expect(reading.properties.WHE_DeadlineUtc).toBe("2026-12-08T10:00:00.000Z");
    expect(matchesTemplate(reading.vbaModuleHashes, timed.templateVersion)).toBe(true);

    const untimed = await generateExamWorkbook({ token: newToken(), serverUrl: SERVER_URL, cells: {} });
    // v1 has no such property; v2 (7.3) keeps its TEMPLATE placeholder, which its timer ignores.
    const untimedDeadline = (await readWorkbook(untimed.bytes)).properties.WHE_DeadlineUtc;
    expect(untimed.templateVersion === 1 ? untimedDeadline === undefined : untimedDeadline === "TEMPLATE").toBe(true);
  });

  it("adds the final exam's data sheets after Instructions and Data and writes them (7.4), keeping the fingerprint", async () => {
    const { bytes, templateVersion } = await generateExamWorkbook({
      token: newToken(),
      serverUrl: SERVER_URL,
      addSheets: ["Produksi", "Downtime", "Master Mesin"],
      cells: {
        Instructions: { B2: "Ujian Akhir" },
        Data: { A1: "Kode Mesin" },
        Produksi: { A1: "Tanggal", D2: 1250 },
        "Master Mesin": { B2: "  filler   a " },
      },
    });
    const reading = await readWorkbook(bytes);
    expect(Object.keys(reading.sheets)).toEqual(["Instructions", "Data", "Produksi", "Downtime", "Master Mesin"]);
    expect(reading.sheets.Produksi.D2).toMatchObject({ formula: null, value: 1250, type: "number" });
    expect(reading.sheets["Master Mesin"].B2.value).toBe("  filler   a ");
    expect(reading.sheets.Downtime).toEqual({});
    expect(matchesTemplate(reading.vbaModuleHashes, templateVersion)).toBe(true);

    const zip = await JSZip.loadAsync(bytes);
    const types = await zip.file("[Content_Types].xml")!.async("string");
    const workbook = await zip.file("xl/workbook.xml")!.async("string");
    const sheets = [...workbook.matchAll(/<sheet name="([^"]+)" sheetId="(\d+)"/g)].map(([, name, id]) => [name, Number(id)]);
    expect(sheets).toEqual([["Instructions", 1], ["Data", 2], ["Produksi", 3], ["Downtime", 4], ["Master Mesin", 5]]);
    for (const n of [3, 4, 5]) {
      expect(zip.file(`xl/worksheets/sheet${n}.xml`)).not.toBeNull();
      expect(types).toContain(`<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
    }
  });

  it("the generated Ujian Akhir is a consistent package Excel opens without repair: parts, content types, relationships, sheet ids, app.xml, wrapped lines (7.4)", async () => {
    const exam = finalExam.item.generate(7, finalExam.scenarios[0]);
    const { bytes, templateVersion } = await generateExamWorkbook({
      token: newToken(),
      serverUrl: SERVER_URL,
      cells: exam.cells,
      addSheets: exam.sourceSheets,
      deadlineUtc: "2026-12-24T16:00:00.000Z",
    });
    const zip = await JSZip.loadAsync(bytes);
    const text = (name: string) => zip.file(name)!.async("string");
    const attr = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
    const files = Object.keys(zip.files).filter((name) => !zip.files[name].dir);

    // Every XML part is well-formed.
    for (const name of files.filter((n) => /\.(xml|rels)$/.test(n))) expect(XMLValidator.validate(await text(name)), name).toBe(true);

    // [Content_Types].xml: every override names a part that exists, every part has a content type.
    const types = await text("[Content_Types].xml");
    const overrides = [...types.matchAll(/<Override\b[^>]*>/g)].map(([tag]) => attr(tag, "PartName")!.slice(1));
    const defaults = new Set([...types.matchAll(/<Default\b[^>]*>/g)].map(([tag]) => attr(tag, "Extension")!.toLowerCase()));
    expect(new Set(overrides).size).toBe(overrides.length);
    for (const part of overrides) expect(files, `override ${part}`).toContain(part);
    for (const name of files.filter((n) => n !== "[Content_Types].xml")) {
      expect(overrides.includes(name) || defaults.has(name.split(".").pop()!.toLowerCase()), `content type of ${name}`).toBe(true);
    }
    for (const n of [1, 2, 3, 4, 5]) {
      expect(types).toContain(`<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
    }

    // xl/_rels/workbook.xml.rels: unique ids, every target exists.
    const rels = [...(await text("xl/_rels/workbook.xml.rels")).matchAll(/<Relationship\b[^>]*>/g)].map(([tag]) => ({ id: attr(tag, "Id")!, type: attr(tag, "Type")!, target: attr(tag, "Target")! }));
    expect(new Set(rels.map((rel) => rel.id)).size).toBe(rels.length);
    for (const rel of rels) expect(files, `target of ${rel.id}`).toContain(`xl/${rel.target}`);

    // xl/workbook.xml: five sheets in tab order, unique names and sheetIds, each to its own worksheet relationship.
    const workbook = await text("xl/workbook.xml");
    const sheets = [...workbook.matchAll(/<sheet\b[^>]*>/g)].map(([tag]) => ({ name: attr(tag, "name")!, sheetId: Number(attr(tag, "sheetId")), rId: attr(tag, "r:id")! }));
    expect(sheets.map((sheet) => sheet.name)).toEqual(["Instructions", "Data", "Produksi", "Downtime", "Master Mesin"]);
    expect(new Set(sheets.map((sheet) => sheet.sheetId)).size).toBe(5);
    expect(sheets.every((sheet) => Number.isInteger(sheet.sheetId) && sheet.sheetId >= 1)).toBe(true);
    const targets = sheets.map((sheet) => rels.find((rel) => rel.id === sheet.rId));
    expect(targets.every((rel) => rel?.type.endsWith("/worksheet"))).toBe(true);
    expect(new Set(targets.map((rel) => rel!.target)).size).toBe(5);
    expect(workbook).not.toContain("<definedNames");

    // docProps/app.xml: Worksheets count and titles follow the sheets.
    const app = await text("docProps/app.xml");
    expect(app).toContain("<vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant><vt:variant><vt:i4>5</vt:i4></vt:variant>");
    const titles = /<TitlesOfParts><vt:vector size="(\d+)" baseType="lpstr">([\s\S]*?)<\/vt:vector>/.exec(app)!;
    const titleNames = [...titles[2].matchAll(/<vt:lpstr>([^<]*)<\/vt:lpstr>/g)].map(([, name]) => name);
    expect([Number(titles[1]), titleNames]).toEqual([5, sheets.map((sheet) => sheet.name)]);

    // Instructions: every line written wraps like B6 (the template styles B6:B10 only).
    const instructions = await text("xl/worksheets/sheet1.xml");
    const styleOf = (ref: string) => attr(new RegExp(`<c r="${ref}"[^>]*>`).exec(instructions)![0], "s");
    expect(styleOf("B6")).toBeDefined();
    for (const ref of INSTRUCTIONS_CELLS.lines) expect(styleOf(ref), ref).toBe(styleOf("B6"));

    const reading = await readWorkbook(bytes);
    expect(reading.properties.WHE_DeadlineUtc).toBe("2026-12-24T16:00:00.000Z");
    expect(matchesTemplate(reading.vbaModuleHashes, templateVersion)).toBe(true);
    expect(reading.sheets.Instructions.B15.value).toMatch(/^Kalau sudah selesai/);
  });

  it.each([[["Data"]], [["Produksi", "produksi"]], [["Data:1"]], [["'Kutip"]]])("refuses to add the sheets %j (taken, twice, or a name Excel refuses)", async (addSheets) => {
    await expect(generateExamWorkbook({ token: newToken(), serverUrl: SERVER_URL, addSheets, cells: {} })).rejects.toThrow(/Sheet "/);
  });

  it.each([[""], ["TEMPLATE"], ["a".repeat(44)], [`${"a".repeat(42)}=`]])("refuses token %j", async (token) => {
    await expect(generateExamWorkbook({ token, serverUrl: SERVER_URL, cells: {} })).rejects.toThrow(/token/);
  });
});
