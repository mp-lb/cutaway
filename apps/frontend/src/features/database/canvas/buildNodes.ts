import { tableRows, type Database } from "@mp-lb/cutaway-core";
import type { Layout } from "../state/DatabaseEditorState";
import type { TableNodeType } from "./TableNodeData";
import { tableColour } from "./tableColour";

type NodeOptions = {
  database: Database;
  layout: Layout;
  selected: string | undefined;
  highlighted: ReadonlySet<string>;
};

/** One canvas node per table. */
export const buildNodes = ({
  database,
  layout,
  selected,
  highlighted,
}: NodeOptions): TableNodeType[] =>
  database.schema.tables.map((table, index) => ({
    id: table.name,
    type: "table",
    position: layout[table.name] ?? { x: 0, y: 0 },
    selected: table.name === selected,
    data: {
      table,
      colour: tableColour(index),
      rowCount: tableRows(database.data, table.name).length,
      highlighted: highlighted.has(table.name),
    },
  }));
