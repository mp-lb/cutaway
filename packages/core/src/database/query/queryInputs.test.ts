import { describe, expect, it } from "vitest";
import { shopDatabase } from "../testing/shopDatabase";
import { shopSchema } from "../testing/shopSchema";
import type { Query } from "./Query";
import { checkQuery } from "./checkQuery";
import { queryInputs } from "./queryInputs";
import { queryToSql } from "./queryToSql";
import { runQuery } from "./runQuery";

const ordersFor: Query = {
  from: "orders",
  joins: [{ table: "customers", via: { table: "orders", column: "customer" } }],
  filters: [
    {
      table: "customers",
      column: "name",
      operator: "equals",
      value: { input: "name" },
    },
    {
      table: "orders",
      column: "id",
      operator: "at_least",
      value: { input: "from_id" },
    },
  ],
};

const ids = (args: Record<string, unknown>) => {
  const outcome = runQuery(shopDatabase(), ordersFor, args);

  if (!outcome.ok) throw new Error(outcome.problems[0]?.message);

  return outcome.result.rows.map((row) => row[0]);
};

describe("query inputs", () => {
  it("are found from the filters, typed by their columns", () => {
    expect(queryInputs(shopSchema, ordersFor)).toEqual([
      { name: "name", type: "text" },
      { name: "from_id", type: "number" },
    ]);
  });

  it("are filled in when the query runs", () => {
    expect(ids({ name: "Ada", from_id: 1 })).toEqual([1, 2]);
    expect(ids({ name: "Ada", from_id: 2 })).toEqual([2]);
    expect(ids({ name: "Grace", from_id: 1 })).toEqual([3]);
  });

  it("must all be given, with the right type", () => {
    expect(runQuery(shopDatabase(), ordersFor, { from_id: "1" })).toEqual({
      ok: false,
      problems: [
        { message: 'Give a value for input "name".' },
        { message: 'Input "from_id" must be a number.' },
      ],
    });
  });

  it("must be valid names, used for one type", () => {
    const query: Query = {
      ...ordersFor,
      filters: [
        ...ordersFor.filters,
        {
          table: "customers",
          column: "id",
          operator: "equals",
          value: { input: "name" },
        },
        {
          table: "orders",
          column: "status",
          operator: "equals",
          value: { input: "Bad name" },
        },
      ],
    };

    expect(checkQuery(shopSchema, query)).toEqual([
      {
        filter: 2,
        message: 'Input "name" is used for both text and number.',
      },
      {
        filter: 3,
        message: expect.stringContaining(
          `"Bad name" isn't a valid input name.`,
        ),
      },
    ]);
  });

  it("show as named parameters in SQL", () => {
    expect(queryToSql(shopSchema, ordersFor)).toContain(
      "WHERE customers.name = :name\n  AND orders.id >= :from_id;",
    );

    expect(
      queryToSql(shopSchema, {
        from: "customers",
        joins: [],
        filters: [
          {
            table: "customers",
            column: "name",
            operator: "contains",
            value: { input: "search" },
          },
        ],
      }),
    ).toContain("WHERE customers.name LIKE '%' || :search || '%';");
  });
});
