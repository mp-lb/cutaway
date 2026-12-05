import type { CellValue } from "@mp-lb/cutaway-core";

/** One cell of a query result. Empty cells show a dash. */
export function ResultCell({ value }: { value: CellValue }) {
  if (value === null) return <span className="text-muted-foreground">—</span>;

  return (
    <span className={typeof value === "string" ? undefined : "font-mono"}>
      {String(value)}
    </span>
  );
}
