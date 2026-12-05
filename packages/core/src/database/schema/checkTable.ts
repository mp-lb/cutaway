import type { Schema, Table } from "./Schema";
import type { SchemaProblem } from "./SchemaProblem";
import { isValidIdentifier } from "./isValidIdentifier";

const nameRule =
  "Use lowercase letters, numbers and underscores, starting with a letter.";

/** Checks one table's columns: names, duplicates and links. */
export const checkTable = (table: Table, schema: Schema): SchemaProblem[] => {
  const problems: SchemaProblem[] = [];

  const at = (column: string, message: string) =>
    problems.push({ table: table.name, column, message });

  const seen = new Set<string>();

  for (const column of table.columns) {
    if (column.name === "id") {
      at(column.name, 'Every table already has an "id" column.');
    } else if (!isValidIdentifier(column.name)) {
      at(
        column.name,
        `"${column.name}" isn't a valid column name. ${nameRule}`,
      );
    }

    if (seen.has(column.name)) {
      at(column.name, `There's already a column called "${column.name}".`);
    }

    seen.add(column.name);

    if (column.type !== "link") continue;

    if (!schema.tables.some(({ name }) => name === column.table)) {
      at(
        column.name,
        `This links to "${column.table}", but there's no table with that name.`,
      );
    }

    if (column.required && column.onDelete === "clear") {
      at(
        column.name,
        "A required link can't be cleared when its row is deleted. Choose another delete rule, or make it optional.",
      );
    }
  }

  return problems;
};
