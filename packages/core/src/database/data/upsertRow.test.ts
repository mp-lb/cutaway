import { describe, expect, it } from "vitest";
import { shopDatabase } from "../testing/shopDatabase";
import { tableRows } from "./tableRows";
import { upsertRow } from "./upsertRow";

describe("upsertRow", () => {
  it("adds a row when there's no id", () => {
    const result = upsertRow(shopDatabase(), "categories", { name: "Garden" });

    expect(result.ok && result.effects).toEqual([
      { kind: "inserted", table: "categories", id: 4 },
    ]);
  });

  it("treats an empty id as no id", () => {
    const result = upsertRow(shopDatabase(), "categories", {
      id: null,
      name: "Garden",
    });

    expect(result.ok && result.effects[0]?.kind).toBe("inserted");
  });

  it("changes only the given columns when there's an id", () => {
    const result = upsertRow(shopDatabase(), "products", { id: 1, price: 35 });

    if (!result.ok) throw new Error(result.error.message);

    expect(result.effects).toEqual([
      { kind: "updated", table: "products", id: 1 },
    ]);

    expect(tableRows(result.database.data, "products")[0]).toMatchObject({
      id: 1,
      name: "Lamp",
      price: 35,
    });
  });

  it("refuses an id that doesn't exist or isn't a number", () => {
    expect(upsertRow(shopDatabase(), "products", { id: 99, price: 1 })).toEqual(
      { ok: false, error: { message: "There's no products row 99." } },
    );

    expect(
      upsertRow(shopDatabase(), "products", { id: "1", price: 1 }),
    ).toEqual({
      ok: false,
      error: { message: "A row's id must be a number.", column: "id" },
    });
  });
});
