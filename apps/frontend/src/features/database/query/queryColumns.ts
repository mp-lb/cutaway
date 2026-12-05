import {
  findTable,
  queryTables,
  type ColumnRef,
  type Query,
  type Schema,
} from "@mp-lb/cutaway-core";

/** Every column a filter could use: the id and columns of each table in the query. */
export const queryColumns = (schema: Schema, query: Query): ColumnRef[] =>
  queryTables(query).flatMap((table) => {
    const found = findTable(schema, table);

    return found
      ? [
          { table, column: "id" },
          ...found.columns.map(({ name }) => ({ table, column: name })),
        ]
      : [];
  });
