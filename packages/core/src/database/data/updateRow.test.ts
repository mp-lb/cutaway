import { describe, expect, it } from "vitest";
import { shopDatabase } from "../testing/shopDatabase";
import { tableRows } from "./tableRows";
import { updateRow } from "./updateRow";

describe("updateRow", () => {
  it("changes only the given values", () => {
    const result = updateRow(shopDatabase(), "customers", 1, {
      city: "London",
    });

    expect(
      result.ok && tableRows(result.database.data, "customers")[0],
    ).toEqual({
      id: 1,
      name: "Ada",
      email: "ada@example.com",
      city: "London",
    });
  });

  it("lets a row keep its own unique value", () => {
    expect(
      updateRow(shopDatabase(), "customers", 1, { email: "ada@example.com" })
        .ok,
    ).toBe(true);
  });

  it("refuses taking another row's unique value", () => {
    expect(
      updateRow(shopDatabase(), "customers", 1, { email: "grace@example.com" }),
    ).toMatchObject({
      ok: false,
      error: { column: "email" },
    });
  });

  it("refuses emptying a required value", () => {
    expect(
      updateRow(shopDatabase(), "customers", 1, { name: null }),
    ).toMatchObject({
      ok: false,
      error: { message: '"name" needs a value.' },
    });
  });

  it("refuses pointing a link at a missing row", () => {
    expect(updateRow(shopDatabase(), "orders", 1, { customer: 42 }).ok).toBe(
      false,
    );
  });

  it("refuses rows that don't exist", () => {
    expect(
      updateRow(shopDatabase(), "customers", 99, { city: "X" }),
    ).toMatchObject({
      ok: false,
      error: { message: "There's no customers row 99." },
    });
  });
});
