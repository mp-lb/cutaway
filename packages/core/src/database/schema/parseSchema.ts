import type { Schema } from "./Schema";
import type { SchemaProblem } from "./SchemaProblem";
import { checkSchema } from "./checkSchema";
import { schemaSchema } from "./schemaSchema";

export type ParseSchemaResult =
  | { ok: true; schema: Schema }
  | { ok: false; problems: SchemaProblem[] };

/** Validates untrusted JSON as a schema: its shape, then its rules. */
export const parseSchema = (json: unknown): ParseSchemaResult => {
  const parsed = schemaSchema.safeParse(json);

  if (!parsed.success) {
    return {
      ok: false,
      problems: parsed.error.issues.map((issue) => ({
        message: `${issue.path.join(".") || "schema"}: ${issue.message}`,
      })),
    };
  }

  const problems = checkSchema(parsed.data);

  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, schema: parsed.data };
};
