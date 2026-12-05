import type { Node } from "@xyflow/react";
import type { Table } from "@mp-lb/cutaway-core";

export type TableNodeData = {
  table: Table;
  colour: string;
  rowCount: number;
  /** Changed by the last data change, so it should stand out. */
  highlighted: boolean;
};

export type TableNodeType = Node<TableNodeData, "table">;
