import type { SavedQuery } from "../query/SavedQuery";

/** Example queries for the cake shop, including the ones its procedures use. */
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
    name: "cakes_by_flavour",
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
          value: { input: "flavour" },
        },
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
    name: "customer_by_email",
    query: {
      from: "customers",
      joins: [],
      filters: [
        {
          table: "customers",
          column: "email",
          operator: "equals",
          value: { input: "email" },
        },
      ],
    },
  },
  {
    name: "cake_by_id",
    query: {
      from: "cakes",
      joins: [],
      filters: [
        {
          table: "cakes",
          column: "id",
          operator: "equals",
          value: { input: "cake" },
        },
      ],
    },
  },
  {
    name: "order_by_id",
    query: {
      from: "orders",
      joins: [],
      filters: [
        {
          table: "orders",
          column: "id",
          operator: "equals",
          value: { input: "order" },
        },
      ],
    },
  },
  {
    name: "order_items",
    query: {
      from: "cake_items",
      joins: [{ table: "cakes", via: { table: "cake_items", column: "cake" } }],
      filters: [
        {
          table: "cake_items",
          column: "order",
          operator: "equals",
          value: { input: "order" },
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
