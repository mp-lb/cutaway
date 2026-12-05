import { shopSchema } from "../examples/shopSchema";
import { buildDatabase } from "./buildDatabase";

/**
 * A shop with known rows:
 * - customers 1 (Ada) and 2 (Grace)
 * - orders 1 and 2 for Ada, order 3 for Grace
 * - order items: order 1 has lamp and mug, order 3 has a mug
 * - the lamp is in "Home"; the mug and notebook in "Kitchen"/"Office"
 */
export const shopDatabase = () =>
  buildDatabase(shopSchema, [
    ["categories", { name: "Home" }],
    ["categories", { name: "Kitchen" }],
    ["categories", { name: "Office" }],
    ["customers", { name: "Ada", email: "ada@example.com" }],
    [
      "customers",
      { name: "Grace", email: "grace@example.com", city: "Arlington" },
    ],
    ["products", { name: "Lamp", price: 30, in_stock: true, category: 1 }],
    ["products", { name: "Mug", price: 8, category: 2 }],
    ["products", { name: "Notebook", price: 4, category: 3 }],
    ["orders", { customer: 1, status: "paid" }],
    ["orders", { customer: 1, status: "pending" }],
    ["orders", { customer: 2, status: "shipped" }],
    ["order_items", { order: 1, product: 1, quantity: 1 }],
    ["order_items", { order: 1, product: 2, quantity: 2 }],
    ["order_items", { order: 3, product: 2, quantity: 1 }],
  ]);
