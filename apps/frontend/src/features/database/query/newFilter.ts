import {
  filterOperatorsFor,
  findColumnType,
  type ColumnRef,
  type QueryFilter,
  type Schema,
} from "@mp-lb/cutaway-core";
import { defaultFilterValue } from "./defaultFilterValue";

/** A filter on a column, starting with the first comparison that fits it. */
export const newFilter = (schema: Schema, ref: ColumnRef): QueryFilter => {
  const type = findColumnType(schema, ref) ?? "text";

  return {
    ...ref,
    operator: filterOperatorsFor(type)[0] ?? "equals",
    value: defaultFilterValue(type),
  };
};
