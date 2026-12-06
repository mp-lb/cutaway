import type { CellValue, QueryInput } from "@mp-lb/cutaway-core";
import { FilterValueInput } from "./FilterValueInput";

type QueryInputsPanelProps = {
  inputs: QueryInput[];
  values: Record<string, CellValue>;
  onChange: (name: string, value: CellValue) => void;
};

/** Values to try the query with, one per input. */
export function QueryInputsPanel({
  inputs,
  values,
  onChange,
}: QueryInputsPanelProps) {
  return (
    <section className="grid gap-2">
      <div>
        <h3 className="text-sm font-medium">Try with</h3>
        <p className="text-xs text-muted-foreground">
          This query has inputs, so it can be run with different values. A
          procedure gives these when it runs the query.
        </p>
      </div>
      {inputs.map(({ name, type }) => (
        <label className="flex items-center gap-2 text-sm" key={name}>
          <span className="w-32 truncate font-mono">{name}</span>
          <span className="w-48">
            <FilterValueInput
              key={type}
              onChange={(value) => onChange(name, value)}
              type={type}
              value={values[name] ?? null}
            />
          </span>
        </label>
      ))}
    </section>
  );
}
