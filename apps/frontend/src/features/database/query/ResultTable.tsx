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

type ResultTableProps = {
  schema: Schema;
  result: QueryResult;
};

/** A query's rows. Each heading shows its table's colour and name. */
export function ResultTable({ schema, result }: ResultTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {result.columns.map((column) => (
            <TableHead className="h-auto py-2" key={columnKey(column)}>
              <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                <span
                  className="size-2 rounded-full"
                  style={{ background: tableColourFor(schema, column.table) }}
                />
                {column.table}
              </span>
              <span className="block">{column.column}</span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {result.rows.map((row, rowIndex) => (
          <TableRow key={rowIndex}>
            {row.map((value, index) => (
              <TableCell key={index}>
                <ResultCell value={value} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
