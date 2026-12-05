import type { Node } from "@xyflow/react";
import type { Table } from "@mp-lb/cutaway-core";

export type TableNodeData = {
  table: Table;
  colour: string;
  rowCount: number;
};

export type TableNodeType = Node<TableNodeData, "table">;
