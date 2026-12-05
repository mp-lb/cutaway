import "@xyflow/react/dist/style.css";
import { Background, Controls, ReactFlow, type NodeTypes } from "@xyflow/react";
import type { Database } from "@mp-lb/cutaway-core";
import { useMemo, useState } from "react";
import { useIsDarkMode } from "@/hooks/useIsDarkMode";
import type { Layout, Position } from "../state/DatabaseEditorState";
import { FitViewOnChange } from "./FitViewOnChange";
import { TableNode } from "./TableNode";
import type { TableNodeType } from "./TableNodeData";
import { buildEdges } from "./buildEdges";
import { buildNodes } from "./buildNodes";

const nodeTypes: NodeTypes = { table: TableNode };

type SchemaCanvasProps = {
  database: Database;
  layout: Layout;
  selected: string | undefined;
  highlighted: ReadonlySet<string>;
  onSelect: (table: string | undefined) => void;
  onMove: (table: string, position: Position) => void;
};

/** The database design as a diagram: tables as boxes, links as lines. */
export function SchemaCanvas({
  database,
  layout,
  selected,
  highlighted,
  onSelect,
  onMove,
}: SchemaCanvasProps) {
  const dark = useIsDarkMode();

  const built = useMemo(
    () => buildNodes({ database, layout, selected, highlighted }),
    [database, layout, selected, highlighted],
  );

  const edges = useMemo(() => buildEdges(database.schema), [database.schema]);
  // Nodes are kept locally while dragging so movement is smooth; the saved
  // layout only changes when a drag ends.
  const [nodes, setNodes] = useState<TableNodeType[]>(built);
  const [lastBuilt, setLastBuilt] = useState(built);

  if (built !== lastBuilt) {
    setLastBuilt(built);
    setNodes(built);
  }

  return (
    <ReactFlow
      colorMode={dark ? "dark" : "light"}
      edges={edges}
      fitView
      fitViewOptions={{ padding: 0.15 }}
      minZoom={0.2}
      nodeTypes={nodeTypes}
      nodes={nodes}
      nodesConnectable={false}
      onNodeClick={(_event, node) => onSelect(node.id)}
      onNodeDrag={(_event, node) =>
        setNodes((current) =>
          current.map((item) =>
            item.id === node.id ? { ...item, position: node.position } : item,
          ),
        )
      }
      onNodeDragStop={(_event, node) => onMove(node.id, node.position)}
      onPaneClick={() => onSelect(undefined)}
    >
      <Background gap={24} />
      <Controls showInteractive={false} />
      <FitViewOnChange
        watch={database.schema.tables.map(({ name }) => name).join(",")}
      />
    </ReactFlow>
  );
}
