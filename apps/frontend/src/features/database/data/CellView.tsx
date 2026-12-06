import type { CellValue, Column } from "@mp-lb/cutaway-core";
import { ArrowRightIcon } from "lucide-react";

type CellViewProps = {
  column: Column;
  value: CellValue;
};

/**
 * One cell's value. A link shows only what's stored, the id, plus which table
 * it points into. It deliberately doesn't look up the other row: seeing that
 * takes a join.
 */
export function CellView({ column, value }: CellViewProps) {
  if (value === null || value === undefined)
    return <span className="text-muted-foreground">—</span>;

  if (column.type === "link" && typeof value === "number") {
    return (
      <span
        className="inline-flex items-center gap-1.5"
        title={`Points to row ${value} in ${column.table}`}
      >
        <span className="font-mono">{value}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          <ArrowRightIcon className="size-3" />
          {column.table}
        </span>
      </span>
    );
  }

  return (
    <span className={typeof value === "string" ? undefined : "font-mono"}>
      {String(value)}
    </span>
  );
}
