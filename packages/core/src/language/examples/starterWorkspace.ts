import type { SerializedWorkspace } from "../compile/SerializedWorkspace";
import {
  addTo,
  column,
  compare,
  emptyList,
  forEach,
  get,
  ifElse,
  input,
  item,
  join,
  length,
  logic,
  math,
  number,
  procedure,
  refuse,
  returns,
  runQuery,
  save,
  saveRow,
  set,
  change,
  boolean,
  text,
  workspace,
} from "./blockBuilders";

/*
 * Crumbs, the example cake shop, built with blocks. See
 * docs/internals/cake-shop.md for the API these procedures implement.
 */

const first = (list: ReturnType<typeof get>) => item(number(1), list);

/** Refuses unless the order exists and is still a basket. Leaves it in `order`. */
const requireBasket = () => [
  set("orders", runQuery("order by id", { order: input("order") })),
  ifElse([
    [
      compare(length(get("orders")), "=", number(0)),
      [refuse(join(text("There's no order "), input("order"), text(".")))],
    ],
  ]),
  set("order", first(get("orders"))),
  ifElse([
    [
      compare(column("status", get("order")), "!=", text("basket")),
      [
        refuse(
          join(
            text("Order "),
            input("order"),
            text(" has already been placed."),
          ),
        ),
      ],
    ],
  ]),
];

/** Refuses unless the cake exists. Leaves it in `cake`. */
const requireCake = () => [
  set("cakes", runQuery("cake by id", { cake: input("cake") })),
  ifElse([
    [
      compare(length(get("cakes")), "=", number(0)),
      [refuse(join(text("There's no cake "), input("cake"), text(".")))],
    ],
  ]),
  set("cake", first(get("cakes"))),
];

const listCakes = procedure(
  "list cakes",
  "",
  returns(runQuery("available cakes")),
);

const findCakes = procedure(
  "find cakes",
  "flavour: text",
  returns(runQuery("cakes by flavour", { flavour: input("flavour") })),
);

const startOrder = procedure(
  "start order",
  "name: text, email: text",
  set("customers", runQuery("customer by email", { email: input("email") })),
  ifElse(
    [
      [
        compare(length(get("customers")), "=", number(0)),
        [
          set(
            "customer",
            saveRow("customers", {
              name: input("name"),
              email: input("email"),
            }),
          ),
        ],
      ],
    ],
    [set("customer", first(get("customers")))],
  ),
  set(
    "order",
    saveRow("orders", {
      customer: column("id", get("customer")),
      status: text("basket"),
    }),
  ),
  returns(column("id", get("order"))),
);

const addSlices = procedure(
  "add slices",
  "order: number, cake: number, slices: number",
  ...requireBasket(),
  ...requireCake(),
  ifElse([
    [
      compare(input("slices"), "<", number(1)),
      [refuse(text("Choose at least 1 slice."))],
    ],
    [
      compare(input("slices"), ">", column("slices left", get("cake"))),
      [
        refuse(
          join(
            text("Sorry, only "),
            column("slices left", get("cake")),
            text(" slices of "),
            column("name", get("cake")),
            text(" are left."),
          ),
        ),
      ],
    ],
  ]),
  save("cake items", {
    order: input("order"),
    cake: input("cake"),
    whole: boolean(false),
    slices: input("slices"),
    price: math(input("slices"), "*", column("slice price", get("cake"))),
  }),
  returns(
    join(
      text("Added "),
      input("slices"),
      text(" slices of "),
      column("name", get("cake")),
      text("."),
    ),
  ),
);

const addWholeCake = procedure(
  "add whole cake",
  "order: number, cake: number",
  ...requireBasket(),
  ...requireCake(),
  ifElse([
    [
      compare(
        column("slices left", get("cake")),
        "!=",
        column("slices", get("cake")),
      ),
      [
        refuse(
          join(
            text("Sorry, "),
            column("name", get("cake")),
            text(" has been cut, so it's only sold by the slice."),
          ),
        ),
      ],
    ],
  ]),
  save("cake items", {
    order: input("order"),
    cake: input("cake"),
    whole: boolean(true),
    slices: column("slices", get("cake")),
    price: column("whole price", get("cake")),
  }),
  returns(join(text("Added a whole "), column("name", get("cake")), text("."))),
);

const viewOrder = procedure(
  "view order",
  "order: number",
  set("orders", runQuery("order by id", { order: input("order") })),
  ifElse([
    [
      compare(length(get("orders")), "=", number(0)),
      [refuse(join(text("There's no order "), input("order"), text(".")))],
    ],
  ]),
  set("lines", emptyList()),
  set("total", number(0)),
  forEach(
    "item",
    runQuery("order items", { order: input("order") }),
    ifElse(
      [
        [
          column("whole", get("item")),
          [
            addTo(
              "lines",
              join(
                text("A whole "),
                column("cakes.name", get("item")),
                text(": "),
                column("price", get("item")),
              ),
            ),
          ],
        ],
      ],
      [
        addTo(
          "lines",
          join(
            column("slices", get("item")),
            text(" slices of "),
            column("cakes.name", get("item")),
            text(": "),
            column("price", get("item")),
          ),
        ),
      ],
    ),
    change("total", column("price", get("item"))),
  ),
  addTo("lines", join(text("Total: "), get("total"))),
  addTo(
    "lines",
    join(text("Status: "), column("status", first(get("orders")))),
  ),
  returns(get("lines")),
);

const checkout = procedure(
  "checkout",
  "order: number",
  ...requireBasket(),
  set("items", runQuery("order items", { order: input("order") })),
  ifElse([
    [
      compare(length(get("items")), "=", number(0)),
      [refuse(text("The basket is empty."))],
    ],
  ]),
  set("total", number(0)),
  // Stock is checked again here, because someone else may have bought it
  // since it went in the basket. If any cake is short, the whole checkout is
  // refused and nothing is saved.
  forEach(
    "item",
    get("items"),
    set(
      "cake",
      first(runQuery("cake by id", { cake: column("cake", get("item")) })),
    ),
    ifElse([
      [
        logic(
          compare(
            column("slices", get("item")),
            ">",
            column("slices left", get("cake")),
          ),
          "OR",
          logic(
            column("whole", get("item")),
            "AND",
            compare(
              column("slices left", get("cake")),
              "!=",
              column("slices", get("cake")),
            ),
          ),
        ),
        [
          refuse(
            join(
              text("Sorry, "),
              column("name", get("cake")),
              text(" has sold out since it went in the basket."),
            ),
          ),
        ],
      ],
    ]),
    save("cakes", {
      id: column("id", get("cake")),
      "slices left": math(
        column("slices left", get("cake")),
        "-",
        column("slices", get("item")),
      ),
    }),
    change("total", column("price", get("item"))),
  ),
  save("orders", { id: input("order"), status: text("placed") }),
  returns(
    join(
      text("Order "),
      input("order"),
      text(" is placed. Total: "),
      get("total"),
    ),
  ),
);

const procedures = [
  listCakes,
  findCakes,
  startOrder,
  addSlices,
  addWholeCake,
  viewOrder,
  checkout,
];

/**
 * The example program new visitors start with: the Crumbs cake shop. The
 * editor stacks the procedures once it knows how tall they render.
 */
export const starterWorkspace: SerializedWorkspace = workspace(procedures, [
  "cake",
  "cakes",
  "customer",
  "customers",
  "item",
  "items",
  "lines",
  "order",
  "orders",
  "total",
]);
