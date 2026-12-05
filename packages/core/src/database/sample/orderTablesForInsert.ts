import type { Schema, Table } from "../schema/Schema";

/**
 * Orders tables so that tables are filled before the tables that link to
 * them. Tables in a cycle of links keep their original order.
 */
export const orderTablesForInsert = (schema: Schema): Table[] => {
  const ordered: Table[] = [];
  const placed = new Set<string>();
  let remaining = [...schema.tables];

  while (remaining.length > 0) {
    const ready = remaining.filter((table) =>
      table.columns.every(
        (column) =>
          column.type !== "link" ||
          column.table === table.name ||
          placed.has(column.table),
      ),
    );

    const next = ready.length > 0 ? ready : remaining.slice(0, 1);

    for (const table of next) {
      ordered.push(table);
      placed.add(table.name);
    }

    remaining = remaining.filter((table) => !placed.has(table.name));
  }

  return ordered;
};
