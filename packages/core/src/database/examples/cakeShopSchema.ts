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
 * cake in the counter, sold whole or by the slice. A customer's order starts
 * as a basket and is placed at checkout.
 *
 * Delete rules:
 * - Deleting a customer deletes their orders and those orders' items.
 * - A cake can't be deleted once it's in an order.
 * - A flavour can't be deleted while a cake uses it.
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
  ],
};
