import { describe, expect, it } from "vitest";
import type { Endpoint } from "../dsl/Endpoint";
import type { Expression } from "../dsl/Expression";
import type { Program } from "../dsl/Program";
import type { Statement } from "../dsl/Statement";
import type { Value } from "../values/Value";
import { runEndpoint } from "./runEndpoint";

/*
 * The calling contract: input checking, limits and failure reporting. What
 * programs compute is covered by the examples in ../examples.
 */

const literal = (value: Value): Expression => ({
  kind: "literal",
  value,
});

const programOf = (
  endpoint: Partial<Endpoint> & { body: Statement[] },
): Program => ({
  endpoints: [{ name: "test", inputs: [], ...endpoint }],
});

const forever = (body: Statement[] = []): Statement => ({
  kind: "repeat_while",
  mode: "while",
  condition: literal(true),
  body,
});

const echo = programOf({
  inputs: [
    { name: "n", type: "number" },
    { name: "t", type: "text" },
    { name: "b", type: "boolean" },
    { name: "l", type: "list" },
  ],
  body: [{ kind: "return", value: { kind: "input", name: "l" } }],
});

const validArgs = { n: 1, t: "x", b: true, l: [1, ["a"]] };

describe("runEndpoint", () => {
  describe("inputs", () => {
    it("passes values that match their declared types", () => {
      expect(runEndpoint(echo, "test", validArgs)).toMatchObject({
        ok: true,
        value: [1, ["a"]],
      });
    });

    it.each([
      ["a number as text", { n: "1" }, 'Input "n" must be a number.'],
      ["text as a number", { t: 5 }, 'Input "t" must be text.'],
      ["a boolean as text", { b: "true" }, 'Input "b" must be true or false.'],
      ["an object as a list", { l: { a: 1 } }, 'Input "l" must be a list.'],
      [
        "a list holding an object",
        { l: [{ a: 1 }] },
        'Input "l" must be a list.',
      ],
      ["infinity", { n: Infinity }, 'Input "n" must be a number.'],
      ["a missing input", { n: undefined }, 'Input "n" must be a number.'],
    ])("rejects %s without converting it", (_label, override, message) => {
      expect(
        runEndpoint(echo, "test", { ...validArgs, ...override }),
      ).toMatchObject({
        ok: false,
        error: { message },
      });
    });

    it("reports unknown endpoints", () => {
      expect(runEndpoint(echo, "nope", {})).toMatchObject({
        ok: false,
        error: { message: 'There\'s no endpoint called "nope".' },
      });
    });
  });

  describe("results", () => {
    it("returns nothing when no return runs", () => {
      expect(runEndpoint(programOf({ body: [] }), "test", {})).toEqual({
        ok: true,
        value: null,
        logs: [],
        steps: 0,
      });
    });

    it("points errors at the node that caused them", () => {
      const program = programOf({
        body: [
          { kind: "log", value: { id: "bad", kind: "variable", name: "x" } },
        ],
      });

      expect(runEndpoint(program, "test", {})).toMatchObject({
        ok: false,
        error: { nodeId: "bad" },
      });
    });

    it("uses the injected random source", () => {
      const program = programOf({
        body: [
          {
            kind: "return",
            value: { kind: "random", from: literal(1), to: literal(6) },
          },
        ],
      });

      expect(
        runEndpoint(program, "test", {}, { random: () => 0 }),
      ).toMatchObject({ value: 1 });

      expect(
        runEndpoint(program, "test", {}, { random: () => 0.999 }),
      ).toMatchObject({ value: 6 });
    });
  });

  describe("limits", () => {
    it("stops after the step limit", () => {
      const result = runEndpoint(
        programOf({ body: [forever()] }),
        "test",
        {},
        {
          limits: { maxSteps: 100 },
        },
      );

      expect(result).toMatchObject({
        ok: false,
        error: {
          message: "Stopped after 100 steps. Is there a loop that never ends?",
        },
        steps: 101,
      });
    });

    it("stops after the time limit", () => {
      let time = 0;

      const result = runEndpoint(
        programOf({ body: [forever()] }),
        "test",
        {},
        {
          now: () => (time += 10),
          limits: { maxSteps: 1e9 },
        },
      );

      expect(result).toMatchObject({
        ok: false,
        error: {
          message: "Stopped after 2 seconds. Is there a loop that never ends?",
        },
      });
    });

    it("caps the log", () => {
      const program = programOf({
        body: [
          {
            kind: "repeat",
            times: literal(10),
            body: [{ kind: "log", value: literal("hi") }],
          },
        ],
      });

      const result = runEndpoint(
        program,
        "test",
        {},
        { limits: { maxLogEntries: 3 } },
      );

      expect(result.logs.map(({ text }) => text)).toEqual([
        "hi",
        "hi",
        "hi",
        "(Log limit of 3 lines reached; later lines are hidden.)",
      ]);
    });

    it("reports unexpected engine errors instead of throwing", () => {
      const program = programOf({ body: [{ kind: "log", value: literal(1) }] });

      const result = runEndpoint(
        program,
        "test",
        {},
        {
          now: () => {
            throw new Error("clock broke");
          },
        },
      );

      expect(result).toMatchObject({
        ok: false,
        error: { message: "Something went wrong while running: clock broke" },
      });
    });
  });
});
