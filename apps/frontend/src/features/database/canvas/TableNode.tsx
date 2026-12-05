import { Handle, Position, type NodeProps } from "@xyflow/react";
import { AsteriskIcon, FingerprintIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TableNodeType } from "./TableNodeData";
import { columnTypeLabel } from "./columnTypeLabel";

const rowClass = "relative flex h-8 items-center gap-2 px-3 text-sm";

/** A table on the canvas: its name, row count and columns, Scratch-style. */
export function TableNode({ data, selected }: NodeProps<TableNodeType>) {
  const { table, colour, rowCount, highlighted } = data;

  return (
    <div
      className={cn(
        "w-64 overflow-hidden rounded-xl border-2 bg-card shadow-md transition-shadow",
        selected && "ring-4 ring-ring/40",
        highlighted && "ring-4 ring-destructive/50",
      )}
      style={{ borderColor: colour }}
    >
      <div
        className="flex items-center justify-between px-3 py-2 text-white"
        style={{ background: colour }}
      >
        <span className="font-heading font-semibold">{table.name}</span>
        <span className="rounded-full bg-black/20 px-2 text-xs">
          {rowCount} {rowCount === 1 ? "row" : "rows"}
        </span>
      </div>
      <div className={cn(rowClass, "text-muted-foreground")}>
        <Handle
          className="!size-2.5 !border-2 !bg-card"
          id="id"
          position={Position.Left}
          style={{ borderColor: colour }}
          type="target"
        />
        <span className="font-medium">id</span>
        <span className="ml-auto text-xs">number · automatic</span>
      </div>
      {table.columns.map((column) => (
        <div className={cn(rowClass, "border-t")} key={column.name}>
          <span className="truncate font-medium">{column.name}</span>
          {column.required ? (
            <AsteriskIcon
              aria-label="required"
              className="size-3 shrink-0 text-destructive"
            />
          ) : null}
          {column.unique ? (
            <FingerprintIcon
              aria-label="unique"
              className="size-3 shrink-0 text-muted-foreground"
            />
          ) : null}
          <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">
            {columnTypeLabel(column)}
          </span>
          {column.type === "link" ? (
            <Handle
              className="!size-2.5 !border-2 !bg-card"
              id={column.name}
              position={Position.Right}
              style={{ borderColor: colour }}
              type="source"
            />
          ) : null}
        </div>
      ))}
      {table.columns.length === 0 ? (
        <div
          className={cn(
            rowClass,
            "border-t text-xs text-muted-foreground italic",
          )}
        >
          No columns yet
        </div>
      ) : null}
    </div>
  );
}
