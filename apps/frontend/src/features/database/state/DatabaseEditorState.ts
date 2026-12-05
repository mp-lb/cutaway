import type {
  ChangeEffect,
  ChangeFailure,
  Database,
} from "@mp-lb/cutaway-core";

export type Position = { x: number; y: number };

/** Where each table sits on the canvas, by table name. */
export type Layout = Record<string, Position>;

/** What the last data change did, for the summary and highlights. */
export type Outcome =
  | { kind: "effects"; effects: ChangeEffect[] }
  | { kind: "error"; error: ChangeFailure };

export type DatabaseEditorState = {
  database: Database;
  layout: Layout;
};
