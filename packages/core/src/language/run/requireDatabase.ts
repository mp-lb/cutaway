import type { Database } from "../../database/data/Data";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** The call's database, or an error when the call wasn't given one. */
export const requireDatabase = (
  context: ExecutionContext,
  nodeId: string | undefined,
): Database => {
  if (context.database) return context.database;

  throw new RuntimeError("This program isn't connected to a database.", nodeId);
};
