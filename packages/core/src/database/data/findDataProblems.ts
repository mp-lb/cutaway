import type { Database } from "./Data";
import type { DataProblem } from "./DataProblem";
import { checkCell } from "./checkCell";
import { tableRows } from "./tableRows";

/**
 * Every cell that breaks a rule of the schema. This is the one place data is
 * checked: every change is applied and then rejected if this finds anything.
 */
export const findDataProblems = ({ schema, data }: Database): DataProblem[] =>
  schema.tables.flatMap((table) => {
    const rows = tableRows(data, table.name);

    return rows.flatMap((row) =>
      table.columns.flatMap((column) => {
        const message = checkCell(column, row, rows, data);

        return message
          ? [{ table: table.name, id: row.id, column: column.name, message }]
          : [];
      }),
    );
  });
