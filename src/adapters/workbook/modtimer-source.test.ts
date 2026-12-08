import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Template v2's timer (ticket 7.3) as the repo keeps it for the template
// (assets/templates/README.md): modTimer.bas is imported, ThisWorkbook.txt is
// pasted into ThisWorkbook. Generation writes the deadline (generate.ts).

const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const VBA = path.join(repoRoot, "assets/templates/vba");
const SOURCES = ["modFinish.bas", "modTimer.bas", "ThisWorkbook.txt"];

async function source(file: string): Promise<string> {
  return (await readFile(path.join(VBA, file))).toString("latin1");
}

/** Identifiers of VBA code with comments, strings and `Attribute` lines removed. */
function identifiers(code: string): string[] {
  const lines = code
    .split("\r\n")
    .filter((line) => !line.startsWith("Attribute "))
    .map((line) => line.replace(/"(?:[^"]|"")*"/g, '""').replace(/'.*$/, ""));
  return lines.join("\n").match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
}

describe("template v2 timer sources", () => {
  it.each(["modTimer.bas", "ThisWorkbook.txt"])("%s is ASCII with CRLF line endings only", async (file) => {
    const bytes = await readFile(path.join(VBA, file));
    expect(bytes.every((b) => b < 0x80)).toBe(true);
    const text = bytes.toString("latin1");
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    expect(text.endsWith("\r\n")).toBe(true);
  });

  it("reads the deadline from WHE_DeadlineUtc, the property generation writes", async () => {
    const bas = await source("modTimer.bas");
    expect(bas).toContain('Private Const DEADLINE_PROP As String = "WHE_DeadlineUtc"\r\n');
    const generate = await readFile(path.join(repoRoot, "src/adapters/workbook/generate.ts"), "utf8");
    expect(generate).toContain("WHE_DeadlineUtc:");
  });

  it("ticks at most every 15 s and shows the remaining time in the status bar", async () => {
    const bas = await source("modTimer.bas");
    const tick = Number(bas.match(/Private Const TICK_SECONDS As Long = (\d+)\r\n/)?.[1]);
    expect(tick).toBeGreaterThan(0);
    expect(tick).toBeLessThanOrEqual(15);
    expect(bas).toContain('Private Const STATUS_PREFIX As String = "Sisa waktu "\r\n');
  });

  it("runs FinishAuto at the deadline, once", async () => {
    const bas = await source("modTimer.bas");
    expect(bas).toMatch(/If secondsLeft <= 0 Then\r\n\s+finishStarted = True\r\n\s+Application\.StatusBar = False\r\n\s+modFinish\.FinishAuto True\r\n\s+Exit Sub\r\n/);
    expect(await source("modFinish.bas")).toContain("Public Sub FinishAuto(ByVal fromTimer As Boolean)\r\n");
  });

  it("does nothing without a deadline in ISO UTC form (TEMPLATE, Level 1-9 files)", async () => {
    const bas = await source("modTimer.bas");
    expect(bas).toMatch(/Public Sub StartTimer\(\)\r\n\s+If tickScheduled Or finishStarted Then Exit Sub\r\n\s+If Not HasDeadline\(\) Then Exit Sub\r\n/);
    // The first tick goes through OnTime: FinishAuto never runs inside Workbook_Open.
    expect(bas).toMatch(/If Not HasDeadline\(\) Then Exit Sub\r\n\s+nextTick = Now\r\n\s+Application\.OnTime nextTick, TickMacro\(\)\r\n\s+tickScheduled = True\r\nEnd Sub\r\n/);
    expect(bas).toContain('Like "####-##-##T##:##:##"');
    expect(bas).toContain('Right$(deadlineText, 1) <> "Z"');
  });

  it("cancels the pending OnTime when stopped", async () => {
    const bas = await source("modTimer.bas");
    expect(bas).toMatch(/Public Sub StopTimer\(\)\r\n\s+On Error Resume Next\r\n\s+If tickScheduled Then\r\n\s+Application\.OnTime nextTick, TickMacro\(\), , False\r\n/);
    expect(bas).toContain(`"'!modTimer.Tick"`);
  });

  it("ThisWorkbook starts the timer on open and activate and stops it before close", async () => {
    const code = await source("ThisWorkbook.txt");
    expect(code).toBe(
      [
        "Private Sub Workbook_Open()",
        "    modTimer.StartTimer",
        "End Sub",
        "",
        "Private Sub Workbook_Activate()",
        "    modTimer.StartTimer",
        "End Sub",
        "",
        "Private Sub Workbook_BeforeClose(Cancel As Boolean)",
        "    modTimer.StopTimer",
        "End Sub",
        "",
      ].join("\r\n"),
    );
  });

  // The VBA editor gives one spelling to every identifier of a project: two
  // that differ only by case would re-case one module and break its pin.
  it("spells every identifier one way across the project's sources", async () => {
    const spellings = new Map<string, Set<string>>();
    for (const file of SOURCES) {
      for (const name of identifiers(await source(file))) {
        const key = name.toLowerCase();
        spellings.set(key, (spellings.get(key) ?? new Set()).add(name));
      }
    }
    const clashes = [...spellings.values()].filter((names) => names.size > 1).map((names) => [...names]);
    expect(clashes).toEqual([]);
  });
});
