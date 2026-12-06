import { describe, expect, it } from "vitest";
import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { tableRows } from "../data/tableRows";
import { findTable } from "../schema/findTable";
import type { Column } from "../schema/Schema";
import { shopDatabase } from "../testing/shopDatabase";
import { addColumn } from "./addColumn";
import { addTable } from "./addTable";
import { removeColumn } from "./removeColumn";
import { removeTable } from "./removeTable";
import { renameTable } from "./renameTable";
import { updateColumn } from "./updateColumn";

const text = (name: string, rules: Partial<Column> = {}): Column =>
  ({
    name,
    type: "text",
    required: false,
    unique: false,
    ...rules,
  }) as Column;

const succeed = (result: ChangeResult): Database => {
  if (!result.ok) throw new Error(result.error.message);

  return result.database;
};

const failure = (result: ChangeResult) =>
  result.ok ? undefined : result.error.message;

describe("schema edits", () => {
  describe("tables", () => {
    it("adds an empty table", () => {
      const database = succeed(addTable(shopDatabase(), "reviews"));

      expect(findTable(database.schema, "reviews")).toEqual({
        name: "reviews",
        columns: [],
      });

      expect(database.data.reviews).toEqual({ nextId: 1, rows: [] });
    });

    it("refuses invalid or taken names", () => {
      expect(failure(addTable(shopDatabase(), "my-table"))).toContain(
        "isn't a valid table name",
      );

      expect(failure(addTable(shopDatabase(), "orders"))).toBe(
        'There\'s already a table called "orders".',
      );
    });

    it("renames a table, its data and the links pointing at it", () => {
      const database = succeed(
        renameTable(shopDatabase(), "customers", "clients"),
      );

      expect(findTable(database.schema, "orders")?.columns[0]).toMatchObject({
        table: "clients",
      });

      expect(tableRows(database.data, "clients")).toHaveLength(2);
      expect(database.data.customers).toBeUndefined();
    });

    it("refuses removing a table other tables link to", () => {
      expect(failure(removeTable(shopDatabase(), "customers"))).toBe(
        'orders links to this table through "customer". Remove or change that link first.',
      );
    });

    it("removes a table and its rows", () => {
      const database = succeed(removeTable(shopDatabase(), "order_items"));

      expect(findTable(database.schema, "order_items")).toBeUndefined();
      expect(database.data.order_items).toBeUndefined();
    });
  });

  describe("columns", () => {
    it("adds an optional column, empty in existing rows", () => {
      const database = succeed(
        addColumn(shopDatabase(), "customers", text("phone")),
      );

      expect(
        tableRows(database.data, "customers").map((row) => row.phone),
      ).toEqual([null, null]);
    });

    it("refuses a required column on a table with rows, but allows it on an empty one", () => {
      expect(
        failure(
          addColumn(
            shopDatabase(),
            "customers",
            text("phone", { required: true }),
          ),
        ),
      ).toBe(
        'Existing data doesn\'t fit: customers row 1: "phone" needs a value.',
      );

      const withTable = succeed(addTable(shopDatabase(), "notes"));

      expect(
        addColumn(withTable, "notes", text("body", { required: true })).ok,
      ).toBe(true);
    });

    it("renames a column, keeping its values", () => {
      const database = succeed(
        updateColumn(shopDatabase(), "customers", "city", text("town")),
      );

      expect(
        tableRows(database.data, "customers").map((row) => row.town),
      ).toEqual([null, "Arlington"]);

      expect(tableRows(database.data, "customers")[0]).not.toHaveProperty(
        "city",
      );
    });

    it("converts values when the type changes", () => {
      const database = succeed(
        updateColumn(
          shopDatabase(),
          "products",
          "price",
          text("price", { required: true }),
        ),
      );

      expect(
        tableRows(database.data, "products").map((row) => row.price),
      ).toEqual(["30", "8", "4"]);

      const back = succeed(
        updateColumn(database, "products", "price", {
          name: "price",
          type: "number",
          required: true,
          unique: false,
        }),
      );

      expect(tableRows(back.data, "products").map((row) => row.price)).toEqual([
        30, 8, 4,
      ]);
    });

    it("refuses a type change that existing values don't fit", () => {
      expect(
        failure(
          updateColumn(shopDatabase(), "customers", "name", {
            name: "name",
            type: "number",
            required: true,
            unique: false,
          }),
        ),
      ).toBe(
        'Existing data doesn\'t fit: customers row 1: "name" must be a number, not "Ada".',
      );
    });

    it("refuses making a column unique while it has duplicates", () => {
      expect(
        failure(
          updateColumn(
            shopDatabase(),
            "orders",
            "status",
            text("status", { required: true }),
          ),
        ),
      ).toBeUndefined();

      expect(
        failure(
          updateColumn(shopDatabase(), "order_items", "quantity", {
            name: "quantity",
            type: "number",
            required: true,
            unique: true,
          }),
        ),
      ).toContain("which must be unique");
    });

    it("refuses turning a column into a link when its values aren't row ids", () => {
      expect(
        failure(
          updateColumn(shopDatabase(), "products", "price", {
            name: "price",
            type: "link",
            table: "customers",
            onDelete: "block",
            required: true,
            unique: false,
          }),
        ),
      ).toContain("which doesn't exist");
    });

    it("removes a column and its values", () => {
      const database = succeed(
        removeColumn(shopDatabase(), "customers", "city"),
      );

      expect(
        findTable(database.schema, "customers")?.columns.map(
          ({ name }) => name,
        ),
      ).toEqual(["name", "email"]);

      expect(tableRows(database.data, "customers")[1]).toEqual({
        id: 2,
        name: "Grace",
        email: "grace@example.com",
      });
    });
  });
});
