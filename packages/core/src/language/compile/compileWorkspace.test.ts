import { describe, expect, it } from "vitest";
import { parseProgram } from "../dsl/parseProgram";
import {
  boolean,
  procedure,
  ifElse,
  input,
  log,
  math,
  number,
  returns,
  set,
  text,
  workspace,
} from "../examples/blockBuilders";
import { compileWorkspace } from "./compileWorkspace";

const messages = (result: ReturnType<typeof compileWorkspace>) =>
  result.problems.map(({ message }) => message);

describe("compileWorkspace", () => {
  it("turns a procedure block into DSL, keeping block ids on nodes", () => {
    const sum = math(input("a"), "+", input("b"));

    const result = compileWorkspace(
      workspace([procedure("add", "a: number, b: number", returns(sum, "r"))]),
    );

    expect(result.problems).toEqual([]);
    expect(result.program.procedures).toEqual([
      {
        id: expect.any(String),
        name: "add",
        inputs: [
          { name: "a", type: "number" },
          { name: "b", type: "number" },
        ],
        body: [
          {
            id: "r",
            kind: "return",
            value: {
              id: sum.id,
              kind: "binary",
              operator: "add",
              left: { id: expect.any(String), kind: "input", name: "a" },
              right: { id: expect.any(String), kind: "input", name: "b" },
            },
          },
        ],
      },
    ]);
  });

  it("ignores loose blocks outside procedures", () => {
    const result = compileWorkspace(
      workspace([log(text("loose")), procedure("ping", "")]),
    );

    expect(result.problems).toEqual([]);
    expect(result.program.procedures.map(({ name }) => name)).toEqual(["ping"]);
  });

  it("reports an empty slot on the block that has it", () => {
    const result = compileWorkspace(
      workspace([procedure("broken", "", returns(undefined, "the-return"))]),
    );

    expect(result.program.procedures).toEqual([]);
    expect(result.problems).toEqual([
      { nodeId: "the-return", message: 'The "value" slot is empty.' },
    ]);
  });

  it("requires every input to have a known type", () => {
    const result = compileWorkspace(
      workspace([procedure("e", "price, note: words")]),
    );

    expect(messages(result)).toEqual([
      'Give "price" a type, like "price: number". Types are number, text, boolean, list.',
      '"words" isn\'t a type. Types are number, text, boolean, list.',
    ]);
  });

  it("accepts input types in any case", () => {
    const result = compileWorkspace(workspace([procedure("e", "n: Number")]));

    expect(result.program.procedures[0]?.inputs).toEqual([
      { name: "n", type: "number" },
    ]);
  });

  it("reports inputs the procedure doesn't declare, on the input block", () => {
    const typo = input("nmae");

    const result = compileWorkspace(
      workspace([procedure("greet", "name: text", returns(typo))]),
    );

    expect(result.problems).toEqual([
      {
        nodeId: typo.id,
        message: 'This procedure has no input called "nmae".',
      },
    ]);
  });

  it("reports a variable block with no variable chosen", () => {
    const result = compileWorkspace(
      workspace([procedure("e", "", set("missing", number(1)))]),
    );

    expect(messages(result)).toEqual(["Choose a variable for this block."]);
  });

  it("reports invalid and duplicate names", () => {
    const result = compileWorkspace(
      workspace([
        procedure("my procedure", "x: text, x: text, 2y: text"),
        procedure("same", ""),
        procedure("same", ""),
      ]),
    );

    expect(messages(result)).toEqual([
      expect.stringContaining('"my procedure" isn\'t a valid procedure name'),
      expect.stringContaining('"2y" isn\'t a valid input name'),
      "Two inputs have the same name.",
      'Another procedure is already called "same".',
    ]);

    expect(result.program.procedures.map(({ name }) => name)).toEqual(["same"]);
  });

  it("keeps working procedures when another has problems", () => {
    const result = compileWorkspace(
      workspace([
        procedure("good", "", returns(number(1))),
        procedure("bad", "", returns()),
      ]),
    );

    expect(result.program.procedures.map(({ name }) => name)).toEqual(["good"]);
    expect(result.problems).toHaveLength(1);
  });

  it("compiles else-if and else branches", () => {
    const result = compileWorkspace(
      workspace([
        procedure(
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

    expect(result.program.procedures[0]?.body[0]).toMatchObject({
      kind: "if",
      branches: [
        { condition: { kind: "literal", value: false } },
        { condition: { kind: "literal", value: true } },
      ],
      otherwise: [{ kind: "return", value: { kind: "literal", value: 3 } }],
    });
  });

  it("reports blocks Cutaway doesn't know", () => {
    const result = compileWorkspace(
      workspace([procedure("e", "", { type: "mystery_block", id: "m" })]),
    );

    expect(result.problems).toEqual([
      { nodeId: "m", message: "This block can't be used as a step." },
    ]);
  });

  it("produces a program that passes DSL validation", () => {
    const result = compileWorkspace(
      workspace([procedure("add", "a: number", returns(input("a")))]),
    );

    expect(parseProgram(JSON.parse(JSON.stringify(result.program)))).toEqual({
      ok: true,
      program: result.program,
    });
  });
});
