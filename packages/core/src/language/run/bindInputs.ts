import type { Endpoint } from "../dsl/Endpoint";
import { checkInputValue } from "../values/checkInputValue";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** Checks the caller's values against the declared inputs and stores them. */
export const bindInputs = (
  endpoint: Endpoint,
  args: Readonly<Record<string, unknown>>,
  context: ExecutionContext,
) => {
  for (const input of endpoint.inputs) {
    const check = checkInputValue(input.name, args[input.name], input.type);

    if (!check.ok) throw new RuntimeError(check.message, endpoint.id);
    context.inputs.set(input.name, check.value);
  }
};
