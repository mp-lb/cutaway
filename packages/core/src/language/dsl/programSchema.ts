import { z } from "zod";
import { plainValueSchema } from "../values/plainValueSchema";
import type { Procedure } from "./Procedure";
import type { Expression } from "./Expression";
import { inputTypes } from "./InputType";
import type { Program } from "./Program";
import type { Statement } from "./Statement";

/*
 * The JSON schema of the DSL. Objects are strict, so a mistyped key in a
 * hand-written program is an error rather than silently ignored.
 */

const node = <Shape extends z.ZodRawShape>(shape: Shape) =>
  z.strictObject({ id: z.string().optional(), ...shape });

const binaryOperator = z.enum([
  "add",
  "subtract",
  "multiply",
  "divide",
  "power",
  "modulo",
  "equal",
  "not_equal",
  "less",
  "less_or_equal",
  "greater",
  "greater_or_equal",
  "and",
  "or",
]);

export const expressionSchema: z.ZodType<Expression> = z.lazy(() =>
  z.discriminatedUnion("kind", [
    node({ kind: z.literal("literal"), value: plainValueSchema }),
    node({ kind: z.literal("variable"), name: z.string() }),
    node({ kind: z.literal("input"), name: z.string() }),
    node({
      kind: z.literal("binary"),
      operator: binaryOperator,
      left: expressionSchema,
      right: expressionSchema,
    }),
    node({ kind: z.literal("not"), operand: expressionSchema }),
    node({ kind: z.literal("join"), parts: z.array(expressionSchema) }),
    node({ kind: z.literal("length"), operand: expressionSchema }),
    node({
      kind: z.literal("round"),
      mode: z.enum(["round", "round_up", "round_down"]),
      operand: expressionSchema,
    }),
    node({
      kind: z.literal("random"),
      from: expressionSchema,
      to: expressionSchema,
    }),
    node({ kind: z.literal("empty_list") }),
    node({
      kind: z.literal("list_item"),
      list: expressionSchema,
      index: expressionSchema,
    }),
    node({ kind: z.literal("run_query"), query: z.string(), inputs: named }),
    node({
      kind: z.literal("column"),
      row: expressionSchema,
      column: z.string(),
    }),
    node({ kind: z.literal("save"), table: z.string(), values: named }),
  ]),
);

const named = z.lazy(() =>
  z.array(z.strictObject({ name: z.string(), value: expressionSchema })),
);

const body = z.lazy(() => z.array(statementSchema));

export const statementSchema: z.ZodType<Statement> = z.lazy(() =>
  z.discriminatedUnion("kind", [
    node({ kind: z.literal("set"), name: z.string(), value: expressionSchema }),
    node({ kind: z.literal("change"), name: z.string(), by: expressionSchema }),
    node({
      kind: z.literal("if"),
      branches: z
        .array(z.strictObject({ condition: expressionSchema, body }))
        .min(1),
      otherwise: body,
    }),
    node({ kind: z.literal("repeat"), times: expressionSchema, body }),
    node({
      kind: z.literal("repeat_while"),
      mode: z.enum(["while", "until"]),
      condition: expressionSchema,
      body,
    }),
    node({
      kind: z.literal("for_each"),
      name: z.string(),
      list: expressionSchema,
      body,
    }),
    node({
      kind: z.literal("add_to_list"),
      name: z.string(),
      item: expressionSchema,
    }),
    node({ kind: z.literal("log"), value: expressionSchema }),
    node({ kind: z.literal("return"), value: expressionSchema }),
    node({ kind: z.literal("save"), table: z.string(), values: named }),
    node({ kind: z.literal("refuse"), message: expressionSchema }),
  ]),
);

export const procedureSchema: z.ZodType<Procedure> = node({
  name: z.string(),
  inputs: z.array(
    z.strictObject({ name: z.string(), type: z.enum(inputTypes) }),
  ),
  body,
});

export const programSchema: z.ZodType<Program> = z.strictObject({
  procedures: z.array(procedureSchema),
});
