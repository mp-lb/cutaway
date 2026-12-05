import { describe, expect, it } from "vitest";
import { compileWorkspace } from "./compileWorkspace";
import {
  boolean,
  endpoint,
  ifElse,
  input,
  log,
  math,
  number,
  returns,
  set,
  text,
  workspace,
} from "../testing/testBlocks";

describe("compileWorkspace", () => {
  it("compiles an endpoint with its inputs and steps", () => {
    const program = compileWorkspace(
      workspace([
        endpoint("add", "a, b", returns(math(input("a"), "+", input("b")))),
      ]),
    );

    expect(program.problems).toEqual([]);
    expect(program.endpoints).toHaveLength(1);
    expect(program.endpoints[0]).toMatchObject({
      name: "add",
      inputs: ["a", "b"],
      body: [{ kind: "return", value: { kind: "binary", operator: "add" } }],
    });
  });

  it("ignores loose blocks outside endpoints", () => {
    const program = compileWorkspace(
      workspace([log(text("loose")), endpoint("ping", "")]),
    );

    expect(program.problems).toEqual([]);
    expect(program.endpoints.map(({ name }) => name)).toEqual(["ping"]);
  });

  it("reports an empty slot on the block that has it", () => {
    const empty = returns(undefined, "the-return");

    const program = compileWorkspace(
      workspace([endpoint("broken", "", empty)]),
    );

    expect(program.endpoints).toEqual([]);
    expect(program.problems).toEqual([
      { blockId: "the-return", message: 'The "value" slot is empty.' },
    ]);
  });

  it("reports inputs the endpoint doesn't declare", () => {
    const program = compileWorkspace(
      workspace([endpoint("greet", "name", returns(input("nmae")))]),
    );

    expect(program.problems[0]?.message).toBe(
      'This endpoint has no input called "nmae".',
    );
  });

  it("reports a variable block with no variable chosen", () => {
    const program = compileWorkspace(
      workspace([endpoint("e", "", set("missing", number(1)))]),
    );

    expect(program.problems[0]?.message).toBe(
      "Choose a variable for this block.",
    );
  });

  it("reports invalid and duplicate names", () => {
    const program = compileWorkspace(
      workspace([
        endpoint("my endpoint", "x, x, 2y"),
        endpoint("same", ""),
        endpoint("same", ""),
      ]),
    );

    expect(program.problems.map(({ message }) => message)).toEqual([
      expect.stringContaining('"my endpoint" isn\'t a valid endpoint name'),
      expect.stringContaining('"2y" isn\'t a valid input name'),
      "Two inputs have the same name.",
      'Another endpoint is already called "same".',
    ]);

    expect(program.endpoints.map(({ name }) => name)).toEqual(["same"]);
  });

  it("keeps working endpoints when another has problems", () => {
    const program = compileWorkspace(
      workspace([
        endpoint("good", "", returns(number(1))),
        endpoint("bad", "", returns()),
      ]),
    );

    expect(program.endpoints.map(({ name }) => name)).toEqual(["good"]);
    expect(program.problems).toHaveLength(1);
  });

  it("compiles else-if and else branches", () => {
    const program = compileWorkspace(
      workspace([
        endpoint(
          "pick",
          "",
          ifElse(
            [
              [boolean(false), [returns(number(1))]],
              [boolean(true), [returns(number(2))]],
            ],
            [returns(number(3))],
          ),
        ),
      ]),
    );

    expect(program.endpoints[0]?.body[0]).toMatchObject({
      kind: "if",
      branches: [
        { body: [{ kind: "return" }] },
        { body: [{ kind: "return" }] },
      ],
      otherwise: [{ kind: "return" }],
    });
  });

  it("reports blocks Cutaway doesn't know", () => {
    const program = compileWorkspace(
      workspace([endpoint("e", "", { type: "mystery_block", id: "m" })]),
    );

    expect(program.problems).toEqual([
      { blockId: "m", message: "This block can't be used as a step." },
    ]);
  });
});
