import type { Column, DeleteRule } from "@mp-lb/cutaway-core";

/** The column with a new type, adding or dropping the link settings. */
export const changeColumnType = (
  column: Column,
  type: string,
  defaultTable: string,
): Column => {
  const { name, required, unique } = column;

  if (type === "link") {
    const onDelete: DeleteRule = required ? "block" : "clear";

    return { name, required, unique, type, table: defaultTable, onDelete };
  }

  if (type === "number" || type === "text" || type === "boolean")
    return { name, required, unique, type };

  return column;
};
