import { describe, expect, it } from "vitest";
import { isValidName } from "./isValidName";

describe("isValidName", () => {
  it("accepts plain words and code-style names", () => {
    for (const name of [
      "cakes",
      "cake items",
      "Slices left",
      "order 2",
      "slices_left",
    ]) {
      expect(isValidName(name)).toBe(true);
    }
  });

  it("refuses names that don't start with a letter, stray spaces and symbols", () => {
    for (const name of [
      "",
      "2nd",
      " cakes",
      "cakes ",
      "cake  items",
      "cake-items",
      "a".repeat(65),
    ]) {
      expect(isValidName(name)).toBe(false);
    }
  });
});
