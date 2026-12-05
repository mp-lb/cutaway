import type { Schema, Table } from "../schema/Schema";

/** A copy of the schema with one table replaced. */
export const mapTable = (
  schema: Schema,
  name: string,
  change: (table: Table) => Table,
): Schema => ({
  tables: schema.tables.map((table) =>
    table.name === name ? change(table) : table,
  ),
});
