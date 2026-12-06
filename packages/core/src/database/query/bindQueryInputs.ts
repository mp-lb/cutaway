import type { CellValue } from "../data/Data";
import type { Schema } from "../schema/Schema";
import type { Query } from "./Query";
import type { QueryProblem } from "./QueryProblem";
import { filterValueFits } from "./filterValueFits";
import { queryInputs } from "./queryInputs";

export type BoundInputs =
  | { ok: true; values: Map<string, CellValue> }
  | { ok: false; problems: QueryProblem[] };

const typeNames = {
  number: "a number",
  text: "text",
  boolean: "true or false",
} as const;

/** Checks the values given for a query's inputs. Each must be given, with the right type. */
export const bindQueryInputs = (
  schema: Schema,
  query: Query,
  args: Readonly<Record<string, unknown>>,
): BoundInputs => {
  const values = new Map<string, CellValue>();
  const problems: QueryProblem[] = [];

  for (const { name, type } of queryInputs(schema, query)) {
    // filterValueFits only accepts plain values of the right type.
    const value = args[name] as CellValue | undefined;

    if (value === undefined || value === null) {
      problems.push({ message: `Give a value for input "${name}".` });
    } else if (!filterValueFits(type, value)) {
      problems.push({ message: `Input "${name}" must be ${typeNames[type]}.` });
    } else {
      values.set(name, value);
    }
  }

  return problems.length > 0 ? { ok: false, problems } : { ok: true, values };
};
