import { describe, expect, it } from "vitest";
import { timeZoneLabel } from "./time-zone";

describe("timeZoneLabel", () => {
  const now = new Date("2026-12-29T05:00:00Z");
  it.each([
    ["Asia/Jakarta", "WIB · Jakarta"],
    ["Asia/Makassar", "WITA · Makassar"],
    ["UTC", "UTC"],
  ])("%s → %s", (zone, label) => {
    expect(timeZoneLabel(zone, now)).toBe(label);
  });
  it("a city with an underscore; the short name follows DST", () => {
    expect(timeZoneLabel("America/New_York", now)).toBe("EST · New York");
    expect(timeZoneLabel("America/New_York", new Date("2026-07-01T05:00:00Z"))).toBe("EDT · New York");
  });
});
