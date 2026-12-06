import type { ColumnRef } from "@mp-lb/cutaway-core";

export type TableGroup = { table: string; span: number };

/** Runs of neighbouring result columns that come from the same table. */
export const tableGroups = (columns: readonly ColumnRef[]): TableGroup[] =>
  columns.reduce<TableGroup[]>((groups, { table }) => {
    const last = groups.at(-1);

    return last?.table === table
      ? [...groups.slice(0, -1), { table, span: last.span + 1 }]
      : [...groups, { table, span: 1 }];
  }, []);
