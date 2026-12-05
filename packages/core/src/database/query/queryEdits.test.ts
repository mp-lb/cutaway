import { describe, expect, it } from "vitest";
import { shopSchema } from "../examples/shopSchema";
import type { Query } from "./Query";
import { removeQueryJoin } from "./removeQueryJoin";
import { renameColumnInQuery } from "./renameColumnInQuery";
import { renameTableInQuery } from "./renameTableInQuery";

const itemsOfAda: Query = {
  from: "order_items",
  joins: [
    { table: "orders", via: { table: "order_items", column: "order" } },
    { table: "customers", via: { table: "orders", column: "customer" } },
    { table: "products", via: { table: "order_items", column: "product" } },
  ],
  filters: [
    { table: "customers", column: "name", operator: "equals", value: "Ada" },
    { table: "products", column: "price", operator: "greater", value: 5 },
  ],
};

describe("renameTableInQuery", () => {
  it("renames the table everywhere", () => {
    const renamed = renameTableInQuery(itemsOfAda, "orders", "purchases");

    expect(renamed.joins[0]).toEqual({
      table: "purchases",
      via: { table: "order_items", column: "order" },
    });

    expect(renamed.joins[1]?.via).toEqual({
      table: "purchases",
      column: "customer",
    });

    expect(renamed.filters).toEqual(itemsOfAda.filters);
    expect(renameTableInQuery(itemsOfAda, "order_items", "lines").from).toBe(
      "lines",
    );
  });
});

describe("renameColumnInQuery", () => {
  it("renames the column only on its own table", () => {
    const renamed = renameColumnInQuery(
      itemsOfAda,
      "customers",
      "name",
      "full_name",
    );

    expect(renamed.filters[0]?.column).toBe("full_name");
    expect(renamed.filters[1]?.column).toBe("price");

    const links = renameColumnInQuery(
      itemsOfAda,
      "orders",
      "customer",
      "buyer",
    );

    expect(links.joins[1]?.via).toEqual({ table: "orders", column: "buyer" });
  });
});

describe("removeQueryJoin", () => {
  it("removes joins and filters that depended on the removed join", () => {
    expect(removeQueryJoin(shopSchema, itemsOfAda, 0)).toEqual({
      from: "order_items",
      joins: [itemsOfAda.joins[2]],
      filters: [itemsOfAda.filters[1]],
    });
  });

  it("keeps everything else", () => {
    expect(removeQueryJoin(shopSchema, itemsOfAda, 2)).toEqual({
      from: "order_items",
      joins: itemsOfAda.joins.slice(0, 2),
      filters: [itemsOfAda.filters[0]],
    });
  });
});
