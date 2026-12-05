import { describe, expect, it } from "vitest";
import { parseProgram } from "./parseProgram";

const add = {
  name: "add",
  inputs: [
    { name: "a", type: "number" },
    { name: "b", type: "number" },
  ],
  body: [
    {
      kind: "return",
      value: {
        kind: "binary",
        operator: "add",
        left: { kind: "input", name: "a" },
        right: { kind: "input", name: "b" },
      },
    },
  ],
};

const messages = (json: unknown) => {
  const result = parseProgram(json);

  return result.ok ? [] : result.problems.map(({ message }) => message);
};

describe("parseProgram", () => {
  it("accepts a valid program without ids", () => {
    expect(parseProgram({ endpoints: [add] })).toEqual({
      ok: true,
      program: { endpoints: [add] },
    });
  });

  it("accepts an empty program", () => {
    expect(parseProgram({ endpoints: [] }).ok).toBe(true);
  });

  it.each([
    ["not an object", "hello"],
    ["missing endpoints", {}],
    [
      "an unknown statement kind",
      { endpoints: [{ ...add, body: [{ kind: "jump" }] }] },
    ],
    [
      "an unknown operator",
      {
        endpoints: [
          {
            ...add,
            body: [
              {
                kind: "return",
                value: {
                  kind: "binary",
                  operator: "concat",
                  left: { kind: "literal", value: 1 },
                  right: { kind: "literal", value: 2 },
                },
              },
            ],
          },
        ],
      },
    ],
    [
      "an unknown input type",
      { endpoints: [{ ...add, inputs: [{ name: "a", type: "date" }] }] },
    ],
    ["a mistyped key", { endpoints: [{ ...add, bdoy: [] }] }],
    [
      "a literal that isn't a value",
      {
        endpoints: [
          {
            ...add,
            body: [
              { kind: "log", value: { kind: "literal", value: { a: 1 } } },
            ],
          },
        ],
      },
    ],
    [
      "an if with no branches",
      {
        endpoints: [
          { ...add, body: [{ kind: "if", branches: [], otherwise: [] }] },
        ],
      },
    ],
  ])("rejects %s", (_label, json) => {
    expect(parseProgram(json).ok).toBe(false);
  });

  it("points schema problems at the path involved", () => {
    expect(
      messages({ endpoints: [{ ...add, body: [{ kind: "log" }] }] }),
    ).toEqual([expect.stringMatching(/^endpoints\.0\.body\.0\.value: /)]);
  });

  it("rejects reading an input that isn't declared", () => {
    const body = [
      { kind: "return", value: { kind: "input", name: "c", id: "x" } },
    ];

    expect(parseProgram({ endpoints: [{ ...add, body }] })).toEqual({
      ok: false,
      problems: [
        { nodeId: "x", message: 'This endpoint has no input called "c".' },
      ],
    });
  });

  it("finds undeclared inputs at any depth", () => {
    const body = [
      {
        kind: "repeat",
        times: { kind: "literal", value: 2 },
        body: [
          {
            kind: "if",
            branches: [
              {
                condition: { kind: "literal", value: true },
                body: [
                  {
                    kind: "log",
                    value: {
                      kind: "join",
                      parts: [{ kind: "input", name: "deep" }],
                    },
                  },
                ],
              },
            ],
            otherwise: [],
          },
        ],
      },
    ];

    expect(messages({ endpoints: [{ ...add, body }] })).toEqual([
      'This endpoint has no input called "deep".',
    ]);
  });

  it("rejects invalid and duplicate names", () => {
    expect(
      messages({
        endpoints: [add, add, { ...add, name: "bad name", inputs: [] }],
      }),
    ).toEqual([
      'Another endpoint is already called "add".',
      expect.stringContaining('"bad name" isn\'t a valid endpoint name'),
      'This endpoint has no input called "a".',
      'This endpoint has no input called "b".',
    ]);
  });
});
