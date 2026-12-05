import {
  filterOperatorsFor,
  filterTakesValue,
  findColumnType,
  type ColumnRef,
  type FilterOperator,
  type QueryFilter,
  type Schema,
} from "@mp-lb/cutaway-core";
import { XIcon } from "lucide-react";
import { OptionSelect } from "@/components/OptionSelect";
import { Button } from "@/components/ui/button";
import { FilterValueInput } from "./FilterValueInput";
import { columnKey } from "./columnKey";
import { defaultFilterValue } from "./defaultFilterValue";
import { newFilter } from "./newFilter";
import { operatorLabels } from "./operatorLabels";

type FilterRowProps = {
  schema: Schema;
  filter: QueryFilter;
  columns: ColumnRef[];
  problem: string | undefined;
  onChange: (filter: QueryFilter) => void;
  onRemove: () => void;
};

/** One filter: a column, how to compare it, and what to compare it with. */
export function FilterRow({
  schema,
  filter,
  columns,
  problem,
  onChange,
  onRemove,
}: FilterRowProps) {
  const type = findColumnType(schema, filter);
  const operators = type ? filterOperatorsFor(type) : [];

  const changeOperator = (operator: FilterOperator) =>
    onChange({
      ...filter,
      operator,
      value: !filterTakesValue(operator)
        ? null
        : filterTakesValue(filter.operator) || !type
          ? filter.value
          : defaultFilterValue(type),
    });

  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-56">
          <OptionSelect
            invalid={Boolean(problem)}
            label="Column"
            onChange={(key) => {
              const ref = columns.find((column) => columnKey(column) === key);

              if (ref) onChange(newFilter(schema, ref));
            }}
            options={columns.map((column) => ({
              value: columnKey(column),
              label: columnKey(column),
            }))}
            value={columnKey(filter)}
          />
        </div>
        <div className="w-40">
          <OptionSelect
            label="Comparison"
            onChange={(operator) => changeOperator(operator as FilterOperator)}
            options={operators.map((operator) => ({
              value: operator,
              label: operatorLabels[operator],
            }))}
            value={filter.operator}
          />
        </div>
        {type && filterTakesValue(filter.operator) ? (
          <div className="w-48">
            <FilterValueInput
              key={columnKey(filter)}
              onChange={(value) => onChange({ ...filter, value })}
              type={type}
              value={filter.value}
            />
          </div>
        ) : null}
        <Button
          aria-label="Remove filter"
          onClick={onRemove}
          size="icon-sm"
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
