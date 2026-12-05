import type { LinkColumn, Schema } from "./Schema";

export type IncomingLink = {
  table: string;
  column: LinkColumn;
};

/** Every link column, in any table, that points at the named table. */
export const linksTo = (schema: Schema, tableName: string): IncomingLink[] =>
  schema.tables.flatMap((table) =>
    table.columns
      .filter(
        (column): column is LinkColumn =>
          column.type === "link" && column.table === tableName,
      )
      .map((column) => ({ table: table.name, column })),
  );
