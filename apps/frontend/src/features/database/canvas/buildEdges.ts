import { MarkerType, type Edge } from "@xyflow/react";
import type { Schema } from "@mp-lb/cutaway-core";

const lineColour = "#8b8d98";

/** One line per link column, from the column to the table it points at. */
export const buildEdges = (schema: Schema): Edge[] =>
  schema.tables.flatMap((table) =>
    table.columns.flatMap((column) =>
      column.type === "link"
        ? [
            {
              id: `${table.name}.${column.name}`,
              source: table.name,
              sourceHandle: column.name,
              target: column.table,
              targetHandle: "id",
              type: "smoothstep",
              markerEnd: { type: MarkerType.ArrowClosed, color: lineColour },
              style: { stroke: lineColour, strokeWidth: 2 },
            },
          ]
        : [],
    ),
  );
