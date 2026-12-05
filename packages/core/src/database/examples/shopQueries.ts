import type { SavedQuery } from "../query/SavedQuery";

/** Example queries for the shop schema. */
export const shopQueries: SavedQuery[] = [
  {
    name: "orders_with_customers",
    query: {
      from: "orders",
      joins: [
        { table: "customers", via: { table: "orders", column: "customer" } },
      ],
      filters: [],
    },
  },
  {
    name: "order_lines",
    query: {
      from: "order_items",
      joins: [
        { table: "orders", via: { table: "order_items", column: "order" } },
        { table: "products", via: { table: "order_items", column: "product" } },
      ],
      filters: [],
    },
  },
  {
    name: "never_ordered",
    query: {
      from: "products",
      joins: [
        {
          table: "order_items",
          via: { table: "order_items", column: "product" },
        },
      ],
      filters: [
        { table: "order_items", column: "id", operator: "empty", value: null },
      ],
    },
  },
];
