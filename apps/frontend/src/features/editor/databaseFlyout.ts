import type { DatabaseCatalog } from "./DatabaseCatalog";

/** The Database toolbox category: a block for each saved query and table. */
export const databaseFlyout = ({ queries, tables }: DatabaseCatalog) => [
  { kind: "label", text: "Run a saved query" },
  ...queries.map(({ name, inputs }) => ({
    kind: "block",
    type: "cutaway_run_query",
    fields: { QUERY: name },
    extraState: { inputs },
  })),
  { kind: "label", text: "Read a row" },
  { kind: "block", type: "cutaway_column" },
  { kind: "label", text: "Save a row" },
  ...tables.flatMap(({ name, columns }) =>
    ["cutaway_save", "cutaway_save_row"].map((type) => ({
      kind: "block",
      type,
      fields: { TABLE: name },
      extraState: { columns: ["id", ...columns] },
    })),
  ),
];
