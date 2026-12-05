import type { CellValue } from "../data/Data";
import type { Column } from "../schema/Schema";

const textToNumber = (value: Exclude<CellValue, null>): CellValue => {
  if (typeof value !== "string" || value.trim() === "") return value;

  const number = Number(value.trim());

  return Number.isFinite(number) ? number : value;
};

/**
 * Converts a value for a column's new type where the meaning is clear, such
 * as 5 to "5" or "true" to true. Anything else is left as it is, so the
 * change is refused with an explanation.
 */
export const convertCell = (
  value: CellValue,
  type: Column["type"],
): CellValue => {
  if (value === null) return null;

  switch (type) {
    case "text":
      return typeof value === "string" ? value : String(value);
    case "number":
      return textToNumber(value);
    case "link":
      return textToNumber(value);
    case "boolean":
      return value === "true" ? true : value === "false" ? false : value;
  }
};
