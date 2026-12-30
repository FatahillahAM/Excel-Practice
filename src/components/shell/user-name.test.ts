import { expect, it } from "vitest";
import { initials } from "./user-name";

it.each([
  ["El Zavier", "EZ"],
  ["siti nur aisyah", "SN"],
  ["  Budi ", "B"],
  ["😀 Ana", "😀A"],
  ["", ""],
])("initials of %j: %j", (name, expected) => {
  expect(initials(name)).toBe(expected);
});
