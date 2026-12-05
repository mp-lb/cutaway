import type { Schema } from "../schema/Schema";

const column = (
  name: string,
  type: "number" | "text" | "boolean",
  required = false,
  unique = false,
) => ({
  name,
  type,
  required,
  unique,
});

/**
 * The example design new visitors start with: a small shop that uses all
 * three delete rules.
 * - Deleting a customer deletes their orders, and those orders' items (cascade).
 * - A product can't be deleted while an order item uses it (block).
 * - Deleting a category leaves its products without one (clear).
 */
export const shopSchema: Schema = {
  tables: [
    { name: "categories", columns: [column("name", "text", true, true)] },
    {
      name: "customers",
      columns: [
        column("name", "text", true),
        column("email", "text", true, true),
        column("city", "text"),
      ],
    },
    {
      name: "products",
      columns: [
        column("name", "text", true),
        column("price", "number", true),
        column("in_stock", "boolean"),
        {
          name: "category",
          type: "link",
          table: "categories",
          onDelete: "clear",
          required: false,
          unique: false,
        },
      ],
    },
    {
      name: "orders",
      columns: [
        {
          name: "customer",
          type: "link",
          table: "customers",
          onDelete: "cascade",
          required: true,
          unique: false,
        },
        column("status", "text", true),
      ],
    },
    {
      name: "order_items",
      columns: [
        {
          name: "order",
          type: "link",
          table: "orders",
          onDelete: "cascade",
          required: true,
          unique: false,
        },
        {
          name: "product",
          type: "link",
          table: "products",
          onDelete: "block",
          required: true,
          unique: false,
        },
        column("quantity", "number", true),
      ],
    },
  ],
};
