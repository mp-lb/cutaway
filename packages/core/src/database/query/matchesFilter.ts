import type { CellValue } from "../data/Data";
import type { FilterOperator } from "./Query";

/**
 * Whether a cell passes a filter. Like SQL, comparisons never match an empty
 * cell, not even `not_equals`. `contains` ignores case.
 */
export const matchesFilter = (
  cell: CellValue,
  operator: FilterOperator,
  value: CellValue,
): boolean => {
  if (operator === "empty") return cell === null;
  if (operator === "not_empty") return cell !== null;
  if (cell === null || value === null) return false;

  switch (operator) {
    case "equals":
      return cell === value;
    case "not_equals":
      return cell !== value;
    case "contains":
      return (
        typeof cell === "string" &&
        typeof value === "string" &&
        cell.toLowerCase().includes(value.toLowerCase())
      );
  }

  if (typeof cell !== "number" || typeof value !== "number") return false;

  switch (operator) {
    case "greater":
      return cell > value;
    case "less":
      return cell < value;
    case "at_least":
      return cell >= value;
    case "at_most":
      return cell <= value;
  }
};
