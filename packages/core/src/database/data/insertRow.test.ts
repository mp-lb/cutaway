import { describe, expect, it } from "vitest";
import { shopDatabase } from "../testing/shopDatabase";
import { deleteRow } from "./deleteRow";
import { insertRow } from "./insertRow";
import { tableRows } from "./tableRows";

const errorOf = (result: ReturnType<typeof insertRow>) =>
  result.ok ? undefined : result.error;

describe("insertRow", () => {
  it("adds a row with the next id, leaving missing columns empty", () => {
    const result = insertRow(shopDatabase(), "customers", {
      name: "Alan",
      email: "alan@example.com",
    });

    expect(result).toMatchObject({
      ok: true,
      effects: [{ kind: "inserted", table: "customers", id: 3 }],
    });

    expect(
      result.ok && tableRows(result.database.data, "customers").at(-1),
    ).toEqual({
      id: 3,
      name: "Alan",
      email: "alan@example.com",
      city: null,
    });
  });

  it("never reuses the id of a deleted row", () => {
    const deleted = deleteRow(shopDatabase(), "categories", 3);

    const result =
      deleted.ok &&
      insertRow(deleted.database, "categories", { name: "Garden" });

    expect(result).toMatchObject({ ok: true, effects: [{ id: 4 }] });
  });

  it("doesn't change the database it was given", () => {
    const database = shopDatabase();
    const before = JSON.stringify(database);

    insertRow(database, "categories", { name: "Garden" });

    expect(JSON.stringify(database)).toBe(before);
  });

  it.each([
    [
      "a missing required value",
      { email: "x@example.com" },
      '"name" needs a value.',
      "name",
    ],
    [
      "a wrong type",
      { name: 5, email: "x@example.com" },
      '"name" must be text, not 5.',
      "name",
    ],
    [
      "a duplicate unique value",
      { name: "Ada 2", email: "ada@example.com" },
      'Another row already has "ada@example.com" in "email", which must be unique.',
      "email",
    ],
    [
      "an unknown column",
      { name: "X", email: "x@example.com", age: 3 },
      'customers has no column called "age".',
      "age",
    ],
    [
      "an id",
      { id: 9, name: "X", email: "x@example.com" },
      "Ids are set automatically.",
      "id",
    ],
    [
      "an object value",
      { name: { first: "X" }, email: "x@example.com" },
      '"name" can\'t hold that kind of value.',
      "name",
    ],
  ])("refuses %s", (_label, values, message, column) => {
    expect(errorOf(insertRow(shopDatabase(), "customers", values))).toEqual({
      message,
      column,
    });
  });

  it("refuses links to rows that don't exist", () => {
    expect(
      errorOf(
        insertRow(shopDatabase(), "orders", { customer: 99, status: "paid" }),
      ),
    ).toEqual({
      message: '"customer" links to customers row 99, which doesn\'t exist.',
      column: "customer",
    });
  });

  it("refuses links that aren't whole numbers", () => {
    expect(
      errorOf(
        insertRow(shopDatabase(), "orders", { customer: "1", status: "paid" }),
      )?.message,
    ).toBe('"customer" must be a row id, not "1".');
  });

  it("allows several empty values in a unique column", () => {
    const schema = {
      tables: [
        {
          name: "t",
          columns: [
            {
              name: "code",
              type: "text" as const,
              required: false,
              unique: true,
            },
          ],
        },
      ],
    };

    const first = insertRow({ schema, data: {} }, "t", {});
    const second = first.ok && insertRow(first.database, "t", {});

    expect(second).toMatchObject({ ok: true });
  });

  it("refuses unknown tables", () => {
    expect(errorOf(insertRow(shopDatabase(), "nope", {}))?.message).toBe(
      'There\'s no table called "nope".',
    );
  });
});
