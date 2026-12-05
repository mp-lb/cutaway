import type { Schema } from "./Schema";
import type { SchemaProblem } from "./SchemaProblem";
import { checkTable } from "./checkTable";
import { isValidIdentifier } from "./isValidIdentifier";

/** Checks the rules the JSON shape can't express. */
export const checkSchema = (schema: Schema): SchemaProblem[] => {
  const problems: SchemaProblem[] = [];
  const seen = new Set<string>();

  for (const table of schema.tables) {
    if (!isValidIdentifier(table.name)) {
      problems.push({
        table: table.name,
        message: `"${table.name}" isn't a valid table name. Use lowercase letters, numbers and underscores, starting with a letter.`,
      });
    }

    if (seen.has(table.name)) {
      problems.push({
        table: table.name,
        message: `There's already a table called "${table.name}".`,
      });
    }

    seen.add(table.name);
    problems.push(...checkTable(table, schema));
  }

  return problems;
};
