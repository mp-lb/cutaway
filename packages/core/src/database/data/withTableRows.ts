import type { Data, Row, TableData } from "./Data";

/** A copy of the data with one table's rows (and optionally next id) replaced. */
export const withTableRows = (
  data: Data,
  table: string,
  rows: Row[],
  nextId?: number,
): Data => {
  const current: TableData = data[table] ?? { nextId: 1, rows: [] };

  return { ...data, [table]: { nextId: nextId ?? current.nextId, rows } };
};
