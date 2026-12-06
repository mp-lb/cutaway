import type { SavedQuery } from "../query/SavedQuery";

/** Example queries for the cake shop. */
export const cakeShopQueries: SavedQuery[] = [
  {
    name: "available_cakes",
    query: {
      from: "cakes",
      joins: [
        { table: "flavours", via: { table: "cakes", column: "flavour" } },
      ],
      filters: [
        {
          table: "cakes",
          column: "slices_left",
          operator: "greater",
          value: 0,
        },
      ],
    },
  },
  {
    name: "chocolate_cakes",
    query: {
      from: "cakes",
      joins: [
        { table: "flavours", via: { table: "cakes", column: "flavour" } },
      ],
      filters: [
        {
          table: "flavours",
          column: "name",
          operator: "equals",
          value: "chocolate",
        },
      ],
    },
  },
  {
    name: "running_low",
    query: {
      from: "cakes",
      joins: [],
      filters: [
        {
          table: "cakes",
          column: "slices_left",
          operator: "at_most",
          value: 3,
        },
      ],
    },
  },
  {
    name: "cake_sales",
    query: {
      from: "cake_items",
      joins: [
        { table: "cakes", via: { table: "cake_items", column: "cake" } },
        { table: "orders", via: { table: "cake_items", column: "order" } },
        { table: "customers", via: { table: "orders", column: "customer" } },
      ],
      filters: [
        {
          table: "orders",
          column: "status",
          operator: "equals",
          value: "placed",
        },
      ],
    },
  },
];
