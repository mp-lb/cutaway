/** The saved queries and tables the database blocks can use, by name. */
export type DatabaseCatalog = {
  queries: { name: string; inputs: string[] }[];
  tables: { name: string; columns: string[] }[];
};
