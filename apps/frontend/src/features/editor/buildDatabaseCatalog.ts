import {
  queryInputs,
  type Database,
  type SavedQuery,
} from "@mp-lb/cutaway-core";
import type { DatabaseCatalog } from "./DatabaseCatalog";

/** The names the database blocks need from the database and its saved queries. */
export const buildDatabaseCatalog = (
  database: Database,
  queries: readonly SavedQuery[],
): DatabaseCatalog => ({
  queries: queries.map(({ name, query }) => ({
    name,
    inputs: queryInputs(database.schema, query).map((input) => input.name),
  })),
  tables: database.schema.tables.map(({ name, columns }) => ({
    name,
    columns: columns.map((column) => column.name),
  })),
});
