import type { Column } from "../schema/Schema";

/** How each column type is described in messages. */
export const typeLabels: Record<Column["type"], string> = {
  number: "a number",
  text: "text",
  boolean: "true or false",
  link: "a row id",
};
