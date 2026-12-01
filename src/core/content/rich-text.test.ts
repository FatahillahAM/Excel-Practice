import { describe, expect, it } from "vitest";
import { plainText, reasonSegments, richSegments, unwrappedExcelTerms } from "./rich-text";

describe("richSegments", () => {
  it("splits backtick spans into code, the rest into text, in order", () => {
    expect(richSegments("Pakai `SUMIFS` di `J2`.")).toEqual([
      { kind: "text", value: "Pakai " },
      { kind: "code", value: "SUMIFS" },
      { kind: "text", value: " di " },
      { kind: "code", value: "J2" },
      { kind: "text", value: "." },
    ]);
    expect(richSegments("Tanpa markup")).toEqual([{ kind: "text", value: "Tanpa markup" }]);
    expect(richSegments("satu ` saja")).toEqual([{ kind: "text", value: "satu ` saja" }]);
  });

  it("an empty pair stays text; an unclosed backtick after a span stays text", () => {
    expect(richSegments("a `` b")).toEqual([{ kind: "text", value: "a `` b" }]);
    expect(richSegments("`A` dan `B")).toEqual([
      { kind: "code", value: "A" },
      { kind: "text", value: " dan `B" },
    ]);
  });

  it("plainText drops the backticks (search)", () => {
    expect(plainText("`XLOOKUP`: cari")).toBe("XLOOKUP: cari");
  });
});

describe("unwrappedExcelTerms (content lint)", () => {
  it("finds function names, cells, ranges, whole columns and error values outside backticks", () => {
    expect(unwrappedExcelTerms("SUMIFS di J2 atas $E$2:$E$13 dan B:B memberi #N/A atau #DIV/0!.")).toEqual(["SUMIFS", "J2", "$E$2:$E$13", "B:B", "#N/A", "#DIV/0!"]);
    expect(unwrappedExcelTerms("Pakai `T.TEST` dan RANK.EQ.")).toEqual(["RANK.EQ"]);
  });

  it("passes wrapped terms, keys (F4, Shift+F3), the allowlist and plain Indonesian", () => {
    expect(unwrappedExcelTerms("Pakai `SUMIFS` di `J2`, kunci dengan F4 atau Fn+F4; Shift+F3 membuka Insert Function.")).toEqual([]);
    expect(unwrappedExcelTerms("PT dan CV memakai NIK operator; Ctrl+Shift+L menyalakan filter.")).toEqual([]);
    expect(unwrappedExcelTerms("Lini 1 dan baris 2 sampai 13.")).toEqual([]);
  });
});

describe("reasonSegments", () => {
  it("marks the cell and function of a reason stored without backticks", () => {
    expect(reasonSegments("Rumus di M2 tidak memakai fungsi SUMIFS.")).toEqual([
      { kind: "text", value: "Rumus di " },
      { kind: "code", value: "M2" },
      { kind: "text", value: " tidak memakai fungsi " },
      { kind: "code", value: "SUMIFS" },
      { kind: "text", value: "." },
    ]);
    expect(reasonSegments("Rumus di J2 belum memakai IF atau IFS.").filter((s) => s.kind === "code").map((s) => s.value)).toEqual(["J2", "IF", "IFS"]);
    expect(reasonSegments("Excel tidak mengenali nama fungsi di rumus K3, jadi hasilnya #NAME?. Cek di Excel 2021.").filter((s) => s.kind === "code").map((s) => s.value)).toEqual([
      "K3",
      "#NAME?",
    ]);
  });

  it("leaves allowlisted words and keys as text", () => {
    expect(reasonSegments("Status OK di PT Maju, tekan F4.").every((segment) => segment.kind === "text")).toBe(true);
  });

  it("keeps backtick spans as code", () => {
    expect(reasonSegments("Hasil `#N/A` di J2")).toEqual([
      { kind: "text", value: "Hasil " },
      { kind: "code", value: "#N/A" },
      { kind: "text", value: " di " },
      { kind: "code", value: "J2" },
    ]);
  });
});
