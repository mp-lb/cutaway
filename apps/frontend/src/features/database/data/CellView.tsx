import type { CellValue, Column, Database } from "@mp-lb/cutaway-core";
import { ArrowRightIcon } from "lucide-react";
import { rowLabel } from "./rowLabel";

type CellViewProps = {
  column: Column;
  value: CellValue;
  database: Database;
};

/** One cell's value. Links show which row they point at. */
export function CellView({ column, value, database }: CellViewProps) {
  if (value === null || value === undefined)
    return <span className="text-muted-foreground">—</span>;

  if (column.type === "link" && typeof value === "number") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
        <ArrowRightIcon className="size-3" />
        {column.table} {rowLabel(database, column.table, value)}
      </span>
    );
  }

  return (
    <span className={typeof value === "string" ? undefined : "font-mono"}>
      {String(value)}
    </span>
  );
}
