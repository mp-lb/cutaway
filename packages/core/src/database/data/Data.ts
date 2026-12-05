import type { Schema } from "../schema/Schema";

/** A single cell: links hold the linked row's id, a number. */
export type CellValue = number | string | boolean | null;

/** A row: its automatic `id` plus one value per column. */
export type Row = Record<string, CellValue> & { id: number };

export type TableData = {
  /** The id the next inserted row gets. Ids are never reused. */
  nextId: number;
  rows: Row[];
};

/** Every table's rows, by table name. */
export type Data = Record<string, TableData>;

/** A schema and the rows stored in it. The rows always obey the schema. */
export type Database = {
  schema: Schema;
  data: Data;
};
