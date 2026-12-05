import type { Column, DeleteRule, Schema } from "../schema/Schema";

const value = (
  name: string,
  type: "number" | "text" | "boolean",
  { required = true, unique = false } = {},
): Column => ({ name, type, required, unique });

const link = (
  name: string,
  table: string,
  onDelete: DeleteRule,
  required = true,
): Column => ({ name, type: "link", table, onDelete, required, unique: false });

/**
 * Crumbs, the example cake shop. Cakes are one of a kind: each row is a real
 * cake in the counter, sold whole or by the slice. Treats are stocked items
 * with a quantity. A customer's order starts as a basket and is placed at
 * checkout.
 *
 * Delete rules:
 * - Deleting a customer deletes their orders and those orders' items.
 * - A cake or treat can't be deleted once it's in an order.
 * - Deleting a flavour is refused while cakes use it, but treats just lose it.
 */
export const cakeShopSchema: Schema = {
  tables: [
    { name: "flavours", columns: [value("name", "text", { unique: true })] },
    {
      name: "cakes",
      columns: [
        value("name", "text", { unique: true }),
        link("flavour", "flavours", "block"),
        value("style", "text"),
        value("topping", "text", { required: false }),
        value("slices", "number"),
        value("slices_left", "number"),
        value("whole_price", "number"),
        value("slice_price", "number"),
      ],
    },
    {
      name: "treats",
      columns: [
        value("name", "text", { unique: true }),
        link("flavour", "flavours", "clear", false),
        value("price", "number"),
        value("in_stock", "number"),
      ],
    },
    {
      name: "customers",
      columns: [
        value("name", "text"),
        value("email", "text", { unique: true }),
      ],
    },
    {
      name: "orders",
      columns: [
        link("customer", "customers", "cascade"),
        value("status", "text"),
      ],
    },
    {
      name: "cake_items",
      columns: [
        link("order", "orders", "cascade"),
        link("cake", "cakes", "block"),
        value("whole", "boolean"),
        value("slices", "number"),
        value("price", "number"),
      ],
    },
    {
      name: "treat_items",
      columns: [
        link("order", "orders", "cascade"),
        link("treat", "treats", "block"),
        value("quantity", "number"),
        value("price", "number"),
      ],
    },
  ],
};
