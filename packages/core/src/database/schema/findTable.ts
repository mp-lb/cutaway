import type { Schema, Table } from "./Schema";

export const findTable = (schema: Schema, name: string): Table | undefined =>
  schema.tables.find((table) => table.name === name);
