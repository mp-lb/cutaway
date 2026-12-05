import { describe, expect, it } from "vitest";
import { shopQueries } from "../examples/shopQueries";
import { shopSchema } from "../examples/shopSchema";
import type { Query } from "./Query";
import { availableJoins } from "./availableJoins";
import { checkQuery } from "./checkQuery";
import { parseQuery } from "./parseQuery";

const messages = (query: Query) =>
  checkQuery(shopSchema, query).map(({ message }) => message);

const orders: Query = {
  from: "orders",
  joins: [{ table: "customers", via: { table: "orders", column: "customer" } }],
  filters: [],
};

describe("checkQuery", () => {
  it("accepts a valid query", () => {
    expect(
      messages({
        ...orders,
        filters: [
          {
            table: "customers",
            column: "city",
            operator: "equals",
            value: "Osaka",
          },
          { table: "orders", column: "id", operator: "at_least", value: 2 },
          {
            table: "customers",
            column: "city",
            operator: "empty",
            value: null,
          },
        ],
      }),
    ).toEqual([]);
  });

  it("rejects an unknown starting table", () => {
    expect(messages({ from: "nope", joins: [], filters: [] })).toEqual([
      `There's no table called "nope".`,
    ]);
  });

  it("rejects joins that don't connect to the query", () => {
    const problems = checkQuery(shopSchema, {
      from: "customers",
      joins: [
        { table: "products", via: { table: "order_items", column: "product" } },
        { table: "orders", via: { table: "orders", column: "status" } },
        { table: "customers", via: { table: "orders", column: "customer" } },
        { table: "nope", via: { table: "orders", column: "customer" } },
      ],
      filters: [],
    });

    expect(problems).toEqual([
      {
        join: 0,
        message: `order_items.product doesn't connect "products" to the query.`,
      },
      { join: 1, message: "orders.status isn't a link column." },
      { join: 2, message: `"customers" is already in the query.` },
      { join: 3, message: `There's no table called "nope".` },
    ]);
  });

  it("rejects filters that don't fit their column", () => {
    const problems = checkQuery(shopSchema, {
      ...orders,
      filters: [
        { table: "products", column: "name", operator: "equals", value: "x" },
        { table: "orders", column: "nope", operator: "equals", value: "x" },
        { table: "orders", column: "status", operator: "greater", value: "x" },
        { table: "orders", column: "id", operator: "equals", value: "1" },
        { table: "orders", column: "status", operator: "empty", value: "x" },
        { table: "customers", column: "name", operator: "equals", value: null },
      ],
    });

    expect(problems).toEqual([
      { filter: 0, message: `"products" isn't in the query.` },
      { filter: 1, message: "There's no column orders.nope." },
      {
        filter: 2,
        message: `orders.status can't be filtered with "greater".`,
      },
      { filter: 3, message: "The value for orders.id must be a number." },
      { filter: 4, message: `"empty" doesn't take a value.` },
      { filter: 5, message: "The value for customers.name must be text." },
    ]);
  });
});

describe("shopQueries", () => {
  it("are all valid", () => {
    for (const { query } of shopQueries) {
      expect(checkQuery(shopSchema, query)).toEqual([]);
    }
  });
});

describe("parseQuery", () => {
  it("rejects the wrong shape", () => {
    const result = parseQuery(shopSchema, { from: "orders", joins: [] });

    expect(result.ok).toBe(false);
  });

  it("rejects unknown keys", () => {
    const result = parseQuery(shopSchema, {
      from: "orders",
      joins: [],
      filters: [],
      sort: "id",
    });

    expect(result.ok).toBe(false);
  });

  it("accepts a valid query", () => {
    expect(parseQuery(shopSchema, orders)).toEqual({ ok: true, query: orders });
  });
});

describe("availableJoins", () => {
  it("offers links out of the query and links back into it", () => {
    expect(availableJoins(shopSchema, orders)).toEqual([
      { table: "order_items", via: { table: "order_items", column: "order" } },
    ]);

    expect(
      availableJoins(shopSchema, { from: "products", joins: [], filters: [] }),
    ).toEqual([
      { table: "categories", via: { table: "products", column: "category" } },
      {
        table: "order_items",
        via: { table: "order_items", column: "product" },
      },
    ]);
  });
});
