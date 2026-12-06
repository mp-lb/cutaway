import type { Schema } from "../schema/Schema";
import type { QueryFilter } from "./Query";
import type { QueryInput } from "./QueryInput";
import { findColumnType } from "./findColumnType";
import { inputTypeFor } from "./inputTypeFor";
import { isQueryInputRef } from "./isQueryInputRef";

/** A problem when a filter uses an input for a different type than before. */
export const findInputClash = (
  schema: Schema,
  inputs: QueryInput[],
  filter: QueryFilter,
): string | undefined => {
  if (!isQueryInputRef(filter.value)) return undefined;

  const { input } = filter.value;
  const type = findColumnType(schema, filter);
  const declared = inputs.find(({ name }) => name === input)?.type;
  const used = type && inputTypeFor(type);

  return declared && used && declared !== used
    ? `Input "${input}" is used for both ${declared} and ${used}.`
    : undefined;
};
