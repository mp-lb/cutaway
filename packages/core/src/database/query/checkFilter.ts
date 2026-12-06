import type { Schema } from "../schema/Schema";
import { isValidIdentifier } from "../schema/isValidIdentifier";
import type { QueryFilter } from "./Query";
import { filterOperatorsFor } from "./filterOperatorsFor";
import { filterTakesValue } from "./filterTakesValue";
import { filterValueFits } from "./filterValueFits";
import { isQueryInputRef } from "./isQueryInputRef";
import { findColumnType } from "./findColumnType";

const valueDescriptions = {
  id: "a number",
  number: "a number",
  link: "a number",
  text: "text",
  boolean: "true or false",
} as const;

/** What's wrong with a filter, or undefined if it's fine. */
export const checkFilter = (
  schema: Schema,
  included: readonly string[],
  filter: QueryFilter,
): string | undefined => {
  const name = `${filter.table}.${filter.column}`;
  const type = findColumnType(schema, filter);

  if (!included.includes(filter.table)) {
    return `"${filter.table}" isn't in the query.`;
  }

  if (!type) return `There's no column ${name}.`;

  if (!filterOperatorsFor(type).includes(filter.operator)) {
    return `${name} can't be filtered with "${filter.operator}".`;
  }

  if (!filterTakesValue(filter.operator)) {
    return filter.value === null
      ? undefined
      : `"${filter.operator}" doesn't take a value.`;
  }

  if (isQueryInputRef(filter.value)) {
    return isValidIdentifier(filter.value.input)
      ? undefined
      : `"${filter.value.input}" isn't a valid input name. Use lowercase letters, numbers and underscores, starting with a letter.`;
  }

  return filterValueFits(type, filter.value)
    ? undefined
    : `The value for ${name} must be ${valueDescriptions[type]}.`;
};
