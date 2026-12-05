import type { Query } from "./Query";

/** A query with a table renamed everywhere it appears. */
export const renameTableInQuery = (
  query: Query,
  from: string,
  to: string,
): Query => {
  const rename = (name: string) => (name === from ? to : name);

  return {
    from: rename(query.from),
    joins: query.joins.map(({ table, via }) => ({
      table: rename(table),
      via: { ...via, table: rename(via.table) },
    })),
    filters: query.filters.map((filter) => ({
      ...filter,
      table: rename(filter.table),
    })),
  };
};
