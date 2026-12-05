import type { Schema } from "../schema/Schema";
import { queryTables } from "./queryTables";
import type { Query, QueryJoin } from "./Query";

/**
 * Every join that could be added next: each link from a table in the query to
 * a table not yet in it, and each link back to the query from outside it.
 */
export const availableJoins = (schema: Schema, query: Query): QueryJoin[] => {
  const included = new Set(queryTables(query));

  return schema.tables.flatMap((table) =>
    table.columns.flatMap((column): QueryJoin[] => {
      if (column.type !== "link") return [];

      const via = { table: table.name, column: column.name };

      if (included.has(table.name) && !included.has(column.table)) {
        return [{ table: column.table, via }];
      }

      if (!included.has(table.name) && included.has(column.table)) {
        return [{ table: table.name, via }];
      }

      return [];
    }),
  );
};
