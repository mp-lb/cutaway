import type { Schema } from "../schema/Schema";
import { findTable } from "../schema/findTable";
import type { QueryJoin } from "./Query";
import type { ResolvedJoin } from "./ResolvedJoin";

export type ResolveJoinResult =
  | ({ ok: true } & ResolvedJoin)
  | { ok: false; message: string };

/** Checks a join against the tables already in the query, and finds its direction. */
export const resolveJoin = (
  schema: Schema,
  included: readonly string[],
  { table, via }: QueryJoin,
): ResolveJoinResult => {
  if (!findTable(schema, table)) {
    return { ok: false, message: `There's no table called "${table}".` };
  }

  if (included.includes(table)) {
    return { ok: false, message: `"${table}" is already in the query.` };
  }

  const link = findTable(schema, via.table)?.columns.find(
    ({ name }) => name === via.column,
  );

  if (link?.type !== "link") {
    return {
      ok: false,
      message: `${via.table}.${via.column} isn't a link column.`,
    };
  }

  if (included.includes(via.table) && link.table === table) {
    return { ok: true, direction: "forward", link };
  }

  if (via.table === table && included.includes(link.table)) {
    return { ok: true, direction: "back", link };
  }

  return {
    ok: false,
    message: `${via.table}.${via.column} doesn't connect "${table}" to the query.`,
  };
};
