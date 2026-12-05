import { describe, expect, it } from "vitest";
import type { CellValue } from "../data/Data";
import type { Schema } from "../schema/Schema";
import { buildDatabase } from "../testing/buildDatabase";
import { shopDatabase } from "../testing/shopDatabase";
import type { Query, QueryFilter, QueryJoin } from "./Query";
import type { QueryResult } from "./QueryResult";
import { maxQueryRows, runQuery } from "./runQuery";

const query = (
  from: string,
  joins: QueryJoin[] = [],
  filters: QueryFilter[] = [],
): Query => ({ from, joins, filters });

const join = (table: string, via: string): QueryJoin => {
  const [viaTable = "", column = ""] = via.split(".");

  return { table, via: { table: viaTable, column } };
};

const filter = (
  ref: string,
  operator: QueryFilter["operator"],
  value: CellValue = null,
): QueryFilter => {
  const [table = "", column = ""] = ref.split(".");

  return { table, column, operator, value };
};

const run = (q: Query): QueryResult => {
  const outcome = runQuery(shopDatabase(), q);

  if (!outcome.ok) throw new Error(outcome.problems[0]?.message);

  return outcome.result;
};

/** The values in one column of a result, by `table.column`. */
const cells = (result: QueryResult, ref: string): CellValue[] => {
  const index = result.columns.findIndex(
    ({ table, column }) => `${table}.${column}` === ref,
  );

  if (index < 0) throw new Error(`No column ${ref}`);

  return result.rows.map((row) => row[index] ?? null);
};

