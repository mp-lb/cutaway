import type { Procedure } from "../dsl/Procedure";
import { checkInputValue } from "../values/checkInputValue";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** Checks the caller's values against the declared inputs and stores them. */
export const bindInputs = (
  procedure: Procedure,
  args: Readonly<Record<string, unknown>>,
  context: ExecutionContext,
) => {
  for (const input of procedure.inputs) {
    const check = checkInputValue(input.name, args[input.name], input.type);

    if (!check.ok) throw new RuntimeError(check.message, procedure.id);
    context.inputs.set(input.name, check.value);
  }
};
