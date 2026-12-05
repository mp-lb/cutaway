import { describe, expect, it } from "vitest";
import { shopSchema } from "../examples/shopSchema";
import { queryToSql } from "./queryToSql";

describe("queryToSql", () => {
  it("writes a plain select", () => {
    expect(
      queryToSql(shopSchema, { from: "customers", joins: [], filters: [] }),
    ).toBe("SELECT *\nFROM customers;");
  });

  it("writes joins in both directions as left joins", () => {
    expect(
      queryToSql(shopSchema, {
        from: "orders",
        joins: [
          { table: "customers", via: { table: "orders", column: "customer" } },
          {
            table: "order_items",
            via: { table: "order_items", column: "order" },
          },
        ],
        filters: [],
      }),
    ).toBe(
      [
        "SELECT *",
        "FROM orders",
        "LEFT JOIN customers ON customers.id = orders.customer",
        `LEFT JOIN order_items ON order_items."order" = orders.id;`,
      ].join("\n"),
    );
  });

  it("writes every kind of filter", () => {
    expect(
      queryToSql(shopSchema, {
        from: "customers",
        joins: [],
        filters: [
          {
            table: "customers",
            column: "name",
            operator: "equals",
            value: "O'Brien",
          },
          {
            table: "customers",
            column: "email",
            operator: "contains",
            value: "example",
          },
          {
            table: "customers",
            column: "city",
            operator: "empty",
            value: null,
          },
          { table: "customers", column: "id", operator: "at_most", value: 3 },
        ],
      }),
    ).toBe(
      [
        "SELECT *",
        "FROM customers",
        "WHERE customers.name = 'O''Brien'",
        "  AND customers.email LIKE '%example%'",
        "  AND customers.city IS NULL",
        "  AND customers.id <= 3;",
      ].join("\n"),
    );
  });
});
