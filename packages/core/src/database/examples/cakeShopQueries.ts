import type { SavedQuery } from "../query/SavedQuery";

/** Example queries for the cake shop, including the ones its procedures use. */
export const cakeShopQueries: SavedQuery[] = [
  {
    name: "available cakes",
    query: {
      from: "cakes",
      joins: [
        { table: "flavours", via: { table: "cakes", column: "flavour" } },
      ],
      filters: [
        {
          table: "cakes",
          column: "slices left",
          operator: "greater",
          value: 0,
        },
      ],
    },
  },
  {
    name: "cakes by flavour",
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
          column: "slices left",
          operator: "greater",
          value: 0,
        },
      ],
    },
  },
  {
    name: "customer by email",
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
    name: "cake by id",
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
    name: "order by id",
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
    name: "order items",
    query: {
      from: "cake items",
      joins: [{ table: "cakes", via: { table: "cake items", column: "cake" } }],
      filters: [
        {
          table: "cake items",
          column: "order",
          operator: "equals",
          value: { input: "order" },
        },
      ],
    },
  },
  {
    name: "running low",
    query: {
      from: "cakes",
      joins: [],
      filters: [
        {
          table: "cakes",
          column: "slices left",
          operator: "at_most",
          value: 3,
        },
      ],
    },
  },
  {
    name: "cake sales",
    query: {
      from: "cake items",
      joins: [
        { table: "cakes", via: { table: "cake items", column: "cake" } },
        { table: "orders", via: { table: "cake items", column: "order" } },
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
