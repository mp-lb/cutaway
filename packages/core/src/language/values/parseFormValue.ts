import type { InputType } from "../dsl/InputType";
import { checkInputValue, type InputCheck } from "./checkInputValue";

const parseNumber = (name: string, text: string): InputCheck => {
  const trimmed = text.trim();
  const value = Number(trimmed);

  return trimmed !== "" && Number.isFinite(value)
    ? { ok: true, value }
    : { ok: false, message: `Input "${name}" must be a number.` };
};

const parseList = (name: string, text: string): InputCheck => {
  try {
    return checkInputValue(name, JSON.parse(text), "list");
  } catch {
    return {
      ok: false,
      message: `Input "${name}" must be a list, written like [1, 2, 3] or ["a", "b"].`,
    };
  }
};

/** Turns what someone typed into a form field into a value of the input's type. */
export const parseFormValue = (
  name: string,
  text: string,
  type: InputType,
): InputCheck => {
  switch (type) {
    case "number":
      return parseNumber(name, text);
    case "text":
      return { ok: true, value: text };
    case "boolean":
      return text === "true" || text === "false"
        ? { ok: true, value: text === "true" }
        : { ok: false, message: `Input "${name}" must be true or false.` };
    case "list":
      return parseList(name, text);
  }
};
