import type { Database } from "../../database/data/Data";
import type { SavedQuery } from "../../database/query/SavedQuery";
import type { RunLimits } from "./RunLimits";

export type RunOptions = {
  /** The database the call reads and saves to. Without one, database blocks fail. */
  database?: Database;
  /** Saved queries the call can run by name. */
  queries?: readonly SavedQuery[];
  limits?: Partial<RunLimits>;
  /** Clock and randomness can be replaced, so runs are repeatable in tests. */
  now?: () => number;
  random?: () => number;
};
