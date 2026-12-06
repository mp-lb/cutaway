import { describe, expect, it } from "vitest";
import { tableRows } from "../../database/data/tableRows";
import { cakeShopDatabase } from "../../database/examples/cakeShopDatabase";
import { cakeShopQueries } from "../../database/examples/cakeShopQueries";
import { compileWorkspace } from "../compile/compileWorkspace";
import {
  column,
  empty,
  input,
  item,
  join,
  number,
  procedure,
  refuse,
  returns,
  runQuery,
  save,
  saveRow,
  set,
  get,
  text,
  workspace,
} from "../examples/blockBuilders";
import type { Program } from "../dsl/Program";
import { runProcedure } from "./runProcedure";

const compile = (...blocks: Parameters<typeof workspace>[0]): Program => {
  const { program, problems } = compileWorkspace(
    workspace(blocks, ["cake", "order"]),
  );

  if (problems.length > 0) throw new Error(problems[0]?.message);

  return program;
};

const call = (
  program: Program,
  args: Record<string, unknown> = {},
  database = cakeShopDatabase(),
) =>
  runProcedure(program, "test", args, {
    database,
    queries: cakeShopQueries,
  });

const firstCake = (flavour: string) =>
  item(number(1), runQuery("cakes by flavour", { flavour: text(flavour) }));

describe("database blocks", () => {
  it("run saved queries with inputs and read columns from rows", () => {
    const program = compile(
      procedure(
        "test",
        "flavour: text",
        set(
          "cake",
          item(
            number(1),
            runQuery("cakes by flavour", { flavour: input("flavour") }),
          ),
        ),
        returns(
          join(
            column("name", get("cake")),
            text(" is "),
            column("flavours.name", get("cake")),
          ),
        ),
      ),
    );

    expect(call(program, { flavour: "lemon" })).toMatchObject({
      ok: true,
      value: "Lemon drizzle is lemon",
    });
  });

  it("explain which columns a row has", () => {
    const program = compile(
      procedure("test", "", returns(column("colour", firstCake("lemon")))),
    );

    expect(call(program)).toMatchObject({
      ok: false,
      error: {
        message: expect.stringContaining(
          'This row has no column "colour". It has "id", "name", "flavour"',
        ),
      },
    });
  });

  it("refuse queries that don't exist or are missing inputs", () => {
    const missing = compile(procedure("test", "", returns(runQuery("nope"))));

    const noInput = compile(
      procedure("test", "", returns(runQuery("cakes by flavour"))),
    );

    expect(call(missing)).toMatchObject({
      ok: false,
      error: {
        message: `There's no saved query called "nope". Add it on the Database page.`,
      },
    });

    expect(call(noInput)).toMatchObject({
      ok: false,
      error: {
        message: `Query "cakes by flavour": Give a value for input "flavour".`,
      },
    });
  });

  it("save new rows and give them back with their id", () => {
    const program = compile(
      procedure(
        "test",
        "",
        set(
          "order",
          saveRow("orders", { customer: number(1), status: text("basket") }),
        ),
        returns(column("id", get("order"))),
      ),
    );

    const result = call(program);

    if (!result.ok) throw new Error(result.error.message);

    expect(result.value).toBe(4);
    expect(result.changes).toEqual([
      { kind: "inserted", table: "orders", id: 4 },
    ]);

    expect(tableRows(result.database?.data ?? {}, "orders")).toHaveLength(4);
  });

  it("change a row when given its id, leaving other columns alone", () => {
    const program = compile(
      procedure(
        "test",
        "",
        save("cakes", { id: number(1), "slices left": number(10) }),
        returns(
          column("slices left", item(number(1), runQuery("available cakes"))),
        ),
      ),
    );

    const result = call(program);

    expect(result).toMatchObject({ ok: true, value: 10 });
    expect(
      result.ok && tableRows(result.database?.data ?? {}, "cakes")[0],
    ).toMatchObject({ name: "Midnight fudge", slices: 12, "slices left": 10 });
  });

  it("stop with the database's message when a save breaks a rule", () => {
    const program = compile(
      procedure("test", "", save("orders", { status: text("basket") })),
    );

    expect(call(program)).toMatchObject({
      ok: false,
      error: { message: expect.stringContaining("Couldn't save to orders:") },
    });
  });

  it("keep nothing a call saved when it refuses", () => {
    const program = compile(
      procedure(
        "test",
        "",
        save("cakes", { id: number(1), "slices left": number(0) }),
        refuse(text("Changed my mind")),
      ),
    );

    const result = call(program);

    expect(result).toMatchObject({
      ok: false,
      error: { message: "Changed my mind", refused: true },
    });

    expect("database" in result).toBe(false);
  });

  it("save empty values with the empty block", () => {
    const program = compile(
      procedure(
        "test",
        "",
        save("cakes", { id: number(1), topping: empty() }),
        returns(
          column("topping", item(number(1), runQuery("available cakes"))),
        ),
      ),
    );

    expect(call(program)).toMatchObject({ ok: true, value: null });
  });

  it("need a database to use database blocks", () => {
    const program = compile(
      procedure("test", "", returns(runQuery("available cakes"))),
    );

    expect(runProcedure(program, "test", {})).toMatchObject({
      ok: false,
      error: { message: "This program isn't connected to a database." },
    });
  });

  it("only save plain values", () => {
    const program = compile(
      procedure(
        "test",
        "",
        save("cakes", { id: number(1), name: runQuery("available cakes") }),
      ),
    );

    expect(call(program)).toMatchObject({
      ok: false,
      error: {
        message:
          'Saving "name" needs a number, text, true/false or empty, but got a list.',
      },
    });
  });
});
