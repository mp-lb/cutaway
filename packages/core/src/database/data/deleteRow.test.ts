import { describe, expect, it } from "vitest";
import type { Schema } from "../schema/Schema";
import { buildDatabase } from "../testing/buildDatabase";
import { shopDatabase } from "../testing/shopDatabase";
import type { Database } from "./Data";
import { deleteRow } from "./deleteRow";
import { findDataProblems } from "./findDataProblems";
import { tableRows } from "./tableRows";

const ids = (database: Database, table: string) =>
  tableRows(database.data, table).map(({ id }) => id);

const succeed = (result: ReturnType<typeof deleteRow>) => {
  if (!result.ok) throw new Error(result.error.message);

  return result;
};

describe("deleteRow", () => {
  it("deletes a row nothing links to", () => {
    const { database, effects } = succeed(
      deleteRow(shopDatabase(), "order_items", 1),
    );

    expect(ids(database, "order_items")).toEqual([2, 3]);
    expect(effects).toEqual([{ kind: "deleted", table: "order_items", id: 1 }]);
  });

  it("cascades through chains of links", () => {
    const { database, effects } = succeed(
      deleteRow(shopDatabase(), "customers", 1),
    );

    expect(ids(database, "customers")).toEqual([2]);
    expect(ids(database, "orders")).toEqual([3]);
    expect(ids(database, "order_items")).toEqual([3]);

    const customer = {
      column: "customer",
      target: { table: "customers", id: 1 },
    };

    const order = { column: "order", target: { table: "orders", id: 1 } };

    expect(effects).toEqual([
      { kind: "deleted", table: "customers", id: 1 },
      { kind: "deleted", table: "orders", id: 1, via: customer },
      { kind: "deleted", table: "orders", id: 2, via: customer },
      { kind: "deleted", table: "order_items", id: 1, via: order },
      { kind: "deleted", table: "order_items", id: 2, via: order },
    ]);
  });

  it("refuses while a blocking link points at the row, changing nothing", () => {
    const database = shopDatabase();
    const result = deleteRow(database, "products", 2);

    expect(result).toEqual({
      ok: false,
      error: {
        message:
          'Can\'t delete products row 2: order_items row 2 links to products row 2 through "product", which blocks deletes.',
        blockedBy: [
          { table: "order_items", id: 2 },
          { table: "order_items", id: 3 },
        ],
      },
    });
  });

  it("reports a block found deeper in a cascade", () => {
    const schema: Schema = {
      tables: [
        { name: "a", columns: [] },
        {
          name: "b",
          columns: [
            {
              name: "a",
              type: "link",
              table: "a",
              onDelete: "cascade",
              required: true,
              unique: false,
            },
          ],
        },
        {
          name: "c",
          columns: [
            {
              name: "b",
              type: "link",
              table: "b",
              onDelete: "block",
              required: true,
              unique: false,
            },
          ],
        },
      ],
    };

    const database = buildDatabase(schema, [
      ["a", {}],
      ["b", { a: 1 }],
      ["c", { b: 1 }],
    ]);

    expect(deleteRow(database, "a", 1)).toMatchObject({
      ok: false,
      error: {
        message: expect.stringContaining("c row 1 links to b row 1"),
        blockedBy: [{ table: "c", id: 1 }],
      },
    });
  });

  it("allows a block from a row that is being deleted anyway", () => {
    const schema: Schema = {
      tables: [
        { name: "a", columns: [] },
        {
          name: "b",
          columns: [
            {
              name: "a",
              type: "link",
              table: "a",
              onDelete: "cascade",
              required: true,
              unique: false,
            },
          ],
        },
        {
          name: "c",
          columns: [
            {
              name: "b",
              type: "link",
              table: "b",
              onDelete: "cascade",
              required: true,
              unique: false,
            },
            {
              name: "a",
              type: "link",
              table: "a",
              onDelete: "block",
              required: true,
              unique: false,
            },
          ],
        },
      ],
    };

    const database = buildDatabase(schema, [
      ["a", {}],
      ["b", { a: 1 }],
      ["c", { b: 1, a: 1 }],
    ]);

    const { database: after } = succeed(deleteRow(database, "a", 1));

    expect([ids(after, "a"), ids(after, "b"), ids(after, "c")]).toEqual([
      [],
      [],
      [],
    ]);
  });

  it("clears optional links", () => {
    const { database, effects } = succeed(
      deleteRow(shopDatabase(), "categories", 2),
    );

    expect(
      tableRows(database.data, "products").map((row) => row.category),
    ).toEqual([1, null, 3]);

    expect(effects).toEqual([
      { kind: "deleted", table: "categories", id: 2 },
      {
        kind: "cleared",
        table: "products",
        id: 2,
        column: "category",
        via: { column: "category", target: { table: "categories", id: 2 } },
      },
    ]);
  });

  it("follows a table that links to itself without looping forever", () => {
    const schema: Schema = {
      tables: [
        {
          name: "employees",
          columns: [
            {
              name: "manager",
              type: "link",
              table: "employees",
              onDelete: "cascade",
              required: false,
              unique: false,
            },
          ],
        },
      ],
    };

    const database = buildDatabase(schema, [
      ["employees", {}],
      ["employees", { manager: 1 }],
      ["employees", { manager: 2 }],
    ]);

    const { database: after } = succeed(deleteRow(database, "employees", 1));

    expect(ids(after, "employees")).toEqual([]);
  });

  it("always leaves data that obeys the schema", () => {
    for (const [table, id] of [
      ["customers", 2],
      ["orders", 1],
      ["categories", 1],
    ] as const) {
      const { database } = succeed(deleteRow(shopDatabase(), table, id));

      expect(findDataProblems(database)).toEqual([]);
    }
  });

  it("refuses rows that don't exist", () => {
    expect(deleteRow(shopDatabase(), "customers", 9)).toMatchObject({
      ok: false,
      error: { message: "There's no customers row 9." },
    });
  });
});
