import { describe, expect, it } from "vitest";
import { deleteRow } from "../data/deleteRow";
import { findDataProblems } from "../data/findDataProblems";
import { tableRows } from "../data/tableRows";
import { checkQuery } from "../query/checkQuery";
import { runQuery } from "../query/runQuery";
import { checkSchema } from "../schema/checkSchema";
import { cakeShopDatabase } from "./cakeShopDatabase";
import { cakeShopQueries } from "./cakeShopQueries";
import { cakeShopSchema } from "./cakeShopSchema";

const rowCount = (name: string, args: Record<string, unknown> = {}) => {
  const query = cakeShopQueries.find((saved) => saved.name === name)?.query;

  if (!query) throw new Error(`No query ${name}`);

  const outcome = runQuery(cakeShopDatabase(), query, args);

  if (!outcome.ok) throw new Error(outcome.problems[0]?.message);

  return outcome.result.rows.length;
};

describe("the cake shop example", () => {
  it("has a valid schema and data", () => {
    expect(checkSchema(cakeShopSchema)).toEqual([]);
    expect(findDataProblems(cakeShopDatabase())).toEqual([]);
  });

  it("has ten one-of-a-kind cakes, each cheaper whole than by the slice", () => {
    const cakes = tableRows(cakeShopDatabase().data, "cakes");

    expect(cakes).toHaveLength(10);

    for (const cake of cakes) {
      expect(Number(cake.whole_price)).toBeLessThan(
        Number(cake.slices) * Number(cake.slice_price),
      );

      expect(Number(cake.slices_left)).toBeLessThanOrEqual(Number(cake.slices));
    }
  });

  it("has stock that matches its placed orders", () => {
    const { data } = cakeShopDatabase();
    const cakes = tableRows(data, "cakes");

    const placed = new Set(
      tableRows(data, "orders")
        .filter(({ status }) => status === "placed")
        .map(({ id }) => id),
    );

    for (const cake of cakes) {
      const sold = tableRows(data, "cake_items")
        .filter(
          (item) => item.cake === cake.id && placed.has(Number(item.order)),
        )
        .reduce((total, item) => total + Number(item.slices), 0);

      expect(Number(cake.slices_left)).toBe(Number(cake.slices) - sold);
    }
  });

  it("has example queries that all run", () => {
    for (const { query } of cakeShopQueries) {
      expect(checkQuery(cakeShopSchema, query)).toEqual([]);
    }

    expect(rowCount("available_cakes")).toBe(9);
    expect(rowCount("cakes_by_flavour", { flavour: "chocolate" })).toBe(2);
    expect(rowCount("cakes_by_flavour", { flavour: "coffee" })).toBe(0);
    expect(rowCount("customer_by_email", { email: "tom@example.com" })).toBe(1);
    expect(rowCount("order_items", { order: 1 })).toBe(2);
    expect(rowCount("running_low")).toBe(2);
    expect(rowCount("cake_sales")).toBe(4);
  });

  it("protects ordered cakes and cascades a customer's orders", () => {
    expect(deleteRow(cakeShopDatabase(), "cakes", 2).ok).toBe(false);

    const result = deleteRow(cakeShopDatabase(), "customers", 1);

    // Maya, her order and its two cake items.
    expect(result.ok && result.effects).toHaveLength(4);
  });
});
