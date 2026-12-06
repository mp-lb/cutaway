import type { InputType } from "../dsl/InputType";
import type { Value } from "./Value";
import { plainValueSchema } from "./plainValueSchema";

export type InputCheck =
  | { ok: true; value: Value }
  | { ok: false; message: string };

const typeNames: Record<InputType, string> = {
  number: "a number",
  text: "text",
  boolean: "true or false",
  list: "a list",
};

const matches = (value: Value, type: InputType) => {
  switch (type) {
    case "number":
      return typeof value === "number";
    case "text":
      return typeof value === "string";
    case "boolean":
      return typeof value === "boolean";
    case "list":
      return Array.isArray(value);
  }
};

/**
 * Checks a value sent by a caller against the input's declared type. Values
 * are never converted: sending "5" to a number input is an error.
 */
export const checkInputValue = (
  name: string,
  value: unknown,
  type: InputType,
): InputCheck => {
  const parsed = plainValueSchema.safeParse(value);

  if (parsed.success && matches(parsed.data, type)) {
    return { ok: true, value: parsed.data };
  }

  return { ok: false, message: `Input "${name}" must be ${typeNames[type]}.` };
};