describe("runQuery", () => {
  it("returns every row of a table, id first", () => {
    const result = run(query("customers"));

    expect(result.columns).toEqual([
      { table: "customers", column: "id" },
      { table: "customers", column: "name" },
      { table: "customers", column: "email" },
      { table: "customers", column: "city" },
    ]);

    expect(result.rows).toEqual([
      [1, "Ada", "ada@example.com", null],
      [2, "Grace", "grace@example.com", "Arlington"],
    ]);

    expect(result.truncated).toBe(false);
  });

  describe("filters", () => {
    it("matches text exactly", () => {
      const result = run(
        query("customers", [], [filter("customers.name", "equals", "Ada")]),
      );

      expect(cells(result, "customers.id")).toEqual([1]);
    });

    it("finds text containing a value, ignoring case", () => {
      const result = run(
        query("products", [], [filter("products.name", "contains", "UG")]),
      );

      expect(cells(result, "products.name")).toEqual(["Mug"]);
    });

    it("compares numbers", () => {
      const at = (operator: QueryFilter["operator"]) =>
        cells(
          run(query("products", [], [filter("products.price", operator, 8)])),
          "products.name",
        );

      expect(at("equals")).toEqual(["Mug"]);
      expect(at("not_equals")).toEqual(["Lamp", "Notebook"]);
      expect(at("greater")).toEqual(["Lamp"]);
      expect(at("at_least")).toEqual(["Lamp", "Mug"]);
      expect(at("less")).toEqual(["Notebook"]);
      expect(at("at_most")).toEqual(["Mug", "Notebook"]);
    });

    it("filters on ids and booleans", () => {
      expect(
        cells(
          run(query("orders", [], [filter("orders.id", "greater", 1)])),
          "orders.id",
        ),
      ).toEqual([2, 3]);

      expect(
        cells(
          run(
            query(
              "products",
              [],
              [filter("products.in_stock", "equals", true)],
            ),
          ),
          "products.name",
        ),
      ).toEqual(["Lamp"]);
    });

    it("finds empty and filled cells", () => {
      const city = (operator: QueryFilter["operator"]) =>
        cells(
          run(query("customers", [], [filter("customers.city", operator)])),
          "customers.name",
        );

      expect(city("empty")).toEqual(["Ada"]);
      expect(city("not_empty")).toEqual(["Grace"]);
    });

    it("never matches an empty cell with a comparison, like SQL", () => {
      const result = run(
        query(
          "customers",
          [],
          [filter("customers.city", "not_equals", "Arlington")],
        ),
      );

      expect(result.rows).toEqual([]);
    });

    it("keeps only rows that pass every filter", () => {
      const result = run(
        query(
          "products",
          [],
          [
            filter("products.price", "at_least", 5),
            filter("products.name", "contains", "m"),
          ],
        ),
      );

      expect(cells(result, "products.name")).toEqual(["Lamp", "Mug"]);
    });
  });

  describe("joins", () => {
    it("follows a link forward to the row it points at", () => {
      const result = run(
        query("orders", [join("customers", "orders.customer")]),
      );

      expect(result.columns.map(({ table }) => table)).toEqual([
        "orders",
        "orders",
        "orders",
        "customers",
        "customers",
        "customers",
        "customers",
      ]);

      expect(cells(result, "orders.id")).toEqual([1, 2, 3]);
      expect(cells(result, "customers.name")).toEqual(["Ada", "Ada", "Grace"]);
    });

    it("follows a link back, making a row for each match", () => {
      const result = run(
        query("customers", [join("orders", "orders.customer")]),
      );

      expect(cells(result, "customers.name")).toEqual(["Ada", "Ada", "Grace"]);
      expect(cells(result, "orders.status")).toEqual([
        "paid",
        "pending",
        "shipped",
      ]);
    });

    it("keeps rows with no match, with the joined columns empty", () => {
      const result = run(
        query("products", [join("order_items", "order_items.product")]),
      );

      expect(cells(result, "products.name")).toEqual([
        "Lamp",
        "Mug",
        "Mug",
        "Notebook",
      ]);

      expect(cells(result, "order_items.id")).toEqual([1, 2, 3, null]);
      expect(cells(result, "order_items.quantity")).toEqual([1, 2, 1, null]);
    });

    it("keeps rows whose link is empty", () => {
      const schema: Schema = {
        tables: [
          { name: "teams", columns: [] },
          {
            name: "players",
            columns: [
              {
                name: "team",
                type: "link",
                table: "teams",
                onDelete: "clear",
                required: false,
                unique: false,
              },
            ],
          },
        ],
      };

      const database = buildDatabase(schema, [
        ["teams", {}],
        ["players", { team: 1 }],
        ["players", { team: null }],
      ]);

      const outcome = runQuery(
        database,
        query("players", [join("teams", "players.team")]),
      );

      expect(outcome.ok && outcome.result.rows).toEqual([
        [1, 1, 1],
        [2, null, null],
      ]);
    });

    it("finds rows with nothing linking to them", () => {
      const neverOrdered = run(
        query(
          "products",
          [join("order_items", "order_items.product")],
          [filter("order_items.quantity", "empty")],
        ),
      );

      expect(cells(neverOrdered, "products.name")).toEqual(["Notebook"]);
    });

    it("filters on a joined table", () => {
      const result = run(
        query(
          "orders",
          [join("customers", "orders.customer")],
          [filter("customers.name", "equals", "Grace")],
        ),
      );

      expect(cells(result, "orders.id")).toEqual([3]);
    });

    it("chains joins through several tables", () => {
      const result = run(
        query(
          "order_items",
          [
            join("orders", "order_items.order"),
            join("customers", "orders.customer"),
            join("products", "order_items.product"),
          ],
          [filter("customers.name", "equals", "Ada")],
        ),
      );

      expect(cells(result, "order_items.id")).toEqual([1, 2]);
      expect(cells(result, "products.name")).toEqual(["Lamp", "Mug"]);
    });
  });

  it("returns problems instead of running an invalid query", () => {
    const outcome = runQuery(shopDatabase(), query("nope"));

    expect(outcome).toEqual({
      ok: false,
      problems: [{ message: `There's no table called "nope".` }],
    });
  });

  it("stops at the most rows a query may return", () => {
    const schema: Schema = { tables: [{ name: "things", columns: [] }] };

    const inserts = Array.from(
      { length: maxQueryRows + 5 },
      (): [string, Record<string, unknown>] => ["things", {}],
    );

    const outcome = runQuery(buildDatabase(schema, inserts), query("things"));

    expect(outcome.ok && outcome.result.rows.length).toBe(maxQueryRows);
    expect(outcome.ok && outcome.result.truncated).toBe(true);
  });
});
