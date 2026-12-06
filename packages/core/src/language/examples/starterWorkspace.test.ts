import { describe, expect, it } from "vitest";
import type { Database } from "../../database/data/Data";
import { tableRows } from "../../database/data/tableRows";
import { cakeShopDatabase } from "../../database/examples/cakeShopDatabase";
import { cakeShopQueries } from "../../database/examples/cakeShopQueries";
import { compileWorkspace } from "../compile/compileWorkspace";
import { runProcedure } from "../run/runProcedure";
import { starterWorkspace } from "./starterWorkspace";

/*
 * The blocks people see when they first open Cutaway are the Crumbs cake
 * shop. They must compile cleanly and implement its API against the example
 * database, as described in docs/internals/cake-shop.md.
 */

const { program, problems } = compileWorkspace(starterWorkspace);

/** A shop whose database carries over from one call to the next. */
const openShop = () => {
  let database: Database = cakeShopDatabase();

  return {
    call: (name: string, args: Record<string, unknown> = {}) => {
      const result = runProcedure(program, name, args, {
        database,
        queries: cakeShopQueries,
      });

      if (result.ok && result.database) database = result.database;

      return result;
    },
    rows: (table: string) => tableRows(database.data, table),
  };
};

const refusal = (message: string) => ({
  ok: false,
  error: { message, refused: true },
});

describe("the starter workspace", () => {
  it("compiles every procedure without problems", () => {
    expect(problems).toEqual([]);
    expect(program.procedures.map(({ name }) => name)).toEqual([
      "list cakes",
      "find cakes",
      "start order",
      "add slices",
      "add whole cake",
      "view order",
      "checkout",
    ]);
  });

  it("lists available cakes and finds them by flavour", () => {
    const shop = openShop();
    const all = shop.call("list cakes");
    const chocolate = shop.call("find cakes", { flavour: "chocolate" });

    expect(all.ok && Array.isArray(all.value) && all.value.length).toBe(9);
    expect(chocolate).toMatchObject({
      ok: true,
      value: [{ name: "Midnight fudge" }, { name: "Chocolate orange bundt" }],
    });
  });

  it("starts orders, reusing customers by email", () => {
    const shop = openShop();

    expect(
      shop.call("start order", { name: "Sam", email: "sam@example.com" }),
    ).toMatchObject({ ok: true, value: 4 });

    expect(
      shop.call("start order", { name: "Tom", email: "tom@example.com" }),
    ).toMatchObject({ ok: true, value: 5 });

    expect(shop.rows("customers")).toHaveLength(4);
    expect(shop.rows("orders").at(-1)).toMatchObject({
      customer: 2,
      status: "basket",
    });
  });

  it("runs the demo: slices and a whole cake, then checkout", () => {
    const shop = openShop();

    shop.call("start order", { name: "Sam", email: "sam@example.com" });

    expect(shop.call("add slices", { order: 4, cake: 1, slices: 2 })).toEqual(
      expect.objectContaining({
        ok: true,
        value: "Added 2 slices of Midnight fudge.",
      }),
    );

    expect(shop.call("add whole cake", { order: 4, cake: 9 })).toMatchObject({
      ok: true,
      value: "Added a whole Lemon meringue tart.",
    });

    // Nothing comes out of stock until checkout.
    expect(shop.rows("cakes")[0]?.["slices left"]).toBe(12);

    expect(shop.call("view order", { order: 4 })).toMatchObject({
      ok: true,
      value: [
        "2 slices of Midnight fudge: 12",
        "A whole Lemon meringue tart: 38",
        "Total: 50",
        "Status: basket",
      ],
    });

    expect(shop.call("checkout", { order: 4 })).toMatchObject({
      ok: true,
      value: "Order 4 is placed. Total: 50",
    });

    expect(shop.rows("cakes")[0]?.["slices left"]).toBe(10);
    expect(shop.rows("cakes")[8]?.["slices left"]).toBe(0);
    expect(shop.rows("orders")[3]?.status).toBe("placed");
  });

  it("refuses what the shop can't do", () => {
    const shop = openShop();

    shop.call("start order", { name: "Sam", email: "sam@example.com" });

    expect(
      shop.call("add slices", { order: 4, cake: 4, slices: 5 }),
    ).toMatchObject(
      refusal("Sorry, only 3 slices of Carrot and walnut are left."),
    );

    expect(
      shop.call("add slices", { order: 4, cake: 1, slices: 0 }),
    ).toMatchObject(refusal("Choose at least 1 slice."));

    expect(shop.call("add whole cake", { order: 4, cake: 2 })).toMatchObject(
      refusal(
        "Sorry, Lemon drizzle has been cut, so it's only sold by the slice.",
      ),
    );

    expect(
      shop.call("add slices", { order: 1, cake: 1, slices: 1 }),
    ).toMatchObject(refusal("Order 1 has already been placed."));

    expect(
      shop.call("add slices", { order: 4, cake: 99, slices: 1 }),
    ).toMatchObject(refusal("There's no cake 99."));

    expect(shop.call("checkout", { order: 4 })).toMatchObject(
      refusal("The basket is empty."),
    );
  });

  it("refuses a checkout when someone else bought the cake first, saving nothing", () => {
    const shop = openShop();

    shop.call("start order", { name: "Sam", email: "sam@example.com" });
    shop.call("start order", { name: "Ada", email: "ada@example.com" });
    shop.call("add slices", { order: 4, cake: 2, slices: 1 });
    shop.call("add slices", { order: 4, cake: 4, slices: 3 });
    shop.call("add slices", { order: 5, cake: 4, slices: 2 });

    expect(shop.call("checkout", { order: 5 })).toMatchObject({ ok: true });

    const before = shop.rows("cakes");

    expect(shop.call("checkout", { order: 4 })).toMatchObject(
      refusal(
        "Sorry, Carrot and walnut has sold out since it went in the basket.",
      ),
    );

    // Lemon drizzle came before the carrot cake, but its slices are back too.
    expect(shop.rows("cakes")).toEqual(before);
    expect(shop.rows("orders")[3]?.status).toBe("basket");
  });
});
