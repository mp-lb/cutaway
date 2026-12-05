import type { Schema } from "../schema/Schema";
import type { Query } from "./Query";
import type { QueryProblem } from "./QueryProblem";
import { checkQuery } from "./checkQuery";
import { querySchema } from "./querySchema";

export type ParseQueryResult =
  | { ok: true; query: Query }
  | { ok: false; problems: QueryProblem[] };

/** Validates untrusted JSON as a query: its shape, then against the schema. */
export const parseQuery = (schema: Schema, json: unknown): ParseQueryResult => {
  const parsed = querySchema.safeParse(json);

  if (!parsed.success) {
    return {
      ok: false,
      problems: parsed.error.issues.map((issue) => ({
        message: `${issue.path.join(".") || "query"}: ${issue.message}`,
      })),
    };
  }

  const problems = checkQuery(schema, parsed.data);

  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, query: parsed.data };
};
