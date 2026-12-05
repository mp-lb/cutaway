import { describe, expect, it } from "vitest";
import { compileWorkspace } from "../compile/compileWorkspace";
import { runProgram } from "../testing/runProgram";
import {
  addTo,
  boolean,
  change,
  compare,
  emptyList,
  endpoint,
  forEach,
  get,
  ifElse,
  input,
  item,
  join,
  length,
  log,
  logic,
  math,
  number,
  random,
  repeat,
  repeatWhile,
  returns,
  set,
  text,
  workspace,
} from "../testing/testBlocks";
import { runEndpoint } from "./runEndpoint";

const valueOf = (result: ReturnType<typeof runProgram>) => {
  if (!result.ok) throw new Error(result.error.message);

  return result.value;
};

const errorOf = (result: ReturnType<typeof runProgram>) => {
  if (result.ok) throw new Error("Expected the run to fail");

  return result.error;
};

describe("runEndpoint", () => {
  describe("values and operators", () => {
    it("returns the result of a calculation using inputs", () => {
      const add = endpoint(
        "add",
        "a, b",
        returns(math(input("a"), "+", input("b"))),
      );

      expect(valueOf(runProgram(add, [], { a: 2, b: 3 }))).toBe(5);
    });

    it("returns nothing when no return block runs", () => {
      expect(valueOf(runProgram(endpoint("noop", "")))).toBeNull();
    });

    it("joins values into text", () => {
      const greet = endpoint(
        "greet",
        "name",
        returns(join(text("Hi "), input("name"), text("!"))),
      );

      expect(valueOf(runProgram(greet, [], { name: "Ada" }))).toBe("Hi Ada!");
    });

    it("refuses to add text and points to join", () => {
      const bad = endpoint("bad", "", returns(math(text("1"), "+", number(1))));

      expect(errorOf(runProgram(bad)).message).toContain(
        'use the "join" block',
      );
    });

    it("refuses to divide by zero", () => {
      const bad = endpoint("bad", "", returns(math(number(1), "/", number(0))));

      expect(errorOf(runProgram(bad)).message).toBe("Can't divide by zero.");
    });

    it("refuses results too big to represent", () => {
      const bad = endpoint(
        "bad",
        "",
        returns(math(number(10), "^", number(400))),
      );

      expect(errorOf(runProgram(bad)).message).toContain("too big");
    });

    it("compares lists by their items", () => {
      const same = endpoint(
        "same",
        "",
        set("a", emptyList()),
        addTo("a", number(1)),
        set("b", emptyList()),
        addTo("b", number(1)),
        returns(compare(get("a"), "=", get("b"))),
      );

      expect(valueOf(runProgram(same, ["a", "b"]))).toBe(true);
    });

    it("stops 'and' early once the answer is known", () => {
      const check = endpoint(
        "check",
        "",
        returns(logic(boolean(false), "AND", math(number(1), "/", number(0)))),
      );

      expect(valueOf(runProgram(check))).toBe(false);
    });

    it("picks random numbers within the bounds", () => {
      const roll = endpoint("roll", "", returns(random(number(1), number(6))));

      expect(valueOf(runProgram(roll, [], {}, { random: () => 0 }))).toBe(1);
      expect(valueOf(runProgram(roll, [], {}, { random: () => 0.999 }))).toBe(
        6,
      );
    });
  });

  describe("variables", () => {
    it("explains reading a variable before setting it", () => {
      const bad = endpoint("bad", "", returns(get("total")));

      expect(errorOf(runProgram(bad, ["total"])).message).toContain(
        'The variable "total" doesn\'t have a value yet',
      );
    });

    it("starts every call with fresh variables", () => {
      const counter = endpoint(
        "counter",
        "reset",
        ifElse([[input("reset"), [set("count", number(0))]]]),
        change("count", number(1)),
        returns(get("count")),
      );

      const program = compileWorkspace(workspace([counter], ["count"]));

      expect(runEndpoint(program, "counter", { reset: true })).toMatchObject({
        ok: true,
        value: 1,
      });

      expect(runEndpoint(program, "counter", { reset: false })).toMatchObject({
        ok: false,
        error: { message: expect.stringContaining("doesn't have a value yet") },
      });
    });
  });

  describe("control", () => {
    it("runs the first branch whose condition is true", () => {
      const grade = endpoint(
        "grade",
        "score",
        ifElse(
          [
            [compare(input("score"), ">=", number(90)), [returns(text("A"))]],
            [
              compare(input("score"), ">=", number(50)),
              [returns(text("pass"))],
            ],
          ],
          [returns(text("fail"))],
        ),
      );

      expect(valueOf(runProgram(grade, [], { score: 95 }))).toBe("A");
      expect(valueOf(runProgram(grade, [], { score: 60 }))).toBe("pass");
      expect(valueOf(runProgram(grade, [], { score: 10 }))).toBe("fail");
    });

    it("requires true or false for conditions", () => {
      const bad = endpoint("bad", "", ifElse([[number(1), []]]));

      expect(errorOf(runProgram(bad)).message).toBe(
        '"if" needs true or false, but got a number.',
      );
    });

    it("repeats a number of times", () => {
      const sum = endpoint(
        "sum",
        "n",
        set("total", number(0)),
        set("i", number(0)),
        repeat(input("n"), change("i", number(1)), change("total", get("i"))),
        returns(get("total")),
      );

      expect(valueOf(runProgram(sum, ["total", "i"], { n: 10 }))).toBe(55);
    });

    it("repeats until a condition is true", () => {
      const double = endpoint(
        "double",
        "",
        set("x", number(1)),
        repeatWhile(
          "UNTIL",
          compare(get("x"), ">", number(100)),
          set("x", math(get("x"), "*", number(2))),
        ),
        returns(get("x")),
      );

      expect(valueOf(runProgram(double, ["x"]))).toBe(128);
    });

    it("returns from inside a loop", () => {
      const first = endpoint(
        "first",
        "",
        repeatWhile("WHILE", boolean(true), returns(text("out"))),
      );

      expect(valueOf(runProgram(first))).toBe("out");
    });
  });

  describe("lists", () => {
    it("builds a list and loops over it", () => {
      const total = endpoint(
        "total",
        "",
        set("prices", emptyList()),
        addTo("prices", number(5)),
        addTo("prices", number(7)),
        set("sum", number(0)),
        forEach("price", get("prices"), change("sum", get("price"))),
        returns(get("sum")),
      );

      expect(valueOf(runProgram(total, ["prices", "sum", "price"]))).toBe(12);
    });

    it("counts list positions from 1", () => {
      const pick = endpoint(
        "pick",
        "position",
        set("letters", emptyList()),
        addTo("letters", text("a")),
        addTo("letters", text("b")),
        returns(item(input("position"), get("letters"))),
      );

      expect(valueOf(runProgram(pick, ["letters"], { position: 1 }))).toBe("a");
      expect(
        errorOf(runProgram(pick, ["letters"], { position: 3 })).message,
      ).toBe(
        "There's no item 3 in a list of 2 items. The first item is item 1.",
      );
    });

    it("doesn't loop forever when a for-each adds to its own list", () => {
      const grow = endpoint(
        "grow",
        "",
        set("items", emptyList()),
        addTo("items", number(1)),
        forEach("x", get("items"), addTo("items", get("x"))),
        returns(length(get("items"))),
      );

      expect(valueOf(runProgram(grow, ["items", "x"]))).toBe(2);
    });

    it("copies a list added to itself instead of nesting it forever", () => {
      const nest = endpoint(
        "nest",
        "",
        set("box", emptyList()),
        addTo("box", get("box")),
        returns(get("box")),
      );

      expect(valueOf(runProgram(nest, ["box"]))).toEqual([[]]);
    });
  });

  describe("safety limits", () => {
    it("stops a loop that never ends", () => {
      const forever = endpoint(
        "forever",
        "",
        repeatWhile("WHILE", boolean(true)),
      );

      expect(errorOf(runProgram(forever)).message).toContain(
        "Is there a loop that never ends?",
      );
    });

    it("stops a program that runs too long", () => {
      let time = 0;
      const now = () => (time += 10);

      const forever = endpoint(
        "forever",
        "",
        repeatWhile("WHILE", boolean(true)),
      );

      const result = runProgram(
        forever,
        [],
        {},
        { now, limits: { maxSteps: 1e9 } },
      );

      expect(errorOf(result).message).toContain("Stopped after 2 seconds");
    });

    it("stops text that doubles in size", () => {
      const grow = endpoint(
        "grow",
        "",
        set("s", text("ab")),
        repeat(number(100), set("s", join(get("s"), get("s")))),
      );

      expect(errorOf(runProgram(grow, ["s"])).message).toContain("longer than");
    });

    it("stops a list that doubles by nesting itself", () => {
      const grow = endpoint(
        "grow",
        "",
        set("box", emptyList()),
        addTo("box", number(1)),
        repeat(number(100), addTo("box", get("box"))),
      );

      expect(errorOf(runProgram(grow, ["box"])).message).toContain("steps");
    });

    it("stops a list that grows too long", () => {
      const grow = endpoint(
        "grow",
        "",
        set("items", emptyList()),
        repeatWhile("WHILE", boolean(true), addTo("items", number(1))),
      );

      expect(errorOf(runProgram(grow, ["items"])).message).toContain(
        "can't hold more than",
      );
    });

    it("caps the log", () => {
      const chatty = endpoint(
        "chatty",
        "",
        repeat(number(10), log(text("hi"))),
      );

      const result = runProgram(
        chatty,
        [],
        {},
        { limits: { maxLogEntries: 3 } },
      );

      expect(result.logs.map(({ text: line }) => line)).toEqual([
        "hi",
        "hi",
        "hi",
        expect.stringContaining("Log limit"),
      ]);
    });
  });

  describe("calling", () => {
    it("reports missing inputs", () => {
      const add = endpoint("add", "a, b", returns(input("a")));

      expect(errorOf(runProgram(add, [], { a: 1 })).message).toBe(
        "Missing input: b.",
      );
    });

    it("reports unknown endpoints", () => {
      const result = runEndpoint({ endpoints: [], problems: [] }, "nope", {});

      expect(errorOf(result).message).toBe(
        'There\'s no endpoint called "nope".',
      );
    });
  });
});
