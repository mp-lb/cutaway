import * as core from "@mp-lb/cutaway-core";
import type { ChangeFailure, ChangeResult, Column } from "@mp-lb/cutaway-core";
import { useEffect, useState } from "react";
import { writeStoredJson } from "@/lib/writeStoredJson";
import type {
  DatabaseEditorState,
  Layout,
  Outcome,
  Position,
} from "./DatabaseEditorState";
import { createExampleState } from "./createExampleState";
import { databaseStorageKey } from "./databaseStorageKey";
import { layoutSchema } from "./layoutSchema";
import { nextName } from "./nextName";
import { placeNewTable } from "./placeNewTable";
import { readStoredState } from "./readStoredState";
import { renameKey } from "./renameKey";

/**
 * All state for the database page and every action on it. Actions go through
 * the core engine, so a change either fully applies or returns why it can't.
 */
export const useDatabaseEditor = () => {
  const [state, setState] = useState(
    () => readStoredState() ?? createExampleState(),
  );

  const [selected, setSelected] = useState<string | undefined>(
    () => state.database.schema.tables[0]?.name,
  );

  const [outcome, setOutcome] = useState<Outcome>();
  const { database } = state;

  useEffect(() => writeStoredJson(databaseStorageKey, state), [state]);

  const commit = (
    result: ChangeResult,
    changeLayout: (layout: Layout) => Layout = (layout) => layout,
  ): ChangeFailure | undefined => {
    if (!result.ok) return result.error;
    setState((current) => ({
      database: result.database,
      layout: changeLayout(current.layout),
    }));

    return undefined;
  };

  const commitData = (result: ChangeResult): ChangeFailure | undefined => {
    setOutcome(
      result.ok
        ? { kind: "effects", effects: result.effects }
        : { kind: "error", error: result.error },
    );

    return commit(result);
  };

  const replace = (next: DatabaseEditorState) => {
    setState(next);
    setSelected(next.database.schema.tables[0]?.name);
    setOutcome(undefined);
  };

  const tableNames = database.schema.tables.map(({ name }) => name);

  return {
    database,
    layout: state.layout,
    selected,
    outcome,
    select: setSelected,
    clearOutcome: () => setOutcome(undefined),
    moveTable: (name: string, position: Position) =>
      setState((current) => ({
        ...current,
        layout: { ...current.layout, [name]: position },
      })),
    addTable: () => {
      const name = nextName("new_table", tableNames);

      const error = commit(core.addTable(database, name), (layout) => ({
        ...layout,
        [name]: placeNewTable(layout),
      }));

      if (!error) setSelected(name);
    },
    renameTable: (from: string, to: string) => {
      const error = commit(core.renameTable(database, from, to), (layout) =>
        renameKey(layout, from, to),
      );

      if (!error && selected === from) setSelected(to);

      return error;
    },
    removeTable: (name: string) => {
      const error = commit(core.removeTable(database, name), (layout) =>
        Object.fromEntries(
          Object.entries(layout).filter(([table]) => table !== name),
        ),
      );

      if (!error) setSelected(undefined);

      return error;
    },
    addColumn: (table: string) => {
      const taken =
        core
          .findTable(database.schema, table)
          ?.columns.map(({ name }) => name) ?? [];

      return commit(
        core.addColumn(database, table, {
          name: nextName("new_column", taken),
          type: "text",
          required: false,
          unique: false,
        }),
      );
    },
    updateColumn: (table: string, name: string, column: Column) =>
      commit(core.updateColumn(database, table, name, column)),
    removeColumn: (table: string, name: string) =>
      commit(core.removeColumn(database, table, name)),
    insertRow: (table: string, values: Record<string, unknown>) =>
      commitData(core.insertRow(database, table, values)),
    updateRow: (table: string, id: number, values: Record<string, unknown>) =>
      commitData(core.updateRow(database, table, id, values)),
    deleteRow: (table: string, id: number) =>
      commitData(core.deleteRow(database, table, id)),
    regenerateData: () => {
      const seed = Math.floor(Math.random() * 1e9);

      setState((current) => ({
        ...current,
        database: core.generateSampleData(database.schema, { seed }),
      }));

      setOutcome(undefined);
    },
    clearData: () => {
      setState((current) => ({
        ...current,
        database: { ...database, data: core.emptyData(database.schema) },
      }));

      setOutcome(undefined);
    },
    tidyLayout: () =>
      setState((current) => ({
        ...current,
        layout: layoutSchema(current.database.schema),
      })),
    reset: () => replace(createExampleState()),
  };
};

export type DatabaseEditor = ReturnType<typeof useDatabaseEditor>;
