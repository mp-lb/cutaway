import {
  availableJoins,
  checkQuery,
  queryToSql,
  removeQueryJoin,
  runQuery,
  type Query,
  type SavedQuery,
} from "@mp-lb/cutaway-core";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { OptionSelect } from "@/components/OptionSelect";
import { Button } from "@/components/ui/button";
import { NameField } from "../panel/NameField";
import type { DatabaseEditor } from "../state/useDatabaseEditor";
import { AddJoinSelect } from "./AddJoinSelect";
import { FilterRow } from "./FilterRow";
import { JoinItem } from "./JoinItem";
import { ResultTable } from "./ResultTable";
import { SqlView } from "./SqlView";
import { newFilter } from "./newFilter";
import { queryColumns } from "./queryColumns";

type QueryEditorProps = {
  saved: SavedQuery;
  editor: DatabaseEditor;
};

/** Builds a saved query from dropdowns, with its results and SQL below. */
export function QueryEditor({ saved, editor }: QueryEditorProps) {
  const { schema } = editor.database;
  const { query } = saved;
  const problems = checkQuery(schema, query);
  const outcome = runQuery(editor.database, query);
  const columns = queryColumns(schema, query);
  const joins = availableJoins(schema, query);
  const update = (next: Query) => editor.updateQuery(saved.name, next);

  const general = problems.filter(
    (problem) => problem.join === undefined && problem.filter === undefined,
  );

  return (
    <div className="grid gap-6 p-4">
      <div className="flex items-start gap-2">
        <NameField
          className="max-w-sm flex-1"
          key={saved.name}
          label="Query name"
          onCommit={(name) => editor.renameQuery(saved.name, name)}
          value={saved.name}
        />
        <Button
          className="ml-auto text-destructive"
          onClick={() => editor.removeQuery(saved.name)}
          size="sm"
          type="button"
          variant="ghost"
        >
          <Trash2Icon />
          Delete query
        </Button>
      </div>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">Start from</h3>
        <div className="w-80">
          <OptionSelect
            invalid={general.length > 0}
            label="Start from table"
            onChange={(from) => update({ from, joins: [], filters: [] })}
            options={schema.tables.map(({ name }) => ({
              value: name,
              label: name,
            }))}
            value={query.from}
          />
        </div>
        {general.map(({ message }) => (
          <p className="text-xs text-destructive" key={message}>
            {message}
          </p>
        ))}
      </section>
      <section className="grid gap-2">
        <div>
          <h3 className="text-sm font-medium">Joins</h3>
          <p className="text-xs text-muted-foreground">
            Bring in rows from linked tables. Rows with no match are kept, with
            empty cells.
          </p>
        </div>
        {query.joins.map((join, index) => (
          <JoinItem
            join={join}
            key={`${join.table}-${index}`}
            onRemove={() => update(removeQueryJoin(schema, query, index))}
            problem={
              problems.find((problem) => problem.join === index)?.message
            }
            schema={schema}
          />
        ))}
        {joins.length > 0 ? (
          <AddJoinSelect
            joins={joins}
            onAdd={(join) =>
              update({ ...query, joins: [...query.joins, join] })
            }
          />
        ) : (
          <p className="text-xs text-muted-foreground">
            No more linked tables to join.
          </p>
        )}
      </section>
      <section className="grid gap-2">
        <div>
          <h3 className="text-sm font-medium">Filters</h3>
          <p className="text-xs text-muted-foreground">
            Keep only the rows that match every filter.
          </p>
        </div>
        {query.filters.map((filter, index) => (
          <FilterRow
            columns={columns}
            filter={filter}
            key={index}
            onChange={(next) =>
              update({
                ...query,
                filters: query.filters.map((item, position) =>
                  position === index ? next : item,
                ),
              })
            }
            onRemove={() =>
              update({
                ...query,
                filters: query.filters.filter(
                  (_item, position) => position !== index,
                ),
              })
            }
            problem={
              problems.find((problem) => problem.filter === index)?.message
            }
            schema={schema}
          />
        ))}
        <Button
          className="justify-self-start"
          disabled={columns.length === 0}
          onClick={() => {
            const column = columns[1] ?? columns[0];

            if (column) {
              update({
                ...query,
                filters: [...query.filters, newFilter(schema, column)],
              });
            }
          }}
          size="sm"
          type="button"
          variant="outline"
        >
          <PlusIcon />
          Add filter
        </Button>
      </section>
      <section className="grid gap-2">
        {outcome.ok ? (
          <>
            <h3 className="text-sm font-medium">
              {outcome.result.rows.length}{" "}
              {outcome.result.rows.length === 1 ? "row" : "rows"}
              {outcome.result.truncated ? " (only the first are shown)" : ""}
            </h3>
            <SqlView sql={queryToSql(schema, query)} />
            {outcome.result.rows.length > 0 ? (
              <ResultTable result={outcome.result} schema={schema} />
            ) : (
              <p className="text-sm text-muted-foreground">
                No rows match this query.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Fix the problems above to see the results.
          </p>
        )}
      </section>
    </div>
  );
}
