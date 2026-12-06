import * as core from "@mp-lb/cutaway-core";
import type {
  ChangeFailure,
  ChangeResult,
  Column,
  Query,
} from "@mp-lb/cutaway-core";
import { useEffect, useState } from "react";
import { writeStoredJson } from "@/lib/writeStoredJson";
import type {
  Browsing,
  DatabaseEditorState,
  Layout,
  Outcome,
  Position,
} from "./DatabaseEditorState";
import { checkQueryName } from "./checkQueryName";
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

  const [browsing, setBrowsing] = useState<Browsing | undefined>(() => {
    const first = state.database.schema.tables[0]?.name;

    return first ? { kind: "table", name: first } : undefined;
  });

  const [outcome, setOutcome] = useState<Outcome>();
  const { database } = state;

  useEffect(() => writeStoredJson(databaseStorageKey, state), [state]);

  const commit = (
    result: ChangeResult,
    changeLayout: (layout: Layout) => Layout = (layout) => layout,
  ): ChangeFailure | undefined => {
    if (!result.ok) return result.error;
    setState((current) => ({
      ...current,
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
    const first = next.database.schema.tables[0]?.name;

    setSelected(first);
    setBrowsing(first ? { kind: "table", name: first } : undefined);
    setOutcome(undefined);
  };

  const tableNames = database.schema.tables.map(({ name }) => name);
  const queryNames = state.queries.map(({ name }) => name);

  const mapQueries = (change: (query: Query) => Query) =>
    setState((current) => ({
      ...current,
      queries: current.queries.map((saved) => ({
        ...saved,
        query: change(saved.query),
      })),
    }));

  return {
    database,
    layout: state.layout,
    queries: state.queries,
    selected,
    browsing,
    outcome,
    select: setSelected,
    browse: (next: Browsing) => {
      setBrowsing(next);
      setOutcome(undefined);
    },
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

      if (error) return error;
      mapQueries((query) => core.renameTableInQuery(query, from, to));
      if (selected === from) setSelected(to);

      if (browsing?.kind === "table" && browsing.name === from) {
        setBrowsing({ kind: "table", name: to });
      }

      return undefined;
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
    updateColumn: (table: string, name: string, column: Column) => {
      const error = commit(core.updateColumn(database, table, name, column));

      if (!error && column.name !== name) {
        mapQueries((query) =>
          core.renameColumnInQuery(query, table, name, column.name),
        );
      }

      return error;
    },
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
    addQuery: (from: string) => {
      const name = nextName(`${from}_query`, queryNames);

      setState((current) => ({
        ...current,
        queries: [
          ...current.queries,
          { name, query: { from, joins: [], filters: [] } },
        ],
      }));

      setBrowsing({ kind: "query", name });
    },
    renameQuery: (from: string, to: string): string | undefined => {
      const problem = checkQueryName(
        to,
        queryNames.filter((name) => name !== from),
      );

      if (problem) return problem;

      setState((current) => ({
        ...current,
        queries: current.queries.map((saved) =>
          saved.name === from ? { ...saved, name: to } : saved,
        ),
      }));

      if (browsing?.kind === "query" && browsing.name === from) {
        setBrowsing({ kind: "query", name: to });
      }

      return undefined;
    },
    updateQuery: (name: string, query: Query) =>
      setState((current) => ({
        ...current,
        queries: current.queries.map((saved) =>
          saved.name === name ? { ...saved, query } : saved,
        ),
      })),
    removeQuery: (name: string) => {
      setState((current) => ({
        ...current,
        queries: current.queries.filter((saved) => saved.name !== name),
      }));

      setBrowsing(undefined);
    },
    tidyLayout: () =>
      setState((current) => ({
        ...current,
        layout: layoutSchema(current.database.schema),
      })),
    /** Keeps the database a procedure call left behind. */
    applyDatabase: (next: core.Database) =>
      setState((current) => ({ ...current, database: next })),
    reset: () => replace(createExampleState()),
  };
};

export type DatabaseEditor = ReturnType<typeof useDatabaseEditor>;
