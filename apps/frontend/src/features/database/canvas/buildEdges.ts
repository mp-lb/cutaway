import { MarkerType, type Edge } from "@xyflow/react";
import type { Schema } from "@mp-lb/cutaway-core";
import { deleteRuleStyles } from "./deleteRuleStyles";

/** One line per link column, from the column to the table it points at. */
export const buildEdges = (schema: Schema): Edge[] =>
  schema.tables.flatMap((table) =>
    table.columns.flatMap((column) => {
      if (column.type !== "link") return [];

      const style = deleteRuleStyles[column.onDelete];

      return [
        {
          id: `${table.name}.${column.name}`,
          source: table.name,
          sourceHandle: column.name,
          target: column.table,
          targetHandle: "id",
          type: "smoothstep",
          label: style.label,
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 999,
          labelStyle: { fill: "white", fontSize: 11, fontWeight: 600 },
          labelBgStyle: { fill: style.colour },
          markerEnd: { type: MarkerType.ArrowClosed, color: style.colour },
          style: {
            stroke: style.colour,
            strokeWidth: 2,
            strokeDasharray: style.dashed ? "6 4" : undefined,
          },
        },
      ];
    }),
  );
