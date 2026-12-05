import { findDataProblems, parseSchema, type Data } from "@mp-lb/cutaway-core";
import { readStoredJson } from "@/lib/readStoredJson";
import type { DatabaseEditorState, Layout } from "./DatabaseEditorState";
import { databaseStorageKey } from "./databaseStorageKey";
import { layoutSchema } from "./layoutSchema";
import { readStoredQueries } from "./readStoredQueries";

type Stored = {
  database?: { schema?: unknown; data?: unknown };
  layout?: unknown;
  queries?: unknown;
};

/**
 * The database saved in this browser, if it's still valid: a correct schema
 * and rows that obey it, plus its queries. Anything else is ignored.
 */
export const readStoredState = (): DatabaseEditorState | undefined => {
  try {
    const stored = readStoredJson(databaseStorageKey) as Stored | undefined;
    const schema = parseSchema(stored?.database?.schema);

    if (!schema.ok || typeof stored?.database?.data !== "object")
      return undefined;

    const database = {
      schema: schema.schema,
      data: stored.database.data as Data,
    };

    if (findDataProblems(database).length > 0) return undefined;

    const layout =
      typeof stored.layout === "object" && stored.layout !== null
        ? (stored.layout as Layout)
        : {};

    return {
      database,
      layout: { ...layoutSchema(schema.schema), ...layout },
      queries: readStoredQueries(stored.queries, schema.schema),
    };
  } catch {
    return undefined;
  }
};
