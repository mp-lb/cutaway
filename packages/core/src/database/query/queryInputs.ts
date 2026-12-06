import type { Schema } from "../schema/Schema";
import type { Query } from "./Query";
import type { QueryInput } from "./QueryInput";
import { findColumnType } from "./findColumnType";
import { inputTypeFor } from "./inputTypeFor";
import { isQueryInputRef } from "./isQueryInputRef";

/**
 * The inputs a query needs, in the order its filters first use them. Each
 * input takes the type of the column it's compared with: ids and links are
 * numbers.
 */
export const queryInputs = (schema: Schema, query: Query): QueryInput[] => {
  const inputs: QueryInput[] = [];

  for (const filter of query.filters) {
    if (!isQueryInputRef(filter.value)) continue;

    const { input } = filter.value;
    const columnType = findColumnType(schema, filter);

    if (!columnType || inputs.some(({ name }) => name === input)) continue;

    inputs.push({
      name: input,
      type: inputTypeFor(columnType),
    });
  }

  return inputs;
};
