import type { SavedQuery, Schema } from "@mp-lb/cutaway-core";
import type { Browsing } from "../state/DatabaseEditorState";

/** What to show in the query view: the chosen item if it still exists, otherwise the first table. */
export const resolveBrowsing = (
  schema: Schema,
  queries: SavedQuery[],
  browsing: Browsing | undefined,
): Browsing | undefined => {
  const exists =
    browsing?.kind === "table"
      ? schema.tables.some(({ name }) => name === browsing.name)
      : queries.some(({ name }) => name === browsing?.name);

  if (browsing && exists) return browsing;

  const first = schema.tables[0]?.name;

  return first ? { kind: "table", name: first } : undefined;
};
