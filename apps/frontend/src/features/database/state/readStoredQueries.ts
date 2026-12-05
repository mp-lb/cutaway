import {
  checkQuery,
  savedQuerySchema,
  shopQueries,
  type SavedQuery,
  type Schema,
} from "@mp-lb/cutaway-core";

/**
 * Saved queries from storage. Queries are kept even if they no longer fit
 * the schema, so the query view can show what's wrong. With nothing saved,
 * the shop examples that fit the schema are used.
 */
export const readStoredQueries = (
  stored: unknown,
  schema: Schema,
): SavedQuery[] => {
  if (Array.isArray(stored)) {
    return stored.flatMap((item) => {
      const parsed = savedQuerySchema.safeParse(item);

      return parsed.success ? [parsed.data] : [];
    });
  }

  return shopQueries.filter(
    ({ query }) => checkQuery(schema, query).length === 0,
  );
};
