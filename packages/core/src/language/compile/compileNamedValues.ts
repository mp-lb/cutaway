import type { NamedExpression } from "../dsl/Expression";
import type { CompileTools } from "./CompileTools";

type Slots = {
  names: string[];
  prefix: string;
  /** Whether an empty slot is a problem, or just left out. */
  required: boolean;
};

/**
 * Compiles a block's named slots, such as a query's inputs (`INPUT_flavour`)
 * or the columns to save (`COLUMN_price`). Undefined if a required slot is
 * empty.
 */
export const compileNamedValues = (
  tools: CompileTools,
  { names, prefix, required }: Slots,
): NamedExpression[] | undefined => {
  const values: NamedExpression[] = [];
  let complete = true;

  for (const name of names) {
    const value = required
      ? tools.value(`${prefix}${name}`, name)
      : tools.optionalValue(`${prefix}${name}`);

    if (value) values.push({ name, value });
    else if (required) complete = false;
  }

  return complete ? values : undefined;
};
