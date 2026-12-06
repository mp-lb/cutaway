import type { QueryResult, Schema } from "@mp-lb/cutaway-core";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { tableColourFor } from "../canvas/tableColourFor";
import { columnKey } from "./columnKey";
import { ResultCell } from "./ResultCell";
import { tableGroups } from "./tableGroups";

type ResultTableProps = {
  schema: Schema;
  result: QueryResult;
};

const tint = (colour: string) =>
  `color-mix(in srgb, ${colour} 9%, transparent)`;

/**
 * A query's rows. Each table's columns sit under one coloured band with the
 * table's name, and keep a light tint of its colour all the way down, so a
 * join reads as tables placed side by side.
 */
export function ResultTable({ schema, result }: ResultTableProps) {
  const colours = result.columns.map(({ table }) =>
    tableColourFor(schema, table),
  );

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-0 hover:bg-transparent">
          {tableGroups(result.columns).map(({ table, span }, index) => (
            <TableHead
              className="h-auto border-x-2 border-background px-3 py-1.5 text-sm font-semibold text-white"
              colSpan={span}
              key={`${table}-${index}`}
              style={{ background: tableColourFor(schema, table) }}
            >
              {table}
            </TableHead>
          ))}
        </TableRow>
        <TableRow>
          {result.columns.map((column, index) => (
            <TableHead
              className="h-auto py-2"
              key={columnKey(column)}
              style={{ background: tint(colours[index] ?? "") }}
            >
              {column.column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {result.rows.map((row, rowIndex) => (
          <TableRow key={rowIndex}>
            {row.map((value, index) => (
              <TableCell
                key={index}
                style={{ background: tint(colours[index] ?? "") }}
              >
                <ResultCell value={value} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
