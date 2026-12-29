import { describe, expect, it } from "vitest";
import { dailyOrder } from "./daily";

const LETTERS = [..."abcdefgh"];
const order = (items: string[], date: string) => dailyOrder(items, date, (item) => item).join("");

describe("dailyOrder", () => {
  it("one order per date, whatever the input order; other dates differ", () => {
    expect(order([...LETTERS].reverse(), "2026-11-19")).toBe(order(LETTERS, "2026-11-19"));
    const orders = ["2026-11-19", "2026-11-20", "2026-11-21", "2026-12-19"].map((date) => order(LETTERS, date));
    expect(new Set(orders).size).toBe(4);
    expect([...orders[0]].sort()).toEqual(LETTERS);
  });

  it("empty stays empty", () => {
    expect(order([], "2026-11-19")).toBe("");
  });
});
