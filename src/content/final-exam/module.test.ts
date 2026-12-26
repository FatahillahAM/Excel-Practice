import { describe, expect, it } from "vitest";
import { finalExam } from "./index";
import { defineFinalExamModule, type FinalExamModule } from "@/core/content/final-exam-module";
import type { GeneratedExam } from "@/core/content/level-module";

type Mod = FinalExamModule<(typeof finalExam.scenarios)[number]>;
type Mutable = { questions: { hints: string[]; tip: { id: string } }[]; cells: Record<string, Record<string, unknown>>; sourceSheets?: string[] };

/** The real exam with its output changed by `mutate`. */
const broken = (mutate: (exam: Mutable) => void): Mod["item"] => ({
  id: "UA",
  generate(seed, scenario) {
    const exam = structuredClone(finalExam.item.generate(seed, scenario)) as unknown as Mutable;
    mutate(exam);
    return exam as unknown as GeneratedExam;
  },
});

describe("defineFinalExamModule (load-time checks, 7.4)", () => {
  it("accepts the Ujian Akhir", () => {
    expect(() => defineFinalExamModule(finalExam)).not.toThrow();
  });

  it.each<[string, Partial<Mod>, RegExp]>([
    ["a hint quota above 0", { hintQuota: 1 as 0 }, /→ at hintQuota/],
    ["a time limit other than 60 minutes", { timeLimitS: 1800 }, /→ at timeLimitS/],
    ["19 scenarios", { scenarios: finalExam.scenarios.slice(0, 19) }, /→ at scenarios$/m],
    ["a duplicate scenario id", { scenarios: [...finalExam.scenarios, { ...finalExam.scenarios[0] }] }, /Duplicate scenario/],
    ["an item id other than UA", { item: { ...finalExam.item, id: "L10-T" as "UA" } }, /→ at item\.id/],
    ["a Microsoft 365-only function", { functions: ["XLOOKUP", "VSTACK"] }, /Microsoft 365-only function VSTACK/],
    ["a question with a hint", { item: broken((e) => (e.questions[2].hints = ["Pakai SUMIFS."])) }, /question 3 has hints/],
    ["one Tip on two questions", { item: broken((e) => (e.questions[1].tip = e.questions[0].tip)) }, /Tip ua-rapikan-nama is used by two questions/],
    ["a data sheet it does not add", { item: broken((e) => (e.sourceSheets = ["Produksi", "Downtime"])) }, /no sheet Master Mesin/],
    ["an added sheet the template already has", { item: broken((e) => e.sourceSheets!.push("Data")) }, /→ at sourceSheets/],
    ["a scenario its schema refuses", { scenarios: [{ ...finalExam.scenarios[0], machines: [] }, ...finalExam.scenarios.slice(1)] }, /scenario minuman-segar-abadi/],
  ])("rejects %s", (_, change, message) => {
    expect(() => defineFinalExamModule({ ...finalExam, ...change })).toThrow(message);
  });
});
