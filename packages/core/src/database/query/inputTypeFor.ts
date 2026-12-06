import type { ValueColumnType } from "../schema/Schema";
import type { QueryColumnType } from "./QueryColumnType";

/** The type of input that compares with a column: ids and links are numbers. */
export const inputTypeFor = (type: QueryColumnType): ValueColumnType =>
  type === "id" || type === "link" ? "number" : type;
