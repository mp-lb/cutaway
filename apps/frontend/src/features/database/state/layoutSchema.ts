import type { Schema } from "@mp-lb/cutaway-core";
import type { Layout } from "./DatabaseEditorState";

const columnWidth = 440;
const rowGap = 60;
const rowHeight = (columns: number) => 72 + 32 * columns;

/**
 * Places tables in columns, left to right in the order data flows: a table
 * sits one column to the right of the furthest table it links to.
 */
export const layoutSchema = (schema: Schema): Layout => {
  const depth = new Map<string, number>();

  const depthOf = (name: string, visiting: Set<string>): number => {
    const known = depth.get(name);

    if (known !== undefined) return known;
    if (visiting.has(name)) return 0;
    visiting.add(name);

    const table = schema.tables.find((found) => found.name === name);

    const targets = (table?.columns ?? []).flatMap((column) =>
      column.type === "link" && column.table !== name ? [column.table] : [],
    );

    const result =
      Math.max(-1, ...targets.map((target) => depthOf(target, visiting))) + 1;

    depth.set(name, result);

    return result;
  };

  const nextY = new Map<number, number>();
  const layout: Layout = {};

  for (const table of schema.tables) {
    const column = depthOf(table.name, new Set());
    const y = nextY.get(column) ?? 0;

    layout[table.name] = { x: column * columnWidth, y };
    nextY.set(column, y + rowHeight(table.columns.length + 1) + rowGap);
  }

  return layout;
};
