import type { QueryJoin } from "@mp-lb/cutaway-core";
import { OptionSelect } from "@/components/OptionSelect";
import { columnLabel } from "./columnLabel";

type AddJoinSelectProps = {
  joins: QueryJoin[];
  onAdd: (join: QueryJoin) => void;
};

/** Picks a linked table to join into the query. */
export function AddJoinSelect({ joins, onAdd }: AddJoinSelectProps) {
  return (
    <div className="w-80">
      <OptionSelect
        label="Join a table"
        onChange={(index) => {
          const join = joins[Number(index)];

          if (join) onAdd(join);
        }}
        options={joins.map((join, index) => ({
          value: String(index),
          label: `${join.table} through ${columnLabel(join.via)}`,
        }))}
        placeholder="Join a linked table…"
        value={undefined}
      />
    </div>
  );
}
