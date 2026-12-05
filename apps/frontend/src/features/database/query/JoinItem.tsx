import type { QueryJoin, Schema } from "@mp-lb/cutaway-core";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tableColourFor } from "../canvas/tableColourFor";
import { columnKey } from "./columnKey";

type JoinItemProps = {
  schema: Schema;
  join: QueryJoin;
  problem: string | undefined;
  onRemove: () => void;
};

/** One join in a query: the table it brings in, and the link it follows. */
export function JoinItem({ schema, join, problem, onRemove }: JoinItemProps) {
  return (
    <div className="grid gap-1">
      <div className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm">
        <span className="text-muted-foreground">Join</span>
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: tableColourFor(schema, join.table) }}
        />
        <span className="font-mono font-medium">{join.table}</span>
        <span className="text-muted-foreground">through</span>
        <span className="font-mono">{columnKey(join.via)}</span>
        <Button
          aria-label={`Remove join ${join.table}`}
          className="ml-auto"
          onClick={onRemove}
          size="icon-xs"
          type="button"
          variant="ghost"
        >
          <XIcon />
        </Button>
      </div>
      {problem ? <p className="text-xs text-destructive">{problem}</p> : null}
    </div>
  );
}
