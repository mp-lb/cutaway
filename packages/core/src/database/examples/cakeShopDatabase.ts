import { buildDatabase } from "../data/buildDatabase";
import { cakeShopSchema } from "./cakeShopSchema";

type CakeRow = [
  name: string,
  flavour: number,
  style: string,
  topping: string | null,
  slices: number,
  slicesLeft: number,
  wholePrice: number,
  slicePrice: number,
];

// Flavours are numbered in this order, starting at 1.
const flavours = [
  "chocolate",
  "vanilla",
  "lemon",
  "red velvet",
  "carrot",
  "strawberry",
  "coffee",
];

const cakes: CakeRow[] = [
  ["Midnight fudge", 1, "layer cake", "chocolate ganache", 12, 12, 60, 6],
  ["Lemon drizzle", 3, "loaf", "lemon glaze", 8, 5, 28, 4.5],
  [
    "Red velvet tower",
    4,
    "layer cake",
    "cream cheese frosting",
    12,
    12,
    64,
    6.5,
  ],
  [
    "Carrot and walnut",
    5,
    "layer cake",
    "cream cheese frosting",
    10,
    3,
    45,
    5.5,
  ],
  [
    "Strawberry cheesecake",
    6,
    "cheesecake",
    "fresh strawberries",
    10,
    10,
    52,
    6,
  ],
  ["Coffee and walnut", 7, "sponge", "coffee buttercream", 8, 0, 36, 5],
  ["Victoria sponge", 2, "sponge", "jam and cream", 8, 8, 32, 4.5],
  ["Chocolate orange bundt", 1, "bundt", "orange glaze", 10, 7, 40, 5],
  ["Lemon meringue tart", 3, "tart", "toasted meringue", 8, 8, 38, 5.5],
  ["Vanilla celebration", 2, "layer cake", "sprinkles", 16, 16, 80, 6],
];

/**
 * Crumbs with its counter stocked and a little history: two placed orders
 * (whose slices have already come out of stock) and one basket that hasn't
 * been checked out yet.
 */
export const cakeShopDatabase = () =>
  buildDatabase(cakeShopSchema, [
    ...flavours.map((name): [string, Record<string, unknown>] => [
      "flavours",
      { name },
    ]),
    ...cakes.map(
      ([
        name,
        flavour,
        style,
        topping,
        slices,
        slicesLeft,
        wholePrice,
        slicePrice,
      ]): [string, Record<string, unknown>] => [
        "cakes",
        {
          name,
          flavour,
          style,
          topping,
          slices,
          "slices left": slicesLeft,
          "whole price": wholePrice,
          "slice price": slicePrice,
        },
      ],
    ),
    ["customers", { name: "Maya Patel", email: "maya@example.com" }],
    ["customers", { name: "Tom Okafor", email: "tom@example.com" }],
    ["customers", { name: "Lena Fischer", email: "lena@example.com" }],
    ["orders", { customer: 1, status: "placed" }],
    ["orders", { customer: 2, status: "placed" }],
    ["orders", { customer: 3, status: "basket" }],
    ["cake items", { order: 1, cake: 2, whole: false, slices: 3, price: 13.5 }],
    ["cake items", { order: 1, cake: 6, whole: true, slices: 8, price: 36 }],
    ["cake items", { order: 2, cake: 4, whole: false, slices: 7, price: 38.5 }],
    ["cake items", { order: 2, cake: 8, whole: false, slices: 3, price: 15 }],
    ["cake items", { order: 3, cake: 1, whole: false, slices: 2, price: 12 }],
  ]);
